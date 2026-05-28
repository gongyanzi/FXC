<template>
  <div class="wrap_warning">
    <div class="head" v-if="isShowTop">
      <div class="header-left">
        <el-tabs v-model="activeName" class="tabs" @tab-click="changeActiveName">
          <el-tab-pane label="故障清单 " name="0"></el-tab-pane>
          <el-tab-pane label="告警清单 " name="1"></el-tab-pane>
        </el-tabs>
      </div>

    </div>
    <div :class="['router-con scrollWarrp',{'no-margin':!isShowTop}]">
      <Warrp-temp>
        <template slot="search">
          <div class="head-search">
            <div class="btnLeft">
              <el-button type="primary" @click="secure" v-if="isWarningPage" :disabled="secureDisable">
                <svg-icon icon-class="secure1" class-name="faultIcon"></svg-icon>
                解除报警
              </el-button>
              <el-button type="primary" @click="cancelDissolve" v-if="isWarningPage" class="secure" 
              :disabled="secureDisable">
                <svg-icon icon-class="secure2" class-name="faultIcon"></svg-icon>
                取消解除
              </el-button>
            </div>
            <record-filter :isWarningPage="isWarningPage" ref="filter" v-if="moreFilterFormItems"
            :statusOptions="statusOptions" :more-filter-form="moreFilterForm" :more-filter-form-items="moreFilterFormItems"
             @submit="searchData" :criticalityArr="criticalityArr" @exportToExcel2="exportToExcel2"/>

          </div>

        </template>
        <template slot="table">
          <el-table ref="table" :data="tableList" height="100%"  :class="['scrollWarrp fixed-height',
          isShowTop&&'normalTable']" v-loading="tableLoading"
          @selection-change="handleSelectChange" @sort-change="changeSort">
            <el-table-column type="selection" width="50px" :selectable="selectable" v-if="isWarningPage">
            </el-table-column>
            <el-table-column :index="indexAdd" label="序号" type="index" width="60px" />
            <el-table-column label="等级" prop="criticality" sortable="custom" width="100px">
              <template slot-scope="scope">
                <data :class="'tag level_' + scope.row.criticality">{{ formatCategory(criticalityArr,
                  scope.row.criticality) }}</data>
              </template>
            </el-table-column>
            <el-table-column v-if="isWarningPage" label="告警类别" min-width="80px">
              <template slot-scope="scope">
                {{ formatCategory(faultCategory, scope.row.warningCategory) }}
              </template>
            </el-table-column>
            <el-table-column v-else label="故障类别" min-width="80px">
              <template slot-scope="scope">
                {{ formatCategory(faultCategory, scope.row.faultCategory) }}
              </template>
            </el-table-column>
            <el-table-column v-if="isWarningPage" label="告警类型" min-width="110px">
              <template slot-scope="scope">
                <span class="info">
                  <!-- {{ scope.row.breakerName +" "}} -->
                  {{ scope.row.warningType }}
                  <!-- {{ scope.row.alarmValue }} -->
                </span>
              </template>
            </el-table-column>
            <el-table-column v-else label="故障类型" min-width="100px">
              <template slot-scope="scope">
                <span class="info">
                  {{ scope.row.faultType }}
                </span>
              </template>
            </el-table-column>

            <el-table-column v-if="isWarningPage" label="告警信息" min-width="230px">
              <template slot-scope="scope">
                <span class="recover" v-if="scope.row.isRecover=='1'">告警自恢复</span>
                <span v-if="scope.row.warningType=='负荷偏高'||scope.row.warningType=='负荷偏低'">
                  
                  {{ scope.row.breakerName +" "}}
                  触发
                   {{ scope.row.warningType +" "}}
                  {{ scope.row.paramName }} 
                  <span v-if=" scope.row.alarmValue">: {{ scope.row.alarmValue }}</span>
                  {{ scope.row.limitValue }}

                </span>
                <span class="info" v-else>
                  {{ scope.row.warningContent }}
                  {{ scope.row.breakerName +" "}}
                  {{ scope.row.paramName }}
                  <span v-if=" scope.row.alarmValue">: {{ scope.row.alarmValue }}</span>
                  {{ scope.row.limitValue }}
                </span>
                
              </template>
            </el-table-column>
            <el-table-column v-else label="故障信息" min-width="230px">
              <template slot-scope="scope">
                <span class="recover" v-if="scope.row.isRecover=='1'">故障自恢复</span>
                <span class="info">
                  {{ scope.row.breakerName +" "}}
                  {{ scope.row.paramName }}
                  <span v-if=" scope.row.alarmValue">: {{ scope.row.alarmValue }}</span>
                  {{ scope.row.limitValue }}
                </span>
              </template>
            </el-table-column>
            <el-table-column v-if="isWarningPage" label="发生时间" sortable="custom" prop="warningTime" min-width="170px" />
            <el-table-column v-else label="发生时间" prop="faultTime"  sortable="custom" min-width="170px" />
            <el-table-column label="区域" min-width="230px" prop="domainNameStr" show-overflow-tooltip />
            <el-table-column v-if="isWarningPage" label="状态" min-width="100px">
              <template slot-scope="scope">
                <div class="handle-status">
                  <span class="secures" :class="scope.row.isRelieve == '0' ? 'info' : 
                  scope.row.isRelieve == '1' ? 'succ':''">
                    <svg-icon :icon-class="'warn' + scope.row.isRelieve" class-name="status-icon"></svg-icon>{{
                      formatCategory(statusOptions, scope.row.isRelieve) }}
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column v-else label="状态" min-width="100px">
              <template slot-scope="scope">
                <div class="handle-status">
                  <span class="secures" :class="scope.row.faultStatus == '0' ? 'info' : 
                  scope.row.faultStatus == '1' ? 'succ':''">
                    <svg-icon :icon-class="'warn' + scope.row.faultStatus" class-name="status-icon"></svg-icon>{{
                      formatCategory(statusOptions, scope.row.faultStatus) }}
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column v-if="isWarningPage" label="策略名称" :formatter="formatTableItem" show-overflow-tooltip
             prop="strategyName" min-width="120"/>
             <el-table-column v-else label="" show-overflow-tooltip prop="strategyName" width="10px" />
            <el-table-column label="操作" fixed="right" :min-width="isWarningPage&&isShowTop ? '210px':
            isWarningPage&&!isShowTop?'220px' : '140px'">
              <template slot-scope="scope">
                <div class="operation-col">
                  <svg-icon :icon-class="getIconClass(scope.row,'voiceFlag')" 
                    :class-name="getClassName(scope.row.voiceFlag)"></svg-icon>
                  <svg-icon :icon-class="getIconClass(scope.row,'textMsgFlag')" 
                    :class-name="getClassName(scope.row.textMsgFlag)"></svg-icon>
                  <el-button class="operation" size="medium" type="text" @click="toDetail(scope.row)">详情</el-button>
                  <el-button class="operation" size="medium" type="text" v-if="isWarningPage 
                  && scope.row.isRelieve == '0' && !scope.row.repairNumber" @click="secure(scope.row.id)">
                    解除报警</el-button>
                  <el-button class="operation" size="medium" type="text" v-if="isWarningPage 
                  && scope.row.isRelieve == '1' && !scope.row.repairNumber" @click="cancelDissolve(scope.row.id)">
                    取消解除</el-button>
                  <el-button class="operation" size="medium" v-if="isWarningPage && !scope.row.repairNumber 
                  && scope.row.isRelieve == '0'" type="text" @click="createWorkOrder(scope.row)">生成工单</el-button>
                  <el-button class="operation" size="medium" v-if="scope.row.repairNumber" type="text"
                   @click="WorkOrderDetail(scope.row)">工单详情</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background @current-change="handleCurrentChange" :current-page.sync="paginationData.pageNum" 
          :page-size.sync="paginationData.pageSize" :page-sizes="[10, 20, 50]" :total="total" 
          layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange" />
        </template>
      </Warrp-temp>
      <iwDrawer :modal="false" :visible.sync="isShowDetail" title="" size="50%">
        <faultDetails v-if="isShowDetail" :faultId="faultId" :eTypes=eTypes :type="type" :faultCategorys="faultCategory"
         :faultTypes="faultTypes" :criticalityArr="criticalityArr" @onsuce="onsuce"></faultDetails>
      </iwDrawer>
      <iwDrawer :modal="false" :visible.sync="workOrder" title="" size="430px">
        <addWorkOrder v-if="workOrder" :oamWarning="oamWarning" @saveWork="saveWork" ref="works" />
        <template slot="footer">
          <el-button type="info" @click="cancel">取消</el-button>
          <el-button type="primary" @click="confirmWork">确定</el-button>
        </template>
      </iwDrawer>
    </div>
  </div>
</template>
<script>
import api from "api"
import {Table, TableColumn, TabPane, Tabs} from "element-ui"
import http from "http"
import {get, includes, isEqual, map} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import faultDetails from "./faultDetail/faultDetailNew.vue"
import addWorkOrder from "./components/faultWarn/addWorkOrder.vue"
import RecordFilter from "./components/filter/recordFilter.vue"
import {getErrorWaningFilterFormItems, getErrorWaningFilterNoTreeFormItems} from "./utils/formConfigs"
import bus from "../../components/common/bus"

export default {
  name: "errorWarning",
  components: {
    RecordFilter,
    elTabs: Tabs,
    elTable: Table,
    elTabPane: TabPane,
    elTableColumn: TableColumn,
    addWorkOrder,
    iwDrawer,
    faultDetails
  },
  props: {
    activeNum: {
      type: String,
      default: "0"
    },
    isShowTop: {
      type: Boolean,
      default: true
    },
    isPHC: {
      default: false
    },
    domain: {
      type: Object,
      default: () => { }
    }
  },
  data() {
    return {
      secureDisable: false,
      oamWarning: "",
      faultId: "",
      isShowDetail: false,
      workOrder: false,
      type: "",
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      selectList: [],
      tableList: [],
      tableLoading: false,
      lastTableRequest: null,
      activeName: undefined,
      moreFilterFormItems: [],
      moreFilterForm: {
        criticality: [],
        faultCategory: [],
        domainCodes: [],
        eventType: [],
        faultType: [],
        dateList: []
      },
      statusOptions: [],
      faultStatus: "",
      criticality: [],
      filters: {
        sortProperties: this.getInitSortProperties()
      },
      warningIds: null,
      faultIds: null,
      eTypes: [], // 事件类型
      faultCategory: [], //故障预警类别
      faultTypes: [], //故障预警类型
      criticalityArr: [] //等级
    }
  },
  mounted() {
    // 等级
    http(api.subList, {dictCode: "criticality"}).then(res => {
      this.criticalityArr = map(res.records, (type) => ({
        value: type.dictKey,
        label: type.dictValue
      }))
    })
    // 事件类型
    http(api.subList, {dictCode: "event_type"}).then(res=>{
      this.eTypes = map(res.records, (type, index) => ({
        key: index,
        value: type.dictKey,
        label: type.dictValue
      }))
    })
    this.updateByRouteQuery()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"]),
    isWarningPage() {
      return this.activeName === "1"
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    // 获取图标类名
    getIconClass(row, type) { 
      if (type == "voiceFlag") {
        return row.voiceFlag === "1" ? "connect_phone" : "break_phone"
      }else{
        return row.textMsgFlag === "1" ? "connect_message" : "break_message"
      }
    },
    // 获取样式类名
    getClassName(row) {
      if (row == "0") {
        return "isCalledIcon"
      }else{
        return "isCalledIcon active"
      }
    },
    getInitSortProperties() {
      const property = this.activeName === "1" ? "warning_time" : "fault_time"
      return [{property, order: "DESC"}]
    },
    saveWork() {
      this.workOrder = false
      this.paginationData.pageNum = 1
      this.getListData()
    },
    onsuce() {
      this.paginationData.pageNum = 1
      this.getListData()
    },
    confirmWork() {
      this.$refs.works.confirmAdd()
    },
    cancel() {
      this.workOrder = false
      this.$refs.checkInfos.cancel()
    },
    // 点击创建工单
    createWorkOrder(row) {
      this.workOrder = true
      this.oamWarning = row
    },
    indexAdd(index) {
      return (
        index +
        1 +
        this.paginationData.pageSize * (this.paginationData.pageNum - 1)
      )
    },
    updateByRouteQuery() {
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
      this.updateActiveNameByRoute()
    },
    // 切换故障告警
    changeActiveName({name}) {
      this.tableList = []
      this.$refs.table.clearSort()
      this.$refs.filter.resetForm("reset")
      this.$router.replace({path: "/faultMag", query: {activeName: name}})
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
    // 排序
    changeSort(val) {
      this.filters.sortProperties = []
      let obj = {
        property: val.prop != "criticality" ? this.isWarningPage ? "warning_time" : "fault_time" : val.prop,
        order: val.order == "ascending" ? "ASC" : "DESC"
      }
      this.filters.sortProperties.push(obj)
      this.getListData()
    },
    // 获取列表
    getListData() {
      const apiUrl = this.isWarningPage ? api.getWarnList : api.getFaultList
      let params = {
        projectId: this.getStationCode,
        ...this.filters,
        ...this.paginationData,
        exportType: "0",
        warningIds: this.warningIds,
        faultIds: this.faultIds
      }
      this.isPHC ? params.breakerLargeGroup = "phc" : ""
      this.tableLoading = true
      if (this.lastTableRequest) {
        this.cancelRequest(this.lastTableRequest)
      }
      this.lastTableRequest = apiUrl?.url
      http(apiUrl, params).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
      }).finally(() => this.tableLoading = false)
    },
    searchData(filerForm) {
      if (this.domain) {
        filerForm.domainCodes = [this.domain.code]
      }
      this.paginationData.pageNum = 1
      let newFilters = {
        ...this.filters,
        faultStatus: this.faultStatus,
        criticality: this.criticality,
        ...filerForm,
        searchName: filerForm.searchName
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
    selectable(row) {
      if (!row.repairNumber) {
        return true
      }
    },
    // 表格选中
    handleSelectChange(val) {
      this.secureDisable = false
      this.selectList = []
      val.forEach(item => {
        if (item.repairNumber) {
          this.alertError("选中的数据有已生成工单的数据，不能进行操作")
          this.secureDisable = true
          return
        }
        this.selectList.push(item.id)
      })
    },
    //解除预警
    secure(id) {
      let secureArr = []
      this.tableList.map(item => {
        this.selectList.map(t => {
          if (t === item.id && item.isRelieve == 1) {
            secureArr.push(item)
          }
        })
      })
      if (secureArr.length === 0) {
        if (typeof id == "number") {
          this.secureInterface(1, "operateStatus", [id], "解除")
        } else {
          if (this.selectList.length) {
            const h = this.$createElement
            this.$confirm("", {
              title: "解除告警",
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
              if (this.isWarningPage) {
                this.secureInterface(1, "operateStatus", this.selectList, "解除")
              } else {
                // 故障
                this.faultSecureInterface(1, this.selectList, "解除")
              }
            })
          } else {
            this.alertError("请选择解除报警的项")
          }
        }
      } else {
        this.alertError("选中的数据有已解除警报的数据，不能进行操作")
      }
    },
    // 预警解除取消解除接口调用
    secureInterface(type, apiUrl, id, msg){
      // 解除/取消解除   url, id
      let params = {
        warnIds: id,
        operateType: type
      }
      http(api[apiUrl], params).then(() => {
        this.alertSuccess(msg)
        this.paginationData.pageNum = 1
        this.getListData()
        bus.$emit("faultCount")
        bus.$emit("faultCountRefresh", this.domain)
      })
    },
    // 故障解除取消解除接口调用
    faultSecureInterface(type, id, msg){
      // 解除/取消解除   url, id
      let params = {
        warnIds: id,
        operateType: type
      }
      http(api.faultOperateStatus, params).then(() => {
        this.alertSuccess(msg)
        this.paginationData.pageNum = 1
        this.getListData()
        bus.$emit("faultCount")
        bus.$emit("faultCountRefresh", this.domain)
      })
    },
    // 取消解除
    cancelDissolve(id) {
      let secureArr = []
      this.tableList.map(item => {
        this.selectList.map(t => {
          if (t === item.id && item.isRelieve == 0) {
            secureArr.push(item)
          }
        })
      })
      if (secureArr.length === 0) {
        if (typeof id == "number") {
          this.secureInterface(0, "operateStatus", [id], "取消解除")
        } else {
          if (this.selectList.length) {
            const h = this.$createElement
            this.$confirm("", {
              title: "取消解除告警",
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
              if (this.isWarningPage) {
                this.secureInterface(0, "operateStatus", this.selectList, "取消解除")
              } else {
                // 故障
                this.faultSecureInterface(0, this.selectList, "取消解除")
              }
            })
          } else {
            this.alertError("请选择取消解除的项")
          }
        }
      } else {
        this.alertError("选中的数据有未解除警报的数据，不能进行操作")
      }
    },
    // 导出
    exportToExcel2(type) {
      const apiUrl = this.isWarningPage ? api.warningExport : api.faultExport
      let params = {
        projectId: this.getStationCode,
        ...this.filters,
        ...this.paginationData,
        exportType: type == "全部" ? "1" : "0",
        warningIds: this.warningIds,
        faultIds: this.faultIds
      }
      http(apiUrl, params).then((res) => {
        let startTime = this.filters.dateList?.[0] ?? ""
        let endTime = this.filters.dateList?.[1] ?? ""
        let eleStr = !this.isShowTop ? this.domain.name : ""
        let str = this.getStationInfo.projectName + eleStr +
        (this.isWarningPage ? "告警清单" : "故障清单") +
          (startTime ? (startTime + " - " + endTime) : "")
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".xlsx")
        document.body.appendChild(link)
        link.click()
      })
    },
    // 跳转工单详情
    WorkOrderDetail(row) {
      this.$router.push({
        path: "/repairMag/repairList-warningDetail", query: {
          type: parseInt(this.activeName) + 1,
          workNo: row.repairNumber,
          deputy: 2
        }
      })
    },
    // 点击详情
    toDetail(row) {
      this.type = parseInt(this.activeName) + 1
      this.faultId = row.id
      this.isShowDetail = true
    },
    // 获取筛选条件数据
    loadFormItems() {
     
      //  故障预警类别
      http(api.subList, {dictCode: "fault_warn_category"}).then(res=>{
        let arr = []
        let typeArr = []
        res.records.forEach(item => {
          // 预警
          if (this.isWarningPage) {
            if (item.remark == "1") {
              arr.push(item)
              typeArr.push(item.dictKey)
            }
          } else {
            // 故障
            if (item.remark == "0") {
              arr.push(item)
              typeArr.push(item.dictKey)
            }
          }
        })
        this.faultCategory = map(arr, (type) => ({
          value: type.dictKey,
          label: type.dictValue
        }))
        // 故障类型
        const faultType = {
          searchTypes: typeArr
        }
        http(api.eventTypeList, faultType).then(faultTypeRes => {
          this.faultTypes = map(faultTypeRes, (type, index) => ({
            key: index,
            value: type.eventName,
            label: type.eventName
          }))
          this.moreFilterFormItems = this.isShowTop ? getErrorWaningFilterFormItems(
            this.isWarningPage, this.faultCategory, this.eTypes, this.faultTypes) : 
            getErrorWaningFilterNoTreeFormItems(this.isWarningPage, 
              this.faultCategory, this.eTypes, this.faultTypes)
        })
      })
    },
    filterTree(res){
      res.forEach(item=>{
        if(item.children.length){
          item.isLeaf = true
          this.filterTree(item.children)
        }else{
          item.isLeaf = false
        }
      })
    },
    updateActiveNameByRoute() {
      this.activeName = this.isShowTop ? (this.$route.query.activeName || 0) + "" : this.activeNum
    },
    alertError(msg) {
      this.$message({type: "error", message: msg})
    },
    alertSuccess(msg) {
      this.$message({type: "success", message: msg + "成功"})
    }
  },
  watch: {
    activeNum() {
      this.updateActiveNameByRoute()
    },
    "$route.query.activeName"() {
      if (includes(this.$route.path, "faultMag")) {
        this.updateActiveNameByRoute()
      }
    },
    "$route.query.warningIds": {
      immediate: true,
      handler() {
        this.warningIds = typeof this.$route.query.warningIds == "string" ?
          [this.$route.query.warningIds] : this.$route.query.warningIds
      }
    },
    "$route.query.faultIds": {
      immediate: true,
      handler() {
        this.faultIds = typeof this.$route.query.faultIds == "string" ? 
          [this.$route.query.faultIds] : this.$route.query.faultIds
      }
    },
    activeName() {
      this.paginationData.pageNum = 1
      const criticality = {
        dictCode: "warning_status"
      }
      http(api.subList, criticality).then((res) => {
        this.statusOptions = map(res.records, (type) => ({
          value: type.dictKey,
          label: type.dictValue
        }))
      })
      this.filters = {
        sortProperties: this.getInitSortProperties()
      }
      const newFilters = {
        ...this.filters,
        faultStatus: "0",
        criticality: [],
        faultCategory: [],
        domainCodes: [],
        eventType: [],
        faultType: [],
        dateList: [],
        searchName: ""
      }
      this.searchData(newFilters)
      this.loadFormItems()
    },
    faultStatus() {
      this.paginationData.pageNum = 1
      this.filters.faultStatus = this.faultStatus
    }
  }
}
</script>

<style lang="less" scoped>
.el-message-box__content {
  color: var(--fontColorTitle) !important;
}

.el-message-box__title {
  font-weight: bold;
  color: var(--fontColorTitle);
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}
/deep/.el-checkbox__inner {
  border-color: var(--checkboxBorder) !important;
}

.secure {
  margin-right: 16px;
}

.operIcon {
  width: 13px;
  height: 13px;
  margin-right: 4px;
}

.wrap_warning {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/deep/.el-table {
  border-bottom: 1px solid var(--border) !important;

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
  /deep/.search {
    width: 100%;
  }
  .head-search {
    display: flex;
    justify-content: space-between;
  }
  &.no-margin {
    margin: 0;
  }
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
    // border: 1px solid rgba(217, 43, 56, 0.2);
  }

  &.level_2 {
    color: #f2a230;
    background: rgba(242, 162, 48, 0.1);
    // border: 1px solid rgba(242, 162, 48, 0.2);
  }

  &.level_3 {
    color: #3377ff;
    background: rgba(51, 119, 255, 0.1);
    // border: 1px solid rgba(51, 119, 255, 0.2);
  }
}

.faultIcon {
  width: 16px;
  height: 16px;
  margin-right: 2px;
}

/deep/.el-drawer .el-drawer__header {
  display: none;
}

/deep/.el-button {
  height: 40px;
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
    padding: 0 10px 0 5px;
    cursor: pointer;
    width: fit-content;
    height: 28px;
    line-height: 28px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .info {
    color: var(--error);
    border: 1px solid var(--error);
  }

  .succ {
    color: var(--decideButton);
    border: 1px solid var(--decideButton);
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

  /deep/.el-tabs__item {
    width: 96px;
    height: 40px;
    font-size: 16px;
    text-align: center;
    padding: 0 !important;
    box-sizing: border-box;
    margin-top: 16px;
    color: var(--fontColorRegular) !important;
  }

  /deep/.el-tabs__item.is-active {
    border-radius: 8px;
    color: var(--fontColorTitle) !important;
    background: var(--background1stLvContainer) !important;
    border: 1px solid var(--border);
  }

  /deep/.el-tabs__active-bar {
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
    // margin-left: 24px;
  }
}
.recover {
  font-size: 14px;
  padding: 3px 4px;
  border-radius: 3px;
  border: 1px solid var(--fontColorSecondary);
  color: var(--fontColorSecondary);
  background: var(--shadowPointerColor);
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
/deep/ .el-table td .cell {
  display: block !important;
  min-height: fit-content !important;
  line-height: 20px !important;
  height: fit-content !important;
}
.operation-col{
  display: flex;
  align-items: center;
}
::v-deep .isCalledIcon{
  width: 16px;
  height: 16px;
  margin-right: 10px;
  &.active{
    color:var(--themeColor);
  }
}
</style>
