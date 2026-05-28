<template>
  <div class="table_container">
    <div class="table_search" v-if="treeNodeData.domainCategory == 'D07'">
      <el-date-picker v-model="filters.dateRange" type="daterange" :picker-options="pickerOptions"
        format="yyyy-MM-dd" value-format="yyyy-MM-dd" start-placeholder="开始日期" end-placeholder="结束日期"
        range-separator="至"/>
      <el-select v-model="filters.paramsList" placeholder="请选择参数" clearable>
        <el-option v-for="(item, index) in electricParameterTab" :key="index" :label="item" :value="item"/>
      </el-select>
      <el-button type="primary" @click="searchTable">查询</el-button>
      <div class="date-types">
        <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
          @click="changeDate(item)">
          {{ item.label }}
        </span>
      </div>
    </div>
    <div class="table_content">
      <div class="nomenu" v-if="!isDevice">请选择设备</div>
      <div v-loading="loading" style="width: 100%; height: 100%;" v-else>
        <historyEcharts v-if="activeDate === '1'" :electricParameterLineData="electricParameterLineData"/>
        <historyTable v-if="activeDate === '2'" v-loading="loading" :tableList="tableList" :total="total" 
          :pageObj="pageObj" :filters="filters" @sizeChange="sizeChange" @pageChange="pageChange" 
          @onchangeSort="onchangeSort" :headerColumn="headerColumn"/>
      </div>
    </div>
  </div>
</template>
<script>

import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {DatePicker} from "element-ui"
// import {isEmpty} from "lodash"
import {DOMAIN_CATEGORY} from "../../../equipmentMonitor/js/constants"
import historyTable from "./historyTable"
import historyEcharts from "./historyEcharts.vue"

export default{
  name: "filterTab",
  components: {
    elDatePicker: DatePicker,
    historyTable,
    historyEcharts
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
      electricParameterTab: [],
      activeDate: "1",
      dateTypes: [
        {id: "1", label: "图表"},
        {id: "2", label: "报表"}
      ],
      filters: {
        dateRange: [],
        paramsList: ""
      },
      isASC: false,
      pageObj: {
        pageNo: 1,
        pageSize: 10
      },
      tableList: [],
      headerColumn: [],
      electricParameterLineData: {xlist: [], ylist: {}},
      total: 0,
      pickerOptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today = new Date(new Date().toLocaleDateString())
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime()// 直接return需要禁止的选择的日期
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    isDevice(){
      return this.treeNodeData.domainCategory === DOMAIN_CATEGORY.EQUIPMENT.type
    }
  },
  watch: {
    filters: {
      handler(val) {
        console.log(val)
        if (val.dateRange == null || val.dateRange.length == 0 || val.paramsList == "") {
          this.electricParameterLineData = {xlist: [], ylist: {}}
          this.total = 0
          this.pageObj.pageNo = 1
          this.pageObj.pageSize = 10
          this.$set(this, "tableList", [])
          this.$set(this, "headerColumn", [])
        }
      },
      deep: true
    },
    treeNodeData: {
      handler(val) {
        if (val?.breakerCode) {
          this.filters.paramsList = ""
          this.electricParameterTab = []
          this.getEquipmentElectricityParameterTab()
          this.electricParameterLineData = {xlist: [], ylist: {}}
          this.total = 0
          this.pageObj.pageNo = 1
          this.pageObj.pageSize = 10
          this.$set(this, "tableList", [])
          this.$set(this, "headerColumn", [])
        }
      },
      deep: true
    }
  },
  mounted() {
    this.filters.dateRange.push(this.getDateStr(-6))
    this.filters.dateRange.push(this.getDateStr(0))
  },
  methods: {
    getDateStr(AddDayCount) {
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear()
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    onchangeSort(val) {
      this.isASC = val
      this.loadAssetTable()
    },
    searchTable() {
      if(this.filters.dateRange == null || this.filters.dateRange.length == 0){
        this.$message.warning("请选择日期")
        return
      }
      if(this.filters.paramsList == ""){
        this.$message.warning("请选择参数")
        return
      }
      if(this.activeDate === "1"){
        this.electricParameterLineData = {xlist: [], ylist: {}}
        this.loadAssetEcharts()
      }else{
        this.total = 0
        this.pageObj.pageNo = 1
        this.pageObj.pageSize = 10
        this.$set(this, "tableList", [])
        this.$set(this, "headerColumn", [])
        this.loadAssetTable()
      }
    },
    getEquipmentElectricityParameterTab() {
      this.electricParameterTab = []
      http(api.equipmentElectricityParameterTab, {breakerCode: this.treeNodeData.breakerCode, type: 1}).then((res) => {
        this.filters.paramsList = ""
        // this.filters.paramsList = res[0]
        this.electricParameterTab = res
      })
    },
    changeDate(item){
      this.activeDate = item.id
      // if(item.id === "1" && !isEmpty(this.filters.paramsList) && !isEmpty(this.filters.dateRange)){
      //   this.loadAssetEcharts()
      // }else if(item.id === "2" && !isEmpty(this.filters.paramsList) && !isEmpty(this.filters.dateRange)){
      //   this.loadAssetTable()
      // }
    },
    sizeChange(size) {
      this.pageObj.pageNo = 1
      this.pageObj.pageSize = size
      this.loadAssetTable()
    },
    pageChange(page) {
      this.pageObj.pageNo = page
      this.loadAssetTable()
    },
    getTimeParams() {
      const timeMap = {
        "1": {
          startTime: this.filters.dateRange1,
          endTime: this.filters.dateRange1
        },
        "2": {
          startTime: this.filters.dateRange2?.[0] || "",
          endTime: this.filters.dateRange2?.[1] || ""
        },
        "3": {
          startTime: this.filters.dateRange3?.[0] || "",
          endTime: this.filters.dateRange3?.[1] || ""
        }
      }
      return timeMap[this.activeTabRight] || {startTime: "", endTime: ""}
    },
    // 图表
    loadAssetTable() {
      this.loading = true
      this.$set(this, "tableList", [])
      this.$set(this, "headerColumn", [])
      http(api.historyTableList, {
        breakerCode: this.treeNodeData.breakerCode,
        startTime: this.filters.dateRange[0],
        endTime: this.filters.dateRange[1],
        tabNameList: [this.filters.paramsList],
        isASC: this.isASC,
        ...this.pageObj
      }).then((res) => {
        this.loading = false
        if(res.list.length){
          for(let i in res.list[0].codeAndValue){
            this.headerColumn.push(res.list[0].codeAndValue[i])
          }
        }
        for(let i in res.list){
          for(let j in res.list[i].codeAndValue){
            res.list[i][res.list[i].codeAndValue[j].code] = res.list[i].codeAndValue[j].value
          }
        }
        this.tableList = res.list
        this.total = Number(res.total)
      }).catch(() => {
        this.loading = false
      })
    },
    // 数据
    loadAssetEcharts() {
      this.loading = true
      this.electricParameterLineData = {xlist: [], ylist: {}}
      http(api.historyEChart, {
        breakerCode: this.treeNodeData.breakerCode,
        startTime: this.filters.dateRange[0],
        endTime: this.filters.dateRange[1],
        tabNameList: [this.filters.paramsList]
      }).then((res) => {
        this.loading = false
        this.electricParameterLineData = res
      }).catch(() => {
        this.loading = false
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
    .el-select {
      width: 240px !important;
      margin: 0 16px;
    }
  }
}
.table_content{
  height: calc(100% - 50px);
  flex: 1;
  display: flex;
  flex-direction: column;
  .nomenu {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 18px;
  }
}
.date-types {
  margin-left: auto;
  display: flex;
  align-items: center;
  width: 240px;
  height: 34px;
  background: var(--timeSwitchBg);
  border-radius: 17px;
  border: 1px solid var(--border);
  // margin-left: auto;
  .type {
    width: 50%;
    height: 32px;
    line-height: 32px;
    text-align: center;
    border-radius: 17px;
    color: #C9CDD4;
    cursor: pointer;
    font-size: 14px;
    color: var(--fontColorRegular);
    font-weight: 400;
    box-sizing: border-box;

    &.active {
      background: var(--themeColor);
      color: #FFFFFF !important;
      box-shadow: inset 0px -1px 8px 0px rgba(255,255,255,0.25);
    }
  }
}
</style>
