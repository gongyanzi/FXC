<template>
  <div class="wrap_warning">
    <div class="head">
      <el-tabs v-model="activeName" class="tabs-box">
        <el-tab-pane v-for="item in tabsList" :key="item.status" :name="item.status" :label="item.label"/>
      </el-tabs>
      <el-button type="primary" style="margin-left: 0 !important;" @click="isShowConfig = true">
        <svg-icon icon-class="configTicket" class-name="configTicket"></svg-icon>配置工单流程
      </el-button>
    </div>
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <div class="filter-form-wrapper">
            <el-select v-if="activeName != '1'" v-model="filters.overdue" placeholder="是否逾期" clearable 
              collapse-tags filterable @change="handleOverdue">
              <el-option v-for="option in overdueOptions" :key="option.dictKey" :label="option.dictValue" 
                :value="option.dictKey"/>
            </el-select>
            <!-- <el-date-picker v-model="filters.timeRange" type="datetimerange" value-format="yyyy-MM-dd HH:mm:ss"
              format="yyyy-MM-dd HH:mm:ss" @change="handleTimeRange" range-separator="至" 
              end-placeholder="结束时间" start-placeholder="开始时间" :picker-options="pickerOptions"/> -->
            <el-select v-model="filters.level" placeholder="报警级别" clearable 
              collapse-tags filterable @change="handleLevel">
              <el-option v-for="option in levelOptions" :key="option.dictKey" :label="option.dictValue" 
                :value="option.dictKey"/>
            </el-select>
            <!-- <el-select v-model="filters.eventType" placeholder="报警类型" clearable 
              collapse-tags filterable @change="handleEventTypes">
              <el-option v-for="option in eventTypesOptions" :key="option.dictKey" :label="option.dictValue" 
                :value="option.dictKey"/>
            </el-select> -->
            <el-input class="input-normal" v-model.trim="filters.breakerName" clearable maxlength="30"
              placeholder="请输入设备名称" suffix-icon="el-icon-search" @input="breakerNameSearch"/>
            <el-button class="screens" @click="isShowFilterModal = true">
              <svg-icon icon-class="screen" class-name="screen" />
              <span class="showCount" v-if="hasMoreFilters"></span>
            </el-button>
            <div class="right-btn">
            <el-button icon="el-icon-download" @click="exportToExcel"
              style="width: 40px; height: 40px; border-radius: 8px;"></el-button>
            <el-button v-if="activeName == '1'" type="primary" @click="dispatching('0')"
              style="margin-left: 10px !important; height: 40px;">
              <svg-icon icon-class="order-wpg" class-name="configTicket"></svg-icon>派工
            </el-button>
            <el-button v-if="activeName == '4'" type="primary" @click="goExamine('0')"
              style="margin-left: 10px !important; height: 40px;">
              <svg-icon icon-class="order-dsh" class-name="configTicket"></svg-icon>审核
            </el-button></div>
          </div>
        </template>
        <template slot="table">
          <el-table ref="tableList" :data="tableList" class="fixed-height scrollWarrp" @sort-change="changeSort"
            max-height="600" @selection-change="handleSelectionChange" v-loading="loading">
            <el-table-column v-if="activeName == 1 || activeName == 4" type="selection" width="50"/>
            <el-table-column :index="indexAdd" label="序号" type="index" width="80px"/>
            <el-table-column label="设备名称" width="150px" prop="breakerName" show-overflow-tooltip/>
            <el-table-column label="区域" prop="path">
              <template slot-scope="scope">
                <el-tooltip v-tipsDisplay placement="top">
                  <div style="max-width:480px" v-html="scope.row.path" slot="content" ></div>
                  <span class="overHiddlen">{{ scope.row.path }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column label="报警级别" prop="level" sortable="custom" width="110px">
              <template slot-scope="scope">
                <data :class="'tag level_' + scope.row.level">{{ scope.row.levelDesc }}</data>
              </template>
            </el-table-column>
            <el-table-column label="报警类型" width="150px" prop="eventTypeDesc"/>
            <el-table-column label="报警原因" width="170px" prop="alarmReason" show-overflow-tooltip/>
            <el-table-column label="发生时间" width="185px" prop="eventTime" sortable="custom"/>
            <el-table-column label="工单创建时间" width="185px" prop="createTime" sortable="custom"/>
            <el-table-column label="截止时间" width="185px" prop="endTime">
              <template slot-scope="scope">
                <span v-if="scope.row.overdue == 0" style="color: #FF3344;">{{ scope.row.endTime }}</span>
                <span v-if="scope.row.overdue == 1" style="color: var(--fontColorTitle);">{{ scope.row.endTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工单状态" width="100px">
              <template slot-scope="scope">
                <div class="info-content">
                  <span v-if="scope.row.status == 1" class="info-state wpg">未派工</span>
                  <span v-if="scope.row.status == 2" class="info-state dcl">待处理</span>
                  <span v-if="scope.row.status == 3" class="info-state clz">处理中</span>
                  <span v-if="scope.row.status == 4" class="info-state dsh">待审核</span>
                  <span v-if="scope.row.status == 5" class="info-state ycl">已完成</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" :width="operationsWidth">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" type="text" @click="goDetail(scope.row)">
                    <svg-icon icon-class="breakInfo" class-name="breakInfo"></svg-icon>详情
                  </el-button>
                  <el-button v-if="scope.row.status == 1" class="operation" type="text"
                    @click="dispatching('1', scope.row)">
                    <svg-icon icon-class="order-wpg" class-name="breakInfo"></svg-icon>派工
                  </el-button>
                  <el-button v-if="scope.row.status == 4" class="operation" type="text"
                    @click="goExamine('1', scope.row)">
                    <svg-icon icon-class="order-dsh" class-name="breakInfo"></svg-icon>审核
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background :page-size="paginationData.pageSize" :current-page="paginationData.pageNo"
            :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper"
            @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
        </template>
      </Warrp-temp>
      <iwDrawer :visible.sync="isShowFilterModal" :title="'更多筛选'" size="37%" @close="isShowFilterModal = false">
        <moreFilter ref="moreFilter" v-if="isShowFilterModal" :moreFilterObj="moreFilterObj" 
          @moreFilterRefresh="moreFilterRefresh"/>
        <template slot="footer">
          <el-button type="info" @click="resetMoreFilter">重置</el-button>
          <el-button type="primary" @click="confirmMoreFilter">确定</el-button>
        </template>
      </iwDrawer>
      <iwModal :visible.sync="isShowConfig" :title="'配置工单流程'" width="640px" :close-on-click-modal="false">
        <configWorkOrder ref="configWorkOrder" v-if="isShowConfig" @comfirmConfigRefresh="comfirmConfigRefresh"/>
        <template slot="footer">
          <el-button @click="isShowConfig = false">取消</el-button>
          <el-button type="primary" @click="comfirmConfigOrder">确定</el-button>
        </template>
      </iwModal>
      <iwDrawer :visible.sync="isShowDispatchWork" :title="'派工'" size="30%" @close="isShowDispatchWork = false">
        <dispatchWork ref="dispatchWork" v-if="isShowDispatchWork" :rowData="rowData" 
          :multipleSelection="multipleSelection" @dispatchWorkRefresh="dispatchWorkRefresh"/>
        <template slot="footer">
          <el-button type="info" @click="isShowDispatchWork = false">取消</el-button>
          <el-button type="primary" @click="confirmDispatchWork">确定</el-button>
        </template>
      </iwDrawer>
      <iwDrawer :visible.sync="isShowExamine" :title="'审核'" size="30%" @close="isShowExamine = false">
        <examine ref="examine" v-if="isShowExamine" :rowData="rowData" :multipleSelection="multipleSelection" 
          @confirmExamineRefresh="confirmExamineRefresh"/>
        <template slot="footer">
          <el-button type="info" @click="isShowExamine = false">取消</el-button>
          <el-button type="primary" @click="confirmExamine">确定</el-button>
        </template>
      </iwDrawer>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Tabs, TabPane, Table, TableColumn} from "element-ui"
import iwDrawer from "components/iw/iwDrawer.vue"
import iwModal from "components/iw/iwModal.vue"
import moreFilter from "./components/moreFilter.vue"
import dispatchWork from "./components/dispatchWork"
import configWorkOrder from "./components/configWorkOrder"
import examine from "./components/examine.vue"

export default {
  name: "eventTicket",
  components: {
    elTabs: Tabs,
    elTable: Table,
    elTabPane: TabPane,
    elTableColumn: TableColumn,
    // elDatePicker: DatePicker,
    iwModal,
    iwDrawer,
    moreFilter,
    dispatchWork, // 派工
    configWorkOrder, // 配置工单流程
    examine // 审核
  },
  data() {
    return {
      loading: false,
      operationsWidth: 150,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      activeName: "0",
      tabsList: [],
      tabsInfo: {},
      overdueOptions: [],
      levelOptions: [],
      eventTypesOptions: [],
      filters: {},
      sortingFields: [
        {
          field: "createTime",
          order: "desc"
        }
      ],
      multipleSelection: [],
      tableList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      moreFilterObj: {},
      isShowFilterModal: false,
      isShowDispatchWork: false,
      isShowExamine: false,
      isShowConfig: false,
      rowData: {}
    }
  },
  watch: {
    activeName: {
      handler(value) {
        this.filters = {}
        this.moreFilterObj = {}
        this.activeName = value
        this.paginationData.pageNo = 1
        this.getTabList()
      },
      // immediate: true,
      deep: true
    },
    "$route.params.pageNum": {
      handler(val) {
        if (val) {
          this.paginationData.pageNo = Number(val)
          this.getListData()
        }
      },
      immediate: true
    }
  },
  mounted() {
    const activeTab = this.$route.params.activeName
    if (activeTab) {
      this.activeName = activeTab
    } else {
      this.activeName = '0' // 默认标签页
    }
    this.getTabList()
    this.getOverdue()
    this.getAlarmLevel()
    this.getEventType()
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getIdentityType", "getStationInfo", "getAccountNameCn"]),
    hasMoreFilters() {
      return Object.keys(this.moreFilterObj).some(key =>
        this.moreFilterObj[key] !== undefined 
        && this.moreFilterObj[key] !== null 
        && this.moreFilterObj[key] !== "" 
        && !(Array.isArray(this.moreFilterObj[key]) 
        && this.moreFilterObj[key].length === 0)
      )
    }
  },
  methods: {
    async getTabList() {
      let roleList = await http(api.eventWorkOrderTabs, {projectId: this.getStationCode})
      let arr = [{status: "0"}, {status: "1"}, {status: "2"}, {status: "3"}, {status: "4"}, {status: "5"}]
      arr.forEach(item => {
        switch (item.status) {
          case "0":
            item.count = roleList.all
            item.label = "全部(" + roleList.all + ")"
            break
          case "1":
            item.count = roleList.assign
            item.label = "未派工(" + roleList.assign + ")"
            break
          case "2":
            item.count = roleList.toBeProcessed
            item.label = "待处理(" + roleList.toBeProcessed + ")"
            break
          case "3":
            item.count = roleList.process
            item.label = "处理中(" + roleList.process + ")"
            break
          case "4":
            item.count = roleList.audit
            item.label = "待审核(" + roleList.audit + ")"
            break
          case "5":
            item.count = roleList.completion
            item.label = "已完成(" + roleList.completion + ")"
            break
          default:
            break
        }
      })
      this.tabsList = arr
      this.$nextTick(() => {
        this.getListData()
      })
    },
    getOverdue() {
      http(api.queryDictList, {dictCode: "work_overdue"}).then((res) => {
        this.overdueOptions = res
      })
    },
    getAlarmLevel() {
      http(api.queryDictList, {dictCode: "alarm_level"}).then((res) => {
        this.levelOptions = res
      })
    },
    getEventType() {
      http(api.queryDictList, {dictCode: "event_record_type"}).then((res) => {
        this.eventTypesOptions = res
      })
    },
    handleOverdue(value) {
      this.filters.overdue = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    handleLevel(value) {
      this.filters.level = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    handleEventTypes(value) {
      this.filters.eventType = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    handleTimeRange(value) {
      if (value == null) {
        this.filters.timeStart = ""
        this.filters.timeEnd = ""
        this.paginationData.pageNo = 1
        this.getListData()
        return
      }else{
        this.filters.timeStart = value[0]
        this.filters.timeEnd = value[1]
        this.paginationData.pageNo = 1
        this.getListData()
      }
    },
    breakerNameSearch(value) {
      this.filters.breakerName = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    exportToExcel() {
      let params = {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        status: this.activeName,
        ...this.filters,
        ...this.paginationData
      }
      http(api.workExport, params).then((res) => {
        let str = this.getStationInfo.projectName + "报警工单"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".zip")
        document.body.appendChild(link)
        link.click()
      })
    },
    indexAdd(index) {
      return (index + 1 + this.paginationData.pageSize * (this.paginationData.pageNo - 1))
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    changeSort({prop, order}) {
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.getListData()
    },
    getListData() {
      this.loading = true
      let params = {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        status: this.activeName,
        ...this.filters,
        ...this.paginationData
      }
      http(api.eventWorkOrderList, params).then((res) => {
        this.loading = false
        this.total = res.total
        this.tableList = res.records
        if(this.activeName == 2 || this.activeName == 3 || this.activeName == 5){
          this.operationsWidth = 100
        }else{
          this.operationsWidth = 150
        }
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    },
    handleCurrentChange(current) {
      this.paginationData.pageNo = current
      this.getListData()
    },
    handleSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getListData()
    },
    goDetail(row) {
      this.$router.push({path: "/repairMag/repairList-warningDetail", query: {
        workId: row.id,
        status: row.status,
        pageNum: this.paginationData.pageNo,
        activeName: this.activeName
      }})
    },
    dispatching(type, row) {
      if (type == "0" && this.multipleSelection.length == 0) {
        this.$message.warning("请选择要派工的工单")
        return
      }
      this.isShowDispatchWork = true
      this.rowData = row
    },
    goExamine(type, row) {
      if (type == "0" && this.multipleSelection.length == 0) {
        this.$message.warning("请选择要审核的工单")
        return
      }
      this.isShowExamine = true
      this.rowData = row
    },
    // 更多筛选
    resetMoreFilter() {
      this.$refs.moreFilter.resetFilters()
    },
    confirmMoreFilter() {
      this.$refs.moreFilter.confirmFilters()
    },
    moreFilterRefresh(val) {
      this.moreFilterObj = {...val}
      const tempFilters = {...this.filters}
      const filterFields = ["occurTime", "eventStart", "eventEnd", "createdTime", 
        "createStart", "createEnd", "eventType", "path"]
      filterFields.forEach(field => {
        delete tempFilters[field]
      })
      this.filters = {...tempFilters, ...val}
      this.isShowFilterModal = false
      this.paginationData.pageNo = 1
      this.getTabList()
    },
    // 配置工单流程
    comfirmConfigOrder() {
      this.$refs.configWorkOrder.confirmConfig()
    },
    comfirmConfigRefresh() {
      this.isShowConfig = false
      this.paginationData.pageNo = 1
      this.getTabList()
    },
    // 派工
    confirmDispatchWork() {
      this.$refs.dispatchWork.confirmDispatch()
    },
    dispatchWorkRefresh() {
      this.isShowDispatchWork = false
      this.paginationData.pageNo = 1
      this.getTabList()
    },
    // 审核
    confirmExamine() {
      this.$refs.examine.confirmExa()  
    },
    confirmExamineRefresh() {
      this.isShowExamine = false
      this.paginationData.pageNo = 1
      this.getTabList()
    }
  }
}
</script>

<style lang="less" scoped>
.wrap_warning {
  width: 100%;
  height: 100%;
  .head{
    width: 98%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    .tabs-box{
      padding: 0 16px;
    }

    ::v-deep .el-tabs .el-tabs__item {
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 18px;
    }

    .configTicket{
      width: 16px;
      height: 16px;
      margin-right: 5px;
    }
  }
}

.router-con {
  margin: 16px;
  width: auto;
  overflow: auto;
  border-radius: 24px;
}

.filter-form-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  .configTicket{
    width: 16px;
    height: 16px;
    margin-right: 5px;
  }
}

.el-input {
  width: 250px;
}

.el-select {
  width: 250px;
}

::v-deep .cell {
  display: inline-block !important;
}

.tag {
  display: inline-block;
  width: 32px;
  height: 32px;
  line-height: 32px;
  text-align: center;
  border-radius: 50%;
  font-size: 14px;

  &.level_1 {
    color: #FF3344;
    background: rgba(255,51,68,0.1);
    border: 1px solid rgba(255,51,68,0.2);
  }

  &.level_2 {
    color: #FF9933;
    background: rgba(255,153,51,0.1);
    border: 1px solid rgba(255,153,51,0.2);
  }

  &.level_3 {
    color: #3399FF;
    background: rgba(51,153,255,0.1);
    border: 1px solid rgba(51,153,255,0.2);
  }
}

.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  .breakInfo{
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }

  &.el-button {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}

.repairCenter{
  .th{
    text-align: center!important;
  }
}

.info-content{
  .img-icon {
    width: 20px;
    height: 20px;
    color: #829199;
  }
}

.info-state {
  display: inline-block;
  width: 66px;
  height: 32px;
  text-align: center;
  line-height: 32px;
  font-size: 14px;
  border-radius: 16px;
}

.wpg {
  color: #A3B7CC !important;
  background: rgba(163,183,204,0.1);
  border: 1px solid rgba(163,183,204,0.2);
}

.dcl {
  color: #FF3344 !important;
  background: rgba(255,51,68,0.1);
  border: 1px solid rgba(255,51,68,0.2);
}

.clz {
  color: #3399FF !important;
  background: rgba(51,153,255,0.1);
  border: 1px solid rgba(51,153,255,0.2);
}

.dsh {
  color: #FF9933 !important;
  background: rgba(255,153,51,0.1);
  border: 1px solid rgba(255,153,51,0.2);
}

.ycl {
  color: #00D8C3 !important;
  background: rgba(0,216,195,0.1);
  border: 1px solid rgba(0,216,195,0.2);
}

.el-message-box__content {
  color: var(--fontColorTitle) !important;
}

.el-message-box__title {
  font-weight: bold;
  color: var(--fontColorTitle);
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}

/deep/ .el-tabs__header {
  margin-bottom: 10px;
}

/deep/ .el-tabs__nav-wrap:after {
  background: none;
  height: 0;
}

/deep/ .el-tabs__header {
  margin-bottom: 0;
}

/deep/ .el-tabs__item {
  color: #778ca2;
  font-size: 15px;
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
.right-btn{
  display: flex;
  align-items: center;
  margin-left: auto;
}
.screens {
  height: 40px;
  width: 40px;
  border-radius: 8px;
  position: relative;
  .showCount {
    position: absolute;
    right: 10px;
    top: 10px;
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 6px;
    background: var(--themeColor);
  }
  .screen {
    width: 16px;
    height: 16px;
  }
}
.el-loading-mask {
   z-index: 99 !important;
}

</style>
