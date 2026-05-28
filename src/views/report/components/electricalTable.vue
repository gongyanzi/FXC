<template>
  <div class="table_container">
    <div class="table_header" :class="{'noborder':activeTool == 2}">
      <div class="table_title">
        {{filterDatas.name}}
      </div>
      <div class="table_export">
         <iwReportExportButton  class="more-filter" :size="[36, 36]" 
        :api="'personalTableExport'" :filterData="fileData" :filename="filename"/>
      </div>
    </div>
    <div class="table_search" v-show="activeTool == 1">
      <el-form :model="searchForm" ref="searchForm" class="searchForm">
        <div class="search_container">
          <el-form-item label="采集周期" class="search_item">
            <el-select v-model="searchForm.durtion" placeholder="请选择采集周期" @change="changeDurtion">
              <el-option v-for="item in gatherCycleList" :key="item.key" :label="item.value" :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="时间区间" class="search_item">
            <el-date-picker type="datetimerange" v-model="searchForm.dateRange" range-separator="至"
             v-if="searchForm.durtion!='1天'" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss"
              :clearable="false" :picker-options="pickerOptions" start-placeholder="开始日期" 
              end-placeholder="结束日期" @blur="setpickerMinDate" />
           <el-date-picker type="daterange" v-model="searchForm.dateRange" range-separator="至" 
           v-if="searchForm.durtion=='1天'" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :clearable="false" 
       :picker-options="pickerOptions" start-placeholder="开始日期" end-placeholder="结束日期" @blur="setpickerMinDate" />
          </el-form-item>
          <el-form-item label="时间轴" class="search_item">
            <el-radio-group v-model="searchForm.domain">
              <el-radio label="X轴">X轴</el-radio>
              <el-radio label="Y轴">Y轴</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div class="table_content">
      <xAxis-table :searchData="searchForm" :filterDatas="filterDatas" v-if="searchForm.domain == 'X轴'"
       @exportTable="exportTable"></xAxis-table>
      <yAxis-table :searchData="searchForm" :filterDatas="filterDatas" v-if="searchForm.domain == 'Y轴'"
       @exportTable="exportTable"></yAxis-table>
    </div>
  </div>
</template>
<script>
import iwReportExportButton from "@/components/iw/iwReportExportButton"
import {DatePicker} from "element-ui"
import xAxisTable from "./xAxisTable"
import yAxisTable from "./yAxisTable"
import http from "http"
import api from "api"
export default{
  data(){
    return{
      pickerMinDate: null,
      pickerOptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today = new Date()
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime()// 直接return需要禁止的选择的日期
        }
      },
      searchForm: {
        dateRange: [],
        durtion: "",
        domain: "X轴"
      },
      gatherCycleList: [],
      fileData: {},
      filename: ""
    }
  },
  props: {
    filterDatas: {},
    activeTool: {}
  },
  components: {
    iwReportExportButton,
    elDatePicker: DatePicker,
    xAxisTable,
    yAxisTable
  },
  created(){
    this.timeSpans()
  },
  watch: {
    filterDatas: {
      deep: true,
      handler() {
        if(this.filterDatas?.name){
          this.searchForm.dateRange = []
          this.searchForm.dateRange.push(this.filterDatas.start)
          this.searchForm.dateRange.push(this.filterDatas.end)
          this.$set(this.searchForm, "durtion", this.filterDatas.durtion)
          this.$set(this.searchForm, "domain", this.filterDatas.domain)
        }else{
          this.searchForm = {
            dateRange: [],
            durtion: "",
            domain: "X轴"
          }
        }
      }
    },
    searchForm: {
      deep: true,
      handler() {
        let title = this.searchForm.dateRange[0] + "-" + this.searchForm.dateRange[1]
      + this.filterDatas.name
        this.filename = title
      }
    }
  },
  methods: {
    changeDurtion(){
      if(this.searchForm.durtion != "1天" && this.searchForm.dateRange[0].length == 10){
        this.searchForm.dateRange[0] = this.searchForm.dateRange[0] + " 00:00:00"
        this.searchForm.dateRange[1] = this.searchForm.dateRange[1] + " 00:00:00"
      }
    },
    exportTable(val){
      this.fileData = val
    },
    // 获取采集周期
    timeSpans(){
      http(api.timeSpan).then(res=>{
        this.gatherCycleList = res
      })
    },
    setpickerMinDate() {
      this.pickerMinDate = null
    }
  }
}
</script>
<style scoped lang="less">
.table_container{
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}
.table_header{
  height: 72px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border);
  margin: 0 3px;
  .table_title{
    font-size: 18px;
    font-weight: bold;
    color: var(--fontColorTitle);
    line-height: 72px;
  }
  /deep/.el-button{
    padding: 12px 15px;
  }
  .toolBtn{
    width: 14px;
    height: 14px;
    margin-right: 5px;
  }
}

.more-filter{
  padding-right: 0;
}
.noborder{
  border:none
}
.table_search{
  .search_container{
    display: flex;
    .search_item{
      margin-right: 16px;
      display: flex;
    }
  }
  .searchForm{
    margin-top: 16px;
  }
  /deep/.report_table{
    width: calc(100% - 65px);
  }
}
/deep/.el-form-item{
  margin-bottom: 16px;
}
.table_content{
  height: calc(100% - 150px);
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>
