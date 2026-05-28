<template>
  <div class="top-chart" v-loading="showLoading">
    <div class="top-chart-title">{{ topName }}</div>
    <analysisCharts 
      v-if="!showLoading"
      :name="chartName"
      :chartData="chartData"
      :hasData="hasData"
      :showTab="isTimeSharing"
      :loading="showLoading"
      :unit="filterData.energyUnit"
      :apis="filterData.apis"/>
  </div>
</template>

<script>
import analysisCharts from "./analysisCharts.vue"
import {mapGetters, mapMutations} from "vuex"
export default {
  name: "analysisTopChart",
  components: {
    analysisCharts
  },
  props: {
    filterData: {
      type: Object
      // default: ()=>({})
    },
    resultData: {
      type: Object
    },
    showLoading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      chartName: "用电分时分析",
      chartData: {
        ymap: {}
      },
      tableList: [],
      chartRes: {},
      dateModesSpare: {
        electric: "用电",
        water: "用水",
        gas: "用燃气",
        steam: "用蒸汽"
      },
      pageNo: 1,
      pageSize: 10,
      hasData: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isTimeSharing() {
      return this.filterData?.apis == "timeSharing" ? true : false
    },
    apis() {
      return this.filterData.apis
    },
    topName() {
      const enerTypeText = !this.filterData.energyType
        ? ""
        : this.dateModesSpare[this.filterData.energyType] + this.filterData.name
      return enerTypeText 
    },
    apiType() {
      return this.filterData.apis == "timeSharing"
        ? 1
        : this.filterData.apis == "ringRatio"
          ? 2
          : 3
    }
  },
  watch: {
    resultData: {
      immediate: true,
      handler(){
        this.handleData(this.resultData)
      }
    }
  },
  mounted () {
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    // 图表
    getCharts(row) {
      this.chartName = this.topName + "（" + row.domainName + "）"
      const rowIndex = this.chartRes.list.length - 1
      this.getChartData(this.apiType, this.chartRes, rowIndex, row.domainName)
      this.dialogVisible = true
    },
    handleData(res){
      this.sumTotle = []
      if(res?.list?.length){
        this.tableTitle = res?.displayHeaders
          ? Object.keys(res?.displayHeaders).map((key) => ({
            key: res?.headers[key],
            label: res?.displayHeaders[key]
          }))
          : []
        this.tableList = res?.list || []
        this.chartRes = res
        this.getCharts(this.tableList[res.list.length - 1])
      }else{
        this.tableTitle = []
        this.tableList = []
        this.chartRes = {}
        this.showSum = false
        this.hasData = false
      }
    },
    getData(type) {
      let obj = {
        dataLabels: this.filterData.dataLabels,
        domainCodes: this.filterData.domainCodes,
        energyType: this.filterData.energyType,
        projectId: this.getStationCode,
        labelType: this.filterData.labelType,
        time: this.filterData.dateMethodDetail,
        timeUnit: this.filterData.dateMethod,
        pageNum: 1,
        pageSize: 10000
      }
      type == 1
        ? this.getTimesharing(obj)
        : type == 2
          ? this.getRingRatio(obj)
          : this.getYearOnYear(obj)
    },
    getChartData(type, res, index, domainName) {
      
      if (type == 1) {
        const ymap = []
        res.headers.forEach((item) => {
          return ymap.push(res.list[index]?.values[item] || null)
        })
        this.chartData.ymap = {}
        this.chartData.ymap[this.filterData.dateMethodDetail] = ymap
        this.chartData.xlist = res.displayHeaders
      } else if (type == 2) {
        const ymap = []
        const ymapPre = []
        ymap.push(res.list[index]?.values[res.headers[0]] || null)
        ymapPre.push(res.list[index]?.values[res.headers[1]] || null)
        this.chartData.ymap = {}
        this.chartData.ymap[res.headers[0]] = ymap
        this.chartData.ymap[res.headers[1]] = ymapPre
        this.chartData.ymap["环比"] = [
          res.list[index]?.values[res.headers[0]],
          res.list[index]?.values[res.headers[1]]
        ]
        this.chartData.xlist = [domainName]
      } else {
        const ymap = []
        const ymapNow = []
        let ymapYearOnYear = []
        const disLength = res.displayHeaders.length
        res.displayHeaders.forEach((item, ind)=>{
          let rateNow = res.yoyList[ind]["rate"] ? parseFloat(res.yoyList[ind]["rate"].split("%")[0]) : null
          ymapYearOnYear.push(
            rateNow
          )
        })
        res.headers.forEach((item, ind) => {
          if (ind < disLength) {
            ymap.push(res.list[index]?.values[item] || null)
          } else {
            ymapNow.push(res.list[index]?.values[item] || null)
          }
        })
        this.chartData.ymap = {}
        this.chartData.ymap[this.filterData.dateMethodDetail - 1] = ymap
        this.chartData.ymap[this.filterData.dateMethodDetail] = ymapNow
        this.chartData.ymap["同比"] = ymapYearOnYear
        this.chartData.xlist = res.displayHeaders
      }
      this.hasData = true
    }
  }
}
</script>

<style lang="less" scoped>
.top-chart {
  height: 480px;
  background: var(--background1stLvContainer);
  padding: 16px;
  overflow: hidden;
  position: relative;
  border-radius: 8px;
}
.top-chart-title {
  position: absolute;
  top: 16px;
  left: 16px;
  font-size: 18px;
  line-height: 18px;
  font-weight: bold;
  color: var(--fontColorTitle);
}
</style>
