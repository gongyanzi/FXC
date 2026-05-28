<!-- eslint-disable vue/no-unused-components -->
<template>
  <div class="wrap_warning">
    <div class="head">
      <div class="header-left">
        <el-tabs v-model="activeName" class="tabs" @tab-click="changeActiveName">
          <el-tab-pane label="我的待办 " name="0"></el-tab-pane>
          <el-tab-pane label="我的已办 " name="1"></el-tab-pane>
          <el-tab-pane label="全部 " name="2"></el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <span class="overdue-tag"><span class="overdue-tag-left"></span>逾期</span>
        </template>
        <template slot="created">
          <record-filter :moreFilterPlaceholder="'工单编号'" ref="filter" v-if="moreFilterFormItems" :levelOptions="levelOptions"
            :statusOptions="statusOptions" :more-filter-form="moreFilterForm" :worNo="worNo"
            :more-filter-form-items="moreFilterFormItems" @submit="searchData" @exportToExcel2="exportToExcel2">
          </record-filter>
          <!-- <el-button @click="exportToExcel2()" class="more-filter" size="medium">
            <svg-icon icon-class="export1" class-name="operIcon" />
            导出
          </el-button> -->
        </template>
        <template slot="table">
          <el-table @sort-change="changeSort" :data="tableList" style="width: 100%" height="100%"
            class="scrollWarrp fixed-height repairList" ref="tableList">
            <el-table-column :index="indexAdd" label="序号" type="index" width="80px" />
            <el-table-column label="等级" prop="level" sortable="custom" width="100px">
              <template slot-scope="scope">
                <data :class="'tag level_' + scope.row.level">{{ formatCategory(levelOptions, scope.row.level) }}</data>
              </template>
            </el-table-column>
            <el-table-column label="工单编号" min-width="150px" prop="workNo"></el-table-column>
            <el-table-column label="类型" min-width="80px">
              <template slot-scope="scope">
                {{ scope.row.workType == "warning" ? "告警" : "故障" }}
              </template>
            </el-table-column>
            <el-table-column label="工单名称" min-width="200px" prop="workName"></el-table-column>
            <el-table-column class-name="repairCenter" align="center" header-align="center" label="工单状态" min-width="130px">
              <template slot-scope="scope">
                <div class="info-content">
                    <svg-icon v-if="scope.row.reject&&scope.row.status == 300" icon-class="order-reject" class-name="img-icon"></svg-icon>
                    <span v-else class="img-icon"></span>
                  <span v-if="scope.row.status == 100" class="info-state wpg">
                    <svg-icon icon-class="order-wpg" class-name="img-icon"></svg-icon>
                    未派工
                  </span>
                  <span v-if="scope.row.status == 200" class="info-state dcl">
                    <svg-icon icon-class="order-dcl" class-name="img-icon dcl"></svg-icon>
                    待处理
                  </span>
                  <span v-if="scope.row.status == 300" class="info-state clz">
                    <svg-icon icon-class="order-clz" class-name="img-icon clz"></svg-icon>
                    处理中
                  </span>
                  <span v-if="scope.row.status == 400" class="info-state dsh">
                    <svg-icon icon-class="order-dsh" class-name="img-icon dsh"></svg-icon>
                    <img :src="$loadImg('/icon/order-dsh.svg')" alt="">
                    待审核
                  </span>
                  <span v-if="scope.row.status == 500" class="info-state ycl">
                    <svg-icon icon-class="order-ycl" class-name="img-icon ycl"></svg-icon>
                    已处理
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column min-width="150px" label="执行人" prop="executorName">
              <template slot-scope="scope">
                {{scope.row.actualExecutorName?scope.row.actualExecutorName: $formatUiValue(scope.row.executorName) }}
              </template>
            </el-table-column>
            <el-table-column label="计划执行时间" prop="planExecutionStartTime" sortable="custom" min-width="300px">
              <template slot-scope="scope">
                <span :class="{ 'overdue': scope.row.overdue }">
                  {{ formatTimeRange(scope.row.planExecutionStartTime, scope.row.planExecutionEndTime) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column v-if="activeName != 0" label="实际执行时间" sortable="custom"
              prop="handleTimeStart" min-width="300px">
              <template slot-scope="scope">
                <span :class="{ 'overdue': scope.row.overdue }">
                  {{ formatTimeRange(scope.row.handleTimeStart, scope.row.handleTimeEnd) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column :formatter="formatTableItem" fixed="right" label="操作"
              :width="activeName != 0 ? '100px' : '200px'">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" size="medium" type="text" @click="goDetail(scope.row)">详情</el-button>
                  <!-- <el-button v-if="activeName == 0" class="operation" size="medium" type="text"
                    @click="singleSecure(scope.row, 0)">转办
                  </el-button> -->
                  <el-button
                    v-if="scope.row.status == 100 && activeName == 0
                    && (getIdentityType == 100 || getIdentityType == 200 ||isShowExamine(scope.row))"
                    class="operation" size="medium" type="text" @click="dispatching(scope.row)">派工
                  </el-button>
                  <el-button class="operation" type="text" size="medium"
                    v-if="activeName == 0 && isShowExamine && scope.row.status == 400" @click="examine(scope.row)">审核
                  </el-button><!-- 待审核 -->
                  <el-button class="operation" type="text" size="medium"
                             v-if="activeName == 0 && isShowExecutor(scope.row)
                    && (scope.row.status == 200 || scope.row.status == 300)" 
                    @click="checkInfo(scope.row)">{{scope.row.status == 200 ? '开始执行':'提交验收'}}
                  </el-button><!-- 待处理-->
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
            :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" :total="total"
            layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange" />
        </template>
      </Warrp-temp>
      <iwDrawer :modal="false" :visible.sync="workOrder" title="" size="400px" @close="resetForm">
        <addWorkOrder v-if="workOrder" :oamWarning="oamWarning" @saveWork="saveWork" ref="works" />
        <template slot="footer">
          <el-button type="info" @click="resetForm">取消</el-button>
          <el-button type="primary" @click="confirmWork">确定</el-button>
        </template>
      </iwDrawer>
      <el-dialog title="验收信息" :visible.sync="isCheckInfo" width="640px" :close-on-click-modal="false">
        <checkInfo ref="checkInfos" v-if="isCheckInfo" :checkDetail="checkDetail" :oamContent="oamContent"
          @checkSucc="checkSuccCheckInfo" :taskId="taskId" />
        <span slot="footer" class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="confirmCheck">提交验收</el-button>
        </span>
      </el-dialog>
      <el-dialog title="审核" :visible.sync="isExamine" width="640px" :close-on-click-modal="false">
        <examine v-if="isExamine" :taskId="taskId" :workId="workId" @checkSucc="checkSucc" />
      </el-dialog>
    </div>
  </div>
</template>
<script>
import api from "api"
import {Dialog, Table, TableColumn, TabPane, Tabs, Tooltip} from "element-ui"
import http from "http"
import {get, includes, isEqual} from "lodash"
import {mapGetters} from "vuex"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import checkInfo from "../alarm/components/faultWarn/checkInfo"
import examine from "../alarm/components/faultWarn/examine.vue"
import addWorkOrder from "./components/addWorkOrder"
import RecordFilter from "./components/recordFilter"
import {getRepairListDoneFilterFormItems, getRepairListFilterFormItems} from "./utils/formConfigs"

const orderStatus = [
  {
    label: "待处理",
    value: 200,
    icon: "order-dcl"
  },
  {
    label: "未派工",
    value: 100,
    icon: "order-wpg"
  },
  {
    label: "待审核",
    value: 400,
    icon: "order-dsh"
  },
  {
    label: "处理中",
    value: 300,
    icon: "order-clz"
  },
  {
    label: "已处理",
    value: 500,
    icon: "order-ycl"
  },
  {
    label: "逾期",
    value: -100,
    icon: "order-time"
  }
]
const orderDoneStatus = [
  {
    label: "逾期",
    value: -100,
    icon: "order-time"
  },
  {
    label: "已处理",
    value: 500,
    icon: "order-ycl"
  }
]
export default {
  name: "repairList",
  components: {
    RecordFilter,
    elTabs: Tabs,
    elTable: Table,
    elTabPane: TabPane,
    elTableColumn: TableColumn,
    // eslint-disable-next-line vue/no-unused-components
    elTooltip: Tooltip,
    iwDrawer,
    addWorkOrder,
    elDialog: Dialog,
    checkInfo,
    examine
  },
  data() {
    return {
      worNo: "",
      oamWarning: "",
      workOrder: false,
      faultId: "",
      detailContent: {},
      isShowDetail: false,
      isExamine: false,
      isCheckInfo: false,
      fileList: [],
      workId: "",
      workNo: "",
      taskId: "",
      oamContent: "",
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
        planTime: [],
        actualTime: [],
        workType: ""
      },
      handleStatusMap: [],
      statusOptions: [],
      levelOptions: [
        {
          label: "低",
          value: 3
        },
        {
          label: "中",
          value: 2
        },
        {
          label: "高",
          value: 1
        }
        
      ],
      FaultTypeObj: {},
      statisticsCount: {},
      filters: this.getInitFilters(),
      workType: [], //类型
      eTypes: [], // 事件类型
      faultCategory: [], //故障预警类别
      faultTypes: [], //故障预警类型
      criticalityArr: [], //等级
      isAllChecked: false,
      tagTypeMap: {
        1: "danger",
        2: "warning",
        3: "normal"
      },
      checkDetail: {},
      http: window.IPConfig
    }
  },
  mounted() {
    this.updateByRouteQuery()
    this.worNo = this.$route.params.workNo
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getIdentityType"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    isRelievePage() {
      return this.activeName === "1"
    },
    isShowExecutor() {
      return (res) => {
        const executor = res.executor?.split(",")
        return includes(executor, this.getAccountNameCn.userId.toString())
      }
    },
    isShowExamine() {
      return (res) => {
        const examine = res.owner?.split(",")
        return includes(examine, this.getAccountNameCn.userId.toString())
      }
    }
  },
  methods: {
    // 点击审核，抢单
    examine(data) {
      this.workNo = data.workNo
      this.workId = data.workId
      this.taskId = data.taskId
      this.isExamine = true
      http(api.grabTask, {taskId: this.taskId}).then(() => {
        this.getWrokDetail()
      })
    },
    checkInfo(data) {
      console.log(data)
      this.workNo = data.workNo
      this.workId = data.workId
      this.taskId = data.taskId
      if (data.status == 300) {
        this.getWrokDetail()
        setTimeout(() => {
          this.isCheckInfo = true
        }, 500)
        return
      }
      if(data.status == 200){
        this.$confirm("确定开始执行？", {
          title: "提示",
          customClass: "message - logout",
          type: "warnig",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        }).then(() => {
          http(api.grabTask, {taskId: this.taskId}).then(() => {
            this.getWrokDetail()
            this.paginationData.pageNum = 1
            this.getListData()
          })
        })
      }
    },
    // 提交验收
    confirmCheck() {
      this.$refs.checkInfos.confirmAdd()
    },
    // 验收成功
    checkSucc() {
      this.isCheckInfo = false
      this.isExamine = false
      this.paginationData.pageNum = 1
      this.getListData()
    },
    checkSuccCheckInfo() {
      this.isCheckInfo = false
      this.isExamine = false
      this.paginationData.pageNum = 1
      this.getListData()
    },
    cancel() {
      this.isCheckInfo = false
      this.paginationData.pageNum = 1
      this.getListData()
    },
    // 获取详情
    getWrokDetail() {
      this.fileList = []
      let params = {
        workNo: this.workNo,
        taskId: this.taskId
      }
      http(api.workFindDetails, params).then(res => {
        this.taskId = res.taskId
        this.workId = res.workId
        this.oamContent = res.oamContent
        let arr = res.fileResourceUrls ? res.fileResourceUrls?.split(",") : []
        for (let i in arr) {
          let pathType = arr[i].slice(arr[i].lastIndexOf("/") + 1)
          this.fileList.push({url: this.$imageUrls + arr[i], name: pathType, fileUrl: arr[i]})
        }
        this.$set(this.checkDetail, "reason", res.reason)
        this.$set(this.checkDetail, "solution", res.solution)
        this.$set(this.checkDetail, "fileList", this.fileList)
      })
    },
    resetForm() {
      this.workOrder = false
      this.$refs.works.reset()
    },
    saveWork() {
      this.workOrder = false
      this.paginationData.pageNum = 1
      this.getListData()
    },
    confirmWork() {
      this.$refs.works.confirmAdd()
    },
    dispatching(row) {
      this.workOrder = true
      this.oamWarning = row
    },
    goDetail(row) {
      if(this.activeName == 0){
        this.$router.push({
          path: "/faultMag-warningDetail", query: {
            type: row.workType == "fault" ? 1 : 2,
            deputy: this.activeName == 0 ? 1 : 2,
            taskId: row.taskId,
            workNo: row.workNo
          }
        })
      }else{
        this.$router.push({
          path: "/faultMag-warningDetail", query: {
            type: row.workType == "fault" ? 1 : 2,
            deputy: this.activeName == 0 ? 1 : 2,
            workNo: row.workNo
          }
        })
      }
    },
    // 排序
    changeSort(val) {
      if(!val?.order){
        this.filters.orderByColumn = "planExecutionStartTime"
        this.filters.isAsc = "desc"
      } else if (val.order === "ascending") {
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
      return (index + 1 + this.paginationData.pageSize * (this.paginationData.pageNum - 1))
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
    // 切换待办已办
    changeActiveName({name}) {
      this.$refs.filter.resetForm()
      this.$router.replace({path: "/repairMag/repairList", query: {activeName: name}})
      this.$nextTick(() => {
        this.$refs.tableList?.clearSort()
      })
    },
    formatTimeRange(startTime, endTime) {
      if (startTime || endTime) {
        return (startTime || "--") + " 至 " + (endTime || "--")
      }
      return "--"
    },
    formatTableItem(row, column, cellValue) {

      return this.$formatUiValue(cellValue)
    },
    formatCategory(arr, cellValue) {
      for (let item in arr) {
        if (arr[item].value == cellValue) {
          return arr[item].label
        }
      }
    },
    formatGatewayType(row, column, bindingCode) {
      return this.$formatUiValue(get(bindingCode, "value"))
    },
    // 获取列表
    getListData() {
      const apiUrl = this.activeName == "0"
        ? api.getWorkFindTodo
        : this.activeName == "1" ? api.getWorkFindDone : api.getWorkFindAll
      let params = {
        projectId: this.getStationCode,
        ...this.filters,
        ...this.paginationData
      }
      http(apiUrl, params).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    },
    searchData(filerForm) {
      this.paginationData.pageNum = 1
      let newFilters = {
        ...this.filters,
        ...filerForm,
        workNo: filerForm.searchName
      }
      if (!isEqual(this.filters, newFilters)) {
        this.filters = newFilters
        this.getListData()
      }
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
      console.log(item, formType)
      // if(!formType){
      //   this.alertSuccess("解除成功")
      // }else{
      //   this.alertSuccess("取消解除成功")
      // }
    },
    //解除预警
    secure() {
      console.log(this.selectList)
      if (this.selectList.length) {

        const h = this.$createElement
        this.$confirm("", {
          title: "解除报警",
          customClass: "message - logout",
          type: "warnig",
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          message: h("p", null, [
            h("span", null, "已选择 "),
            h("span", {style: "color: var(--themeColor)"}, this.selectList.length),
            h("span", null, "条告警记录，确认解除？ ")
          ])
        }).then(() => {
          if (!this.isRelievePage) { //未解除
            let params = {
              warnIds: this.selectList,
              operateType: 1
            }
            http(api.operateStatus, params).then(() => {
              this.alertSuccess("解除成功")
              this.paginationData.pageNum = 1
              this.getListData()
            })
          } else { //已解除
            let params = {
              faultIds: this.selectList,
              operateType: 1
            }
            http(api.faultOperateStatus, params).then(() => {
              this.alertSuccess("解除成功")
              this.paginationData.pageNum = 1
              this.getListData()
            })
          }

        })
      } else {
        this.$message({
          type: "info",
          message: "请选择"
        })
      }

    },
    // 取消解除
    cancelDissolve() {
      if (this.selectList.length) {
        const h = this.$createElement
        this.$confirm("", {
          title: "取消解除",
          customClass: "message - logout",
          type: "warnig",
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          message: h("p", null, [
            h("span", null, "已选择 "),
            h("span", {style: "color: var(--themeColor)"}, this.selectList.length),
            h("span", null, "条告警记录，确认解除？ ")
          ])
        }).then(() => {
          if (this.isRelievePage) {
            let params = {
              warnIds: this.selectList,
              operateType: 0
            }
            http(api.operateStatus, params).then(() => {
              this.alertSuccess("取消解除成功")
              this.paginationData.pageNum = 1
              this.getListData()
            })
          } else {
            // 故障
            let params = {
              faultIds: this.selectList,
              operateType: 0
            }
            http(api.faultOperateStatus, params).then(() => {
              this.alertSuccess("取消解除成功")
              this.paginationData.pageNum = 1
              this.getListData()
            })
          }
        })
      } else {
        this.$message({
          type: "info",
          message: "请选择"
        })
      }
    },
    // 导出
    exportToExcel2(type) {
      // exportAsExcel(str, this.$refs.table.$el)
      let params = {
        projectId: this.getStationCode,
        todoRoAll: parseInt(this.activeName) + 1, //1-代办、2-已办、3-全部
        ...this.filters,
        ...this.paginationData,
        exportType: type == "全部" ? "1" : "0" //导出类型(0：当前页,1：全部)
      }
      http(api.workExport, params).then((res) => {
        // let name = this.activeName == "0" ? "我的代办" : this.activeName == "1" ? "我的已办" : "全部"
        let str = this.getStationInfo.projectName + "工单列表"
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
    // 获取筛选条件数据
    loadFormItems() {
      this.workType = [
        {label: "故障", value: "fault"},
        {label: "告警", value: "warning"}
      ]
      this.moreFilterFormItems = this.activeName == "0" ? getRepairListFilterFormItems(
        this.workType
      ) : getRepairListDoneFilterFormItems(this.workType)
    },
    updateActiveNameByRoute() {
      this.activeName = (this.$route.query.activeName || 0) + ""
    },
    getInitFilters() {
      return {
        orderByColumn: "planExecutionStartTime",
        isAsc: "desc",
        planTime: [],
        actualTime: [],
        workType: "",
        searchName: "",
        status: [],
        level: [],
        workNo: "",
        breakerCode: this.$route.query?.breakerCode
      }
    }
  },
  watch: {
    "$route.query.activeName"() {
      if (includes(this.$route.path, "faultMag")) {
        this.updateActiveNameByRoute()
      }
    },
    activeName() {
      if (this.$route.params.workNo) {
        this.$set(this.filters, "searchName", this.$route.params.workNo)
        this.$set(this.filters, "workNo", this.$route.params.workNo)
        this.getListData()
      }else{
        this.paginationData.pageNum = 1
        this.statusOptions = this.activeName == "1" ? orderDoneStatus : orderStatus
        this.filters = this.getInitFilters()
        this.loadFormItems()
        this.getListData()
      }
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

/deep/ .el-table {
  border-bottom: 1px solid var(--border) !important;

  .el-table__body-wrapper {
    // height: 99% !important;
    border-bottom: none;
  }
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
  width: 64px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 4px;
  font-size: 14px;

  &.level_1 {
    color: #d92b38;
    background: rgba(217, 43, 56, 0.1);
  }

  &.level_2 {
    color: #f2a230;
    background: rgba(242, 162, 48, 0.1);
  }

  &.level_3 {
    color: #3377ff;
    background: rgba(51, 119, 255, 0.1);
  }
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

  &+.operation-btn {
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

  /deep/ .el-tabs__item:hover {
    border-radius: 8px;
    color: var(--fontColorTitle) !important;
    background: var(--background1stLvContainer) !important;
    border: 1px solid var(--border);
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

  &.el-button+.el-button {
    margin-left: 24px;
  }
}

.info .param-name {
  margin-left: 10px;
}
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
      color: #fff;
      background-color: #00d8c3;
      border-color: #00d8c3;
    }
  }
}

.operIcon {
  width: 13px;
  height: 13px;
  margin-right: 4px;
}

.overdue-tag {
  color: #d92b38;
  font-size: 14px;
  font-weight: 500;
  line-height: 14px;

  &-left {
    display: inline-block;
    width: 12px;
    height: 12px;
    background: #d92b38;
    border-radius: 2px;
    margin-right: 8px;
  }
}

.overdue {
  color: #d92b38;
}
.info-content{
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-right: 15px;
  .img-icon {
    width: 20px;
    height: 20px;
    color: #829199;
  }
}

.info-state {
  display: flex;
  align-items: center;
  padding: 0px 8px;
  // justify-content: center;
  width: fit-content;
  border-radius: 4px;

  .img-icon {
    width: 14px;
    height: 14px;
    margin-right: 5px;
    color: #829199;
  }

}

.wpg {
  color: #829199 !important;
}

.dcl {
  color: #f2a230 !important;
}

.clz {
  color: #f2a230 !important;
}

.dsh {
  color: #f2a230 !important;
}

.ycl {
  color: #14cc48 !important;
}

#hidden-table {
  display: none !important;
}
.repairList {
  /deep/ .el-table{
    &__cell{
      &.is-center{
      text-align: center!important;
    }
    }
  } 
}
.repairCenter{
  .th{
    text-align: center!important;
  }
}
</style>
