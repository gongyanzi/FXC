<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="wrap_warning">
    <div class="head">
      <div class="header-left">
        <el-tabs v-model="activeName" class="tabs" @tab-click="changeActiveName">
          <el-tab-pane label="未解除 " name="0"></el-tab-pane>
          <el-tab-pane label="已解除 " name="1"></el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <el-button type="primary" size="small" @click="secure" v-if="!isRelievePage">
            <svg-icon icon-class="secure1" class-name="faultIcon"></svg-icon>
            解除报警
          </el-button>
          <!-- <el-button type="primary" size="small" @click="secure" v-else>
            <svg-icon icon-class="secure2" class-name="faultIcon"></svg-icon>
            取消解除
          </el-button> -->
        </template>
        <template slot="created">
          <record-filter :moreFilterPlaceholder="'设备名称'" ref="filter" v-if="moreFilterFormItems" :statusOptions="statusOptions" 
          :more-filter-form="moreFilterForm" :more-filter-form-items="moreFilterFormItems" 
          @submit="searchData" @exportToExcel2="exportToExcel2">
          </record-filter>
        </template>
        <template slot="table">
          <el-table ref="table" @sort-change="changeSort" :data="tableList" style="width: 100%" height="100%"
                    class="scrollWarrp fixed-height" @selection-change="handleSelectChange">
            <el-table-column v-show="showSelect" type="selection" width="35"></el-table-column>
            <el-table-column :index="indexAdd" label="序号" type="index" width="90px"/>
            <el-table-column :formatter="formatTableItem" label="发生时间" prop="createTime" sortable width="250px"/>
            <el-table-column label="类型" width="180px">
              <template slot-scope="scope">
                <span class="recover" v-show="scope.row.selfRecovery == 1 && isRelievePage">离线自恢复</span>
                <span class="info">
                  设备离线
                </span>
              </template>
            </el-table-column>
            <el-table-column label="设备名称" prop="breakerName" min-width="120px"></el-table-column>
            <el-table-column :formatter="formatTableItem" label="区域" min-width="170px" prop="domainNameStr">
              <template slot-scope="scope">
                <template v-if="scope.row.domainNameStr">
                  <div v-html="scope.row.domainNameStr"></div>
                </template>
                <span v-else>--</span>
              </template>
            </el-table-column>
            <el-table-column label="持续时间" min-width="120px">
              <template slot-scope="scope">
                  {{ scope.row.relieveRemark || "--" }}
              </template>
            </el-table-column>
            <el-table-column min-width="150px" v-if="isRelievePage" sortable label="解除时间"
                             prop="relieveTime"></el-table-column>
            <el-table-column v-if="isRelievePage" label="执行人" prop="3600">
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row?.relieveName) }}
              </template>
            </el-table-column>
            <el-table-column :formatter="formatTableItem" label="操作" width="100px"  v-if="!isRelievePage">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" size="medium" v-if="!isRelievePage" type="text"
                             @click="singleSecure(scope.row,0)">解除
                  </el-button>
                  <el-button class="operation" size="medium" v-else type="text" @click="singleSecure(scope.row,1)">
                    取消解除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <el-table id="hidden-table" @sort-change="changeSort" :data="tableList" style="width: 100%" height="100%"
                    class="scrollWarrp" @selection-change="handleSelectChange">
            <el-table-column :index="indexAdd" label="序号" type="index" width="80px"/>
            <el-table-column :formatter="formatTableItem" label="发生时间" prop="createTime" sortable width="200px"/>
            <el-table-column label="类型" width="150px">
              <template>
                <span class="info">
                  设备离线
                </span>
              </template>
            </el-table-column>
            <el-table-column label="设备名称" prop="breakerName"></el-table-column>
            <el-table-column :formatter="formatTableItem" label="区域" min-width="170px" prop="domainNameStr">
              <template slot-scope="scope">
                <template v-if="scope.row.domainNameStr">
                  <div v-html="scope.row.domainNameStr"></div>
                  <!-- <div slot="reference" class="one" v-html="scope.row.domainNameStr"></div> -->
                </template>
                <span v-else>--</span>
                <!-- <el-popover v-if="scope.row.domainNameStr" placement="top-start" title="" trigger="hover" min-width="100"> -->
                <!-- </el-popover> -->
              </template>
            </el-table-column>
            <el-table-column label="持续时间">
              <template slot-scope="scope">
                <!-- {{ scope.row.duration }}s -->
                {{ scope.row.relieveRemark || "--" }}
              </template>
            </el-table-column>
            <el-table-column min-width="150px" v-if="isRelievePage" sortable label="解除时间"
                             prop="relieveTime"></el-table-column>
            <el-table-column v-if="isRelievePage" label="执行人" prop="relieveName">
              <template slot-scope="scope">
                {{ $formatUiValue(scope.row?.relieveName) }}
              </template>
            </el-table-column>
            <el-table-column :formatter="formatTableItem" label="操作" width="100px" v-if="!isRelievePage">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" size="medium" v-if="!isRelievePage" type="text"
                             @click="singleSecure(scope.row,0)">解除
                  </el-button>
                  <el-button class="operation" size="medium" v-else type="text" @click="singleSecure(scope.row,1)">
                    取消解除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
                         :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" :total="total"
                         layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"/>
        </template>
      </Warrp-temp>
    </div>0
  </div>

</template>
<script>
import api from "api"
import {Table, TableColumn, TabPane, Tabs} from "element-ui"
import http from "http"
import {get, includes} from "lodash"
import {mapGetters} from "vuex"
import RecordFilter from "./components/filter/offlineFilter.vue"
import {getOffLineFilterFormItems} from "./utils/formConfigs"

export default {
  name: "errorWarning",
  components: {
    RecordFilter,
    elTabs: Tabs,
    elTable: Table,
    elTabPane: TabPane,
    elTableColumn: TableColumn
  },
  data() {
    return {
      showSelect: true,
      faultId: "",
      detailContent: {},
      isShowDetail: false,
      type: "",
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      selectList: [],
      tableList: [],
      activeName: undefined,
      moreFilterFormItems: [],
      moreFilterForm: {
        domainCodes: [],
        dateList: []
      },
      handleStatusMap: [],
      statusOptions: [],
      FaultTypeObj: {},
      faultStatus: "",
      statisticsCount: {},
      filters: {
        orderByColumn: "createTime",
        isAsc: "desc"
      },
      eTypes: [], // 事件类型
      faultCategory: [], //故障预警类别
      faultTypes: [], //故障预警类型
      criticalityArr: [], //等级
      isAllChecked: false,
      tagTypeMap: {
        1: "danger",
        2: "warning",
        3: "normal"
      }
    }
  },
  mounted() {
    this.moreFilterFormItems = getOffLineFilterFormItems([])
    this.updateByRouteQuery()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),

    ...mapGetters("login", ["getStationInfo"]),
    isRelievePage() {
      return this.activeName === "1"
    },
    isIndeterminate() {
      return !this.isAllChecked && !!this.faultStatus.length
    }
  },
  methods: {
    getTimeText(t) {
      let d = parseInt(t / 60 / 60 / 24)
      let h = parseInt((t / 60 / 60) % 24)
      let m = parseInt((t / 60) % 60)
      let s = parseInt(t % 60)
      if (t < 60) {
        return `${s}秒`
      } else if (t == 60) {
        return `${m}分钟`
      } else if (t > 60 && t < 3600) {
        s < 10 && s > 0 ? (s = "0" + s) : s
        return `${m}分钟${s}秒`
      } else if (t == 3600) {
        return `${h}小时`
      } else if (t > 3600 && t < 86400) {
        m < 10 && m > 0 ? (m = "0" + m) : m
        s < 10 && s > 0 ? (s = "0" + s) : s
        return `${h}小时${m}分钟${s}秒`
      } else if (t == 86400) {
        return `${d}天`
      } else {
        h < 10 && h > 0 ? (h = "0" + h) : h
        m < 10 && m > 0 ? (m = "0" + m) : m
        s < 10 && s > 0 ? (s = "0" + s) : s
        return `${d}天${h}小时${m}分钟${s}秒`
      }
    },
    // 排序
    changeSort(val) {
      if (val.order == "ascending") {
        this.filters.orderByColumn = val.prop
        this.filters.isAsc = "asc"
      } else {
        this.filters.orderByColumn = val.prop
        this.filters.isAsc = "desc"
      }
      this.getListData()
    },
    alertSuccess(msg) {
      this.$message({type: "success", message: msg + "成功"})
    },
    indexAdd(index) {
      return (
        index +
          1 +
          this.paginationData.pageSize * (this.paginationData.pageNum - 1)
      )
    },
    updateByRouteQuery() {
      this.updateActiveNameByRoute()
      const {from, to, breakerCode} = this.$route.query
      if (from && to) {
        this.moreFilterForm = {
          ...this.moreFilterForm,
          timeRange: [from, to],
          breakerCode
        }
        this.filters = {
          ...this.filters,
          breakerCode
        }
      } else {
        this.filters = {...this.filters, breakerCode}
        this.moreFilterForm = {
          ...this.moreFilterForm,
          breakerCode
        }
      }
    },
    // 切换在离线
    changeActiveName({name}) {
      this.$refs.table.clearSort()
      this.$refs.filter.resetForm("reset")
      this.$router.replace({path: "/faultMag/offLineMag", query: {activeName: name}})
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    formatCategory(arr, cellValue) {
      for (let item in arr) {
        if (arr[item].value === cellValue) {
          return arr[item].label
        }
      }
    },
    formatGatewayType(row, column, bindingCode) {
      return this.$formatUiValue(get(bindingCode, "value"))
    },
    // 获取列表
    getListData() {
      let params = {
        projectId: this.getStationCode,
        isRelieve: !this.isRelievePage ? 0 : 1,
        ...this.filters,
        ...this.paginationData
      }
      console.log(params)
      // return
      http(api.getOamOfflineList, params).then((res) => {
        console.log(res)
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    },
    searchData(filerForm) {
      this.paginationData.pageNum = 1
      this.filters = {
        ...this.filters,
        faultStatus: this.faultStatus,
        ...filerForm,
        breakerName: filerForm.searchName
      }
      this.getListData()
    },
    handleCurrentChange(current) {
      this.paginationData.pageNum = current
      this.getListData()
    },
    handleSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNum = 1
      this.getListData()
    },
    // 表格选中
    handleSelectChange(val) {
      this.selectList = []
      val.forEach(item => {
        this.selectList.push(item.id)
      })
    },
    singleSecure(item, formType) {
      let params = {
        offlineId: [item.id],
        isRelieve: !this.isRelievePage ? 1 : 0
      }
      console.log(params)
      http(api.getOamOfflineUpdateState, params).then(() => {
        this.alertSuccess(!formType ? "解除" : "取消解除")
        this.paginationData.pageNum = 1
        this.getListData()
      })
    },
    //解除预警
    secure() {
      if (this.selectList.length >= 1) {

        const h = this.$createElement
        this.$confirm("", {
          title: !this.isRelievePage ? "解除报警" : "取消解除",
          customClass: "message - logout",
          type: "warnig",
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          message: h("p", null, [
            h("span", null, "已选择 "),
            h("span", {style: "color: var(--themeColor)"}, this.selectList.length),
            h("span", null, "条离线记录，确认解除？ ")
          ])
        }).then(() => {
          let params = {
            offlineId: this.selectList,
            isRelieve: !this.isRelievePage ? 1 : 0
          }
          http(api.getOamOfflineUpdateState, params).then(() => {
            this.alertSuccess("解除")
            this.paginationData.pageNum = 1
            this.getListData()
          })

        })
      } else {
        this.$message({
          type: "error",
          message: "请选择" + (!this.isRelievePage ? "要解除的项" : "要取消的项")
        })
      }

    },
    // 导出
    exportToExcel2(type) {
      // exportToExcel(str)
      let params = {
        projectId: this.getStationCode,
        isRelieve: this.activeName, //解除未解除 0未解除，1已解除
        ...this.filters,
        ...this.paginationData,
        exportType: type == "全部" ? "1" : "0" //导出类型(0：当前页,1：全部)
      }
      http(api.deviceExport, params).then((res) => {
        let startTime = this.filters.dateList?.[0] ?? ""
        let endTime = this.filters.dateList?.[1] ?? ""
        let str = this.getStationInfo.projectName + "设备离线" + (this.isRelievePage ? "已解除" : "未解除") 
      + (startTime ? (startTime + " - " + endTime) : "") + "列表"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".xlsx")
        document.body.appendChild(link)
        link.click()
      })
    },
    // 详情
    toDetail(row) {
      this.type = parseInt(this.activeName) + 1
      this.faultId = row.id
      this.isShowDetail = true
    },
    toFaultRecording(item) {
      this.$router.push({
        path: "/faultRecording",
        query: {
          breakerCode: item.breakerCode,
          time: item.faultTime,
          domainNameStr: item.domainNameStr
        }
      })
    },
    updateActiveNameByRoute() {
      this.activeName = (this.$route.query.activeName || 0) + ""
    }
  },
  watch: {
    "$route.query.activeName"() {
      if (includes(this.$route.path, "offLineMag")) {
        this.updateActiveNameByRoute()
      }
    },
    activeName() {
      this.paginationData.pageNum = 1

      this.filters = {
        orderByColumn: this.activeName == 0 ? "createTime" : "relieveTime",
        isAsc: "desc"
      }
      this.getListData()
    },
    faultStatus() {
      this.paginationData.pageNum = 1
      this.filters.faultStatus = this.faultStatus
      this.isAllChecked = this.faultStatus.length === this.statusOptions.length
    }
  }
}
</script>

<style lang="less">
.el-message-box__content {
  color: var(--fontColorTitle) !important;
}

.el-message-box__title {
  font-weight: bold;
  color: var(--fontColorTitle);
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}
</style>
<style lang="less" scoped>
.wrap_warning {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.head {
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
}

.router-con {
  margin: 16px;
  width: auto;
  // height: calc(100% - 90px);
  overflow: auto;
  border-radius: 8px;

}

/deep/ .el-tag--normal {
  color: #409eff;
  background-color: #ecf5ff;
  border-color: #d9ecff;
}

.tag {
  display: inline-block;
  width: 34px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 4px;
  font-size: 14px;

}

.faultIcon {
  width: 16px;
  height: 16px;
  margin-right: 2px;
}

/deep/ .el-drawer .el-drawer__header {
  display: none;
}

/deep/ .el-button {
  padding: 12px 16px !important;
}

/deep/ .footer-wrapper {
  justify-content: space-between;
  margin-bottom: 10px;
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

.operation-btn {
  color: #3786ff !important;

  & + .operation-btn {
    margin-left: 20px;
  }
}

.handle-status {
  display: flex;

  .secures {
    padding: 0 10px;
    height: 28px;
    line-height: 28px;
    border-radius: 4px;
    background: var(--errorAlpha10Per);
    color: var(--error);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .succ {
    background: var(--decideButtonAlpha10Per);
    color: var(--decideButton);
  }

  .status-icon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
    display: block;
  }

  .status-text {
    margin-left: 6px;
  }
}

.header-left {
  display: flex;
  align-items: center;

  /deep/ .el-tabs__item {
    width: 96px;
    height: 40px;
    font-size: 16px;
    text-align: center;
    padding: 0 !important;
    box-sizing: border-box;
    margin-top: 16px;
    color: var(--fontColorRegular) !important;
  }

  /deep/ .el-tabs__item.is-active {
    border-radius: 8px;
    color: var(--fontColorTitle) !important;
    background: var(--background1stLvContainer) !important;
    border: 1px solid var(--border);
  }

  /deep/ .el-tabs__active-bar {
    display: none;
  }
}

/deep/ .filter-wrapper {
  justify-content: space-between !important;
}

.one {
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  // 下面这句用来控制行数
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.operation {
  font-size: 14px;

  &.el-button {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  &.el-button + .el-button {
    margin-left: 24px;
  }
}

.info .param-name {
  margin-left: 10px;
}

#hidden-table {
  display: none;
}
</style>
<style lang="less">
.message-logout {
  padding-bottom: 24px;

  .el-message-box__header {
    border-bottom: 1px solid var(--border);
    padding: 24px !important;

    .el-message-box__title {
      color: var(--fontColorTitle);
      font-weight: bold;
    }

    .el-message-box__close {
      font-size: 20px;
      color: var(--fontColorRegular);
      line-height: 2;
    }
  }

  .el-message-box__content {
    padding: 23px;
  }

  .el-message-box__btns {
    .el-button--small {
      padding: 13px 16px;
    }

    .el-button--default {
      border-radius: 4px;
      font-size: 14px;
      background: var(--backgroundWhole);
      border: none;
    }

    .el-button--primary {
      color: #FFF;
      background-color: #00D8C3;
      border-color: #00D8C3;
    }
  }
}
.recover {
  font-size: 14px;
  padding: 3px 4px;
  border-radius: 3px;
  border: 1px solid var(--fontColorSecondary);
  color: var(--fontColorSecondary);
  background: var(--shadowPointerColor);
  margin-right: 10px;
}
</style>
