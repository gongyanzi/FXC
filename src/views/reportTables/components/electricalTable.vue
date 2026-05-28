<template>
  <div class="table_container">
    <el-tabs v-model="activeTabRight" @tab-click="handleClick">
      <el-tab-pane v-for="(item,index) in tabRight" :key="index" :label="item.label" :name="item.name"/>
    </el-tabs>
    <div class="table_search">
      <el-date-picker v-show="activeTabRight == '3'" v-model="filters.dateRange1" type="date" 
        range-separator="至" placeholder="选择日期" format="yyyy-MM-dd" value-format="yyyy-MM-dd" 
        :picker-options="dayPickerOptions"/>
      <el-date-picker v-show="activeTabRight == '2'" v-model="filters.dateRange2" type="daterange" 
        format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="monthPickerOptions" start-placeholder="开始日期"
        end-placeholder="结束日期" range-separator="至"/>
      <el-date-picker v-show="activeTabRight == '1'" v-model="filters.dateRange3" type="monthrange"  
        format="yyyy-MM" value-format="yyyy-MM" :picker-options="yearPickerOptions" start-placeholder="开始月份"
        end-placeholder="结束月份" range-separator="至"/>
      <el-button type="primary" style="margin-left: 16px" @click="searchTable">查询</el-button>
      <div class="table_search_unit">单位：kW·h</div>
      <el-button v-if="tableData.length > 0" icon="el-icon-download" @click="exportToExcel" class="more-filter"/>
    </div>
    <div class="table_content">
      <xAxis-table v-loading="loading" :mockRawData="tableData" :total="total" :pageObj="pageObj" :filters="filters"
       :timeList="timeList" @sizeChange="sizeChange" @pageChange="pageChange"/>
    </div>
  </div>
</template>
<script>

import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Tabs, TabPane, DatePicker} from "element-ui"
import xAxisTable from "./xAxisTable"
// import bus from "components/common/bus"

export default{
  name: "electricalTable",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    elDatePicker: DatePicker,
    xAxisTable
  },
  props: {
    treeNodeData: {
      type: Object,
      default: () => {}
    }
  },
  data(){
    return{
      loading: false,
      activeTabRight: "3",
      tabRight: [
        {
          label: "日报",
          name: "3"
        },
        {
          label: "月报",  
          name: "2"
        },
        {
          label: "年报",
          name: "1"
        }
      ],
      filters: {
        dateRange1: "",
        dateRange2: [],
        dateRange3: []
      },
      pageObj: {
        pageNo: 1,
        pageSize: 10
      },
      tableData: [],
      timeList: [],
      total: 0,
      // 禁用今天及以后的日期（且只能从当前时间往前推一年）
      dayPickerOptions: {
        disabledDate(time) {
          const now = new Date()
          const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          const oneYearAgoStart = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
          return time.getTime() >= todayStart.getTime() || time.getTime() < oneYearAgoStart.getTime()
        }
      },
      // 最多只能选择往前60天，今天无法选择
      // monthPickerOptions: {
      //   disabledDate: (time) => {
      //     const now = new Date()
      //     const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      //     const sixtyDaysAgo = new Date(today)
      //     sixtyDaysAgo.setDate(today.getDate() - 60)
        
      //     // 禁用今天及之后，以及60天前的日期
      //     return time.getTime() >= today.getTime() || time.getTime() < sixtyDaysAgo.getTime()
      //   }
      // },
      // 能选择的时间范围只能是从当前时间开始往前推近一年的，且今天无法选择，在这一年的范围内，每次最多只能选60天
      monthPickerOptions: {
        disabledDate: (time) => {
          const now = new Date()
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        
          const isAfterToday = time.getTime() >= today.getTime()
          const isBeforeOneYearAgo = time.getTime() < oneYearAgo.getTime()
          // 如果没有选择任何日期，只受基本限制
          if (!this.tempStartDate && !this.tempEndDate) {
            return isAfterToday || isBeforeOneYearAgo
          }
    
          // 如果已经选择了开始日期
          if (this.tempStartDate && !this.tempEndDate) {
            const sixtyDaysLater = new Date(this.tempStartDate)
            sixtyDaysLater.setDate(sixtyDaysLater.getDate() + 59)
            const sixtyDaysEarlier = new Date(this.tempStartDate)
            sixtyDaysEarlier.setDate(sixtyDaysEarlier.getDate() - 59)
      
            // 限制选择范围在开始日期前后60天内
            return isAfterToday || isBeforeOneYearAgo || 
             time.getTime() > sixtyDaysLater.getTime() || 
             time.getTime() < sixtyDaysEarlier.getTime()
          }
    
          // 如果已经选择了结束日期（倒着选的情况）
          if (this.tempEndDate && !this.tempStartDate) {
            const sixtyDaysLater = new Date(this.tempEndDate)
            sixtyDaysLater.setDate(sixtyDaysLater.getDate() + 59)
            const sixtyDaysEarlier = new Date(this.tempEndDate)
            sixtyDaysEarlier.setDate(sixtyDaysEarlier.getDate() - 59)
      
            // 限制选择范围在结束日期前后60天内
            return isAfterToday || isBeforeOneYearAgo || 
             time.getTime() > sixtyDaysLater.getTime() || 
             time.getTime() < sixtyDaysEarlier.getTime()
          }
    
          return isAfterToday || isBeforeOneYearAgo
        },
        onPick: ({maxDate, minDate}) => {
          // 当选择第一个日期时
          if (minDate && !maxDate) {
            this.tempStartDate = minDate
            this.tempEndDate = null
          }else if (maxDate && !minDate) {
            this.tempEndDate = maxDate
            this.tempStartDate = null
          }else if (minDate && maxDate) {
            this.tempStartDate = null
            this.tempEndDate = null
          }
        }
      },
      // 最多只能选择往前12个月，当月无法选择
      yearPickerOptions: {
        disabledDate: (time) => {
          const now = new Date()
          const currentYear = now.getFullYear()
          const currentMonth = now.getMonth()
        
          // 12个月前的第一天
          const minDate = new Date(currentYear, currentMonth - 12, 1)
          // 当前月的前一个月最后一天
          const maxDate = new Date(currentYear, currentMonth, 0)
        
          return time.getTime() < minDate.getTime() || time.getTime() > maxDate.getTime()
        }
      },
      fileData: {},
      filename: ""
    }
  },
  watch: {
    treeNodeData: {
      handler(newVal) {
        if (newVal.checked.checkedKeys.length == 0) {
          this.filters.dateRange1 = ""
          this.filters.dateRange2 = []
          this.filters.dateRange3 = []
          this.tableData = []
          this.timeList = []
          this.total = 0
          this.pageObj.pageNo = 1
          this.pageObj.pageSize = 10
        }
      },
      deep: true
    },
    filters: {
      handler(val) {
        if(val.dateRange1 == "" || val.dateRange2.length == 0 || val.dateRange3.length == 0){
          this.tableData = []
          this.timeList = []
          this.total = 0
          this.pageObj.pageNo = 1
          this.pageObj.pageSize = 10
        }
      },
      deep: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"])
  },
  methods: {
    handleClick({name}) {
      this.activeTabRight = name
      this.filters.dateRange1 = ""
      this.filters.dateRange2 = []
      this.filters.dateRange3 = []
      this.tableData = []
      this.timeList = []
      this.total = 0
      this.pageObj.pageNo = 1
      this.pageObj.pageSize = 10
      // bus.$emit("refreshReportTable")
    },
    searchTable() {
      if(this.treeNodeData.checked.checkedKeys.length == 0){
        this.$message.warning("请选择日期")
        return
      }
      
      if((this.filters.dateRange1 == "" || this.filters.dateRange1 == null) 
        && (this.filters.dateRange2?.length == 0 || this.filters.dateRange2 == null) 
        && (this.filters.dateRange3?.length == 0 || this.filters.dateRange3 == null)){
        this.$message.warning("请选择日期")
        return
      }
      this.pageObj.pageNo = 1
      this.pageObj.pageSize = 10
      this.loadAssetTable()
      this.loadTimeList()
    },
    sizeChange(size) {
      this.pageObj.pageNo = 1
      this.pageObj.pageSize = size
      this.loadAssetTable()
      this.loadTimeList()
    },
    pageChange(page) {
      this.pageObj.pageNo = page
      this.loadAssetTable()
      this.loadTimeList()
    },
    getTimeParams() {
      const timeMap = {
        "3": {
          startTime: this.filters.dateRange1,
          endTime: this.filters.dateRange1
        },
        "2": {
          startTime: this.filters.dateRange2?.[0] || "",
          endTime: this.filters.dateRange2?.[1] || ""
        },
        "1": {
          startTime: this.filters.dateRange3?.[0] || "",
          endTime: this.filters.dateRange3?.[1] || ""
        }
      }
      return timeMap[this.activeTabRight] || {startTime: "", endTime: ""}
    },
    loadAssetTable() {
      this.loading = true
      this.tableData = []
      const {startTime, endTime} = this.getTimeParams()
      http(api.newReportTableList, {
        projectId: this.getStationCode,
        dateType: this.activeTabRight,
        domainCodeList: this.treeNodeData?.checked.checkedKeys,
        startTime,
        endTime,
        ...this.pageObj
      }).then((res) => {
        this.tableData = res.records
        this.total = res.total
        this.loading = false
      }) .catch(() => {
        this.loading = false
        this.total = 0
        this.pageObj.pageNo = 1
        this.pageObj.pageSize = 10
      })
    },
    loadTimeList(){
      this.loading = true
      this.timeList = []
      const {startTime, endTime} = this.getTimeParams()
      http(api.newReportTimeList,
        {
          projectId: this.getStationCode,
          dateType: this.activeTabRight,
          domainCodeList: this.treeNodeData?.checked.checkedKeys,
          startTime,
          endTime,
          ...this.pageObj
        })
        .then((res) => {
          this.timeList = res
        })
        .catch(() => {
          this.loading = false
          this.timeList = []
        })
    },
    exportToExcel() {
      const {startTime, endTime} = this.getTimeParams()
      let params = {
        projectId: this.getStationCode,
        dateType: this.activeTabRight,
        domainCodeList: this.treeNodeData?.checked.checkedKeys,
        startTime,
        endTime,
        ...this.pageObj
      }
      http(api.newReportExport, params).then((res) => {
        let str = this.getStationInfo.projectName + "_电能报表"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".xlsx")
        document.body.appendChild(link)
        link.click()
      })
    }
  }
}
</script>
<style scoped lang="less">
.table_container{
  height: 100%;
  padding: 16px;
  background: var(--background1stLvContainer);
  border-radius: 24px;
  ::v-deep .el-tabs .el-tabs__item {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 22px;
  }
  .table_search{
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    .table_search_unit{
      margin-left: auto;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 16px;
    }
    .more-filter{
      margin-left: 12px;
      width: 40px; 
      height: 40px; 
      border-radius: 8px;
      color: var(--fontColorTitle);
    }
  }
}
.table_content{
  height: calc(100% - 150px);
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>
