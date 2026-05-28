<template>
  <div class="statisticsTable">
    <div class="sear-head">
      <div class="search">
        <el-select v-model="searchObj.breakerLargeType" placeholder="请选择设备型号" 
          @change="loadAssetTable" clearable>
          <el-option v-for="item in largeGroups" :key="item.breakerLargeType" :value="item.breakerLargeType"
          :label="item.breakerLargeTypeName"/>
        </el-select>
        <el-select v-model="searchObj.offlineType" placeholder="请选择通讯状态" @change="loadAssetTable" 
          clearable style="margin: 0 10px;">
          <el-option v-for="item in communicationStatus" :key="item.dictKey" 
          :label="item.dictValue" :value="item.dictKey"/>
        </el-select>
        <el-input v-model="searchObj.cascadeName" placeholder="请输入区域名称" suffix-icon="el-icon-search" 
          style="width: 240px; margin-right: 10px;" @input="loadAssetTable" clearable></el-input>
        <el-input v-model="searchObj.breakerName" placeholder="请输入设备名称" suffix-icon="el-icon-search" 
          style="width: 240px;" @input="loadAssetTable" clearable></el-input>
      </div>
      <el-button icon="el-icon-download" @click="exportToExcel"></el-button>
    </div>
    <el-table v-loading="loading" :data="tableData" class="fixed-height" height="100%" @sort-change="changeSort">
      <el-table-column label="设备名称" prop="breakerName" width="120">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.breakerName" slot="content" ></div>
            <span class="overHiddlen">{{ scope.row.breakerName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column prop="offlineType" label="通讯状态" show-overflow-tooltip :formatter="formatTableItem"
        width="120">
        <template slot-scope="scope">
          <div class="normalCont" v-if="scope.row.offlineType==1">在线</div>
          <div class="warnCont" v-else-if="scope.row.offlineType==0">离线</div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column prop="electricFault" label="故障跳闸" show-overflow-tooltip :formatter="formatTableItem"
        width="120">
        <template slot-scope="scope">
          <div class="normal" v-if="scope.row.electricFault == '正常'">正常</div>
          <div class="faults" v-else-if="scope.row.electricFault == '异常'">异常</div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column prop="breachElectric" label="违规用电" show-overflow-tooltip :formatter="formatTableItem"
        width="120">
        <template slot-scope="scope">
          <div class="normal" v-if="scope.row.breachElectric == '正常'">正常</div>
          <div class="faults" v-else-if="scope.row.breachElectric == '异常'">异常</div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column prop="electricalOverwiring" label="电气预警" show-overflow-tooltip :formatter="formatTableItem"
        width="120">
        <template slot-scope="scope">
          <div class="normal" v-if="scope.row.electricalOverwiring == '正常'">正常</div>
          <div class="faults" v-else-if="scope.row.electricalOverwiring == '异常'">异常</div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column prop="cardNumber" label="4G卡号" show-overflow-tooltip :formatter="formatTableItem" width="120"/>
      <el-table-column prop="signal" width="120">
        <template slot="header">信号强度
          <el-tooltip class="item" effect="light" placement="top" content="信号强度低时，可将设备移动到信号良好的地方或更换天线">
            <i class="el-icon-question"></i>
          </el-tooltip>
        </template>
        <template slot-scope="scope">
          <div class="realTime">
            <svg-icon v-if="scope.row.signal == 1" icon-class="line1" class-name="signalicon"></svg-icon>
            <svg-icon v-else-if="scope.row.signal == 0" icon-class="line2" class-name="signalicon"></svg-icon>
            <div v-else>--</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="flowVolume" label="流量监控" show-overflow-tooltip width="120"
        :formatter="formatTableItem" sortable="custom"></el-table-column>
      <el-table-column label="区域" prop="cascadeName">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.cascadeName" slot="content" ></div>
            <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="90" class-name="operationTable">
        <template slot-scope="scope">
          <el-button class="operation" type="text" @click="goEdit(scope.row)">
            <svg-icon icon-class="breakInfo" class-name="breakInfo"></svg-icon>
            详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination class="pagination" :current-page="pageObj.pageNo" :page-size="pageObj.pageSize"
      :page-sizes="[10, 20, 50]" :total="total" layout="total, sizes, prev, pager, next, jumper"
      @current-change="handleCurrentChange" @size-change="handleSizeChange" background></el-pagination>
    <iwDrawer :modal="false" :visible.sync="isShowDetail" title="" size="40%">
      <shopDetail v-if="isShowDetail" :breakInfo="breakInfo" @closeDrawer="isShowDetail = false"></shopDetail>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import iwDrawer from "../../../components/iw/iwDrawer"
import shopDetail from "./shopDetail"
import {Table, TableColumn, Tooltip} from "element-ui"
export default {
  name: "statisticsTable",
  components: {
    iwDrawer,
    shopDetail,
    elTooltip: Tooltip,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      breakInfo: {},
      isShowDetail: false,
      communicationStatus: [],
      largeGroups: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      loading: false,
      activeName: "0",
      runningState: "维护中",
      pageObj: {
        pageNo: 1,
        pageSize: 10
      },
      searchObj: {
        breakerName: "",
        offlineType: "",
        breakerLargeType: ""
      },
      total: 0,
      tableData: []
    }
  },
  props: {
    treeNodeData: Object
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    treeNodeData(){
      this.loadAssetTable()
      this.getBeakerGroupList()
      this.getCommunicationStatus()
    }
  },
  methods: {
    // 获取设备类型下拉框数据
    getBeakerGroupList() {
      http(api.breakerLargeTypeList).then(res => this.largeGroups = res || [])
    },
    // 获取通讯状态下拉框数据
    getCommunicationStatus() {
      http(api.queryDictList, {dictCode: "offline_type"}).then(res => this.communicationStatus = res)
    },
    // 排序
    changeSort({prop, order}) {
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.loadAssetTable()
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    exportToExcel(exportType) {
      http(api.breakerManageExport, 
        {
          ...this.pageObj,
          ...this.searchObj,
          sortingFields: this.sortingFields,
          exportType,
          projectId: this.getStationCode,
          cascadeCode: this.treeNodeData.domainCode
        })
        .then(res => {
          const filename = "设备管理清单"
          const url = window.URL.createObjectURL(new Blob([res]))
          const link = document.createElement("a")
          link.href = url
          link.setAttribute("download", filename + ".zip")
          document.body.appendChild(link)
          link.click()
        })
    },
    loadAssetTable() {
      this.loading = true
      this.tableData = []
      http(api.breakerManagementList,
        {
          ...this.pageObj,
          ...this.searchObj,
          sortingFields: this.sortingFields,
          projectId: this.getStationCode,
          cascadeCode: this.treeNodeData?.domainCode
        })
        .then((res) => {
          this.tableData = res.records
          this.total = res.total
          this.loading = false
        })
        .catch(() => {
          this.loading = false
          this.total = 0
          this.pageObj.pageNo = 1
          this.pageObj.pageSize = 10
        })
    },
    handleSizeChange(size) {
      this.pageObj.pageSize = size
      this.pageObj.pageNo = 1
      this.loadAssetTable()
    },
    handleCurrentChange(page) {
      this.pageObj.pageNo = page
      this.loadAssetTable()
    },
    goEdit(row) {
      this.breakInfo = row
      this.isShowDetail = true
    }
  }
}
</script>

<style lang="less" scoped>
.statisticsTable {
  width: 100%;
  height: calc(100% - 16px);
  background: var(--background1stLvContainer);
  border-radius: 24px;
  margin-top: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  ::v-deep .el-table{
    overflow: hidden;
    flex: none;
    max-height: 77%;
    .el-table__body-wrapper{
      max-height: 85% !important;
      overflow: auto;
    }
  }
  ::v-deep .el-drawer__header, ::v-deep.iw-drawer-footer{
    display: none;
  }
  ::v-deep .iw-drawer-body{
    padding: 0;
  }
  .sear-head{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    .signalicon1{
      width: 16px;
      height: 16px;
      cursor: pointer;
    }
  }
  .products {
    display: flex;

    .products_left {
      width: 100px;
      margin-right: 16px;

      .img_box {
        width: 100px;
        height: 100px;
        border-radius: 4px;
        border: 1px solid var(--border);
        text-align: center;
        line-height: 160px;
        margin-bottom: 8px;

        .content_left_bg {
          width: 41px;
          height: 68px;
        }
      }
    }

    .products_right {
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .p2 {
        display: flex;
        align-items: center;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: var(--fontColorRegular);
        line-height: 16px;
        cursor: pointer;

        span {
          display: inline-block;
          width: 90px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
.warnCont, .normalCont{
  width: 52px;
  height: 32px;
  background: var(--defaultButtonAlpha10Per);
  border-radius: 16px;
  border: 1px solid var(--defaultButtonAlpha20Per);
  line-height: 32px;
  border-radius: 16px;
  color: var(--fontColorSecondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 6px;
  font-size: 14px;
}
.normalCont{
  background: var(--decideButtonAlpha10Per);
  border: 1px solid var(--decideButtonAlpha20Per);
  color: var(--decideButton);
}
.warnCont{
  color: var(--fontColorSecondary);
}
.normalCont{
  color: var(--decideButton);
}
.warn1{
  width: 16px;
  height: 16px;
  margin-right: 4px;
}
.realTime{
  margin-top: 10px;
}
.breakInfo{
  width: 16px;
  height: 16px;
  margin-right: 4px;
}
.faults{
  color: var(--error);
}
.warning{
  color: var(--warn);
}
.normal{
  color: #00D8C3;
}
.el-dropdown-link {
  cursor: pointer;
  color: var(--themeColor);
}

.pagination {
  margin-top: 10px;
}

::v-deep .el-table .cell.el-tooltip {
  display: inline-block !important;
  line-height: 45px;
  // height: 40px;
}

::v-deep .el-table {
  border-radius: 24px;
  border: 1px solid var(--border) !important;
}

::v-deep .el-table .el-table__body-wrapper {
  border-bottom: none !important;
}

.signalicon {
  width: 25px;
  height: 25px;
}

.closing {
  width: 100px;
  color: #fff;
  background: #D92B38;
  box-shadow: inset -8px -12px 8px 0px rgba(20, 21, 24, 0.2), inset 8px 12px 8px 0px rgba(255, 255, 255, 0.05);
}

.opening {
  width: 100px;
  color: #fff;
  background: #00D8C3;
  box-shadow: inset -8px -12px 8px 0px rgba(20, 21, 24, 0.2), inset 8px 12px 8px 0px rgba(255, 255, 255, 0.05);
}

::v-deep .cell {
  display: block !important;
  min-height: auto !important;
}
.el-icon-question{
  cursor: pointer;
}
.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  .breakInfo{
    color: var(--fontColorTitle) !important;
  }
}
::v-deep .el-button--default {
  padding: 10px;
  border-radius: 8px;
  font-size: 16px;
}
.el-select{
  width: 240px;
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
.overHiddlen {
  cursor: pointer;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}
</style>
