<template>
  <warrpTempZY>
    <template slot="left">
      <!-- <sysFilterBar @onSearch="onSearch" /> -->
      <analyse-left-filter @filterChange="getFilter"></analyse-left-filter>
    </template>
    <template slot="right">
      <rightLayoutTopBottom class="top-content">
        <template slot="Rcontent">
          <analysisTopChart class="border-1px" :showLoading="showLoading" 
            :resultData="resultData" :filterData="filter"></analysisTopChart>
        </template>
        <template slot="Rbot">
          <analysis-table class="border-1px" :showLoading="showLoading"  
            :resultData="resultData"  :filterData="filter"  :style="{minHeight:botHeight+ 'px'}"/>
        </template>
      </rightLayoutTopBottom>
    </template>
  </warrpTempZY>
</template>

<script>
import AnalyseLeftFilter from "./itemComponents/analyseLeftFilter.vue"
import AnalysisTable from "./itemComponents/analysisTable"
import rightLayoutTopBottom from "./components/rightLayoutTopBottom"
import analysisTopChart from "./itemComponents/analysisTopChart"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"

export default {
  name: "index",
  components: {
    AnalysisTable,
    AnalyseLeftFilter,
    analysisTopChart,
    rightLayoutTopBottom
  },
  data() {
    return {
      filter: {},
      botHeight: 0,
      resultData: {},
      showLoading: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.calcHeight()
    this.showLoading = true
  },
  watch: {
    filter: {
      immediate: true,
      handler() {
        if(this.filter.hasError){
          this.showLoading = false
        }
        switch (this.filter.apis) {
          case "timeSharing":
            this.getData(1)
            break
          case "ringRatio":
            this.getData(2)
            break
          case "yearOnYear":
            this.getData(3)
            break
          default:
            break
        }
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getFilter(data) {
      let obj = JSON.parse(JSON.stringify(data))
      if(obj.apis == "timeSharing"){
        // 分时
        obj.api = "ExportElectricTime"
      }else if(obj.apis == "ringRatio"){
        obj.api = "ExportElectricCircle"
        // 环比
      }else if(obj.apis == "yearOnYear"){
        // 同比
        obj.api = "ExportElectricSame"
      }
      this.filter = obj
    },
    calcHeight(){
      let board = document.getElementsByClassName("top-content")[0]
      this.botHeight = board.offsetHeight - 496
    },
    getData(type) {
      let obj = {
        dataLabels: this.filter.dataLabels,
        domainCodes: this.filter.domainCodes,
        energyType: this.filter.energyType,
        projectId: this.getStationCode,
        labelType: this.filter.labelType,
        time: this.filter.dateMethodDetail,
        timeUnit: this.filter.dateMethod,
        startTime: this.filter.startTime,
        endTime: this.filter.endTime,
        pageNum: 1,
        pageSize: 10000
      }
      let apiName = type == 1 ? api.getAnalyseTimeList : type == 2 ? api.getAnalyseCircleList : api.getAnalyseSameList
      this.getTableData(obj, apiName)
    },
    getTableData(obj, apiName){
      this.showLoading = true
      this.cancelRequest(apiName.url)
      http(apiName, obj).then((res) => {
        this.showLoading = false
        this.resultData = res
      }).catch(()=>{
        this.resultData = {}
        this.showLoading = false
      })
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .right {
  padding-bottom: 0 !important;
  border: none !important;
}
.border-1px {
  border: 1px solid var(--border);
}
</style>
