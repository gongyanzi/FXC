<template>
  <card-layout :title="title">
    <div v-if="hasData" class="chart" ref="chart"/>
    <i class="el-icon-loading" v-else-if="isLoading"/>
    <span class="nodata" v-else>暂无数据</span>
  </card-layout>
</template>
<script>
import api from "api"
import http from "http"
import {isEqual} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {defaultLegendsOption, getCommonAxisY, getCommonTooltip, getLineSeries} from "components/charts/chart"
import {getNoThemeCommonAxisX} from "../js/chart.js"
import cardLayout from "./cardLayout.vue"
export default {
  name: "storeCurrent",
  components: {
    cardLayout
  },
  props: {
    visible: Boolean,
    store: {},
    currentError: {}
  },
  mounted() {
  },
  data() {
    return {
      colors: ["rgba(245, 170, 77, 1)", "rgba(56, 204, 186, 1)", "rgba(255, 114, 85, 1)"],
      legends: ["A相", "B相", "C相"],
      unit: "A",
      chartData: {},
      chart: {},
      timer: null,
      isLoading: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    hasData() {
      return this.chartData?.xlist?.length
    },
    interval() {
      return this.store?.isAbnormal ? (30 * 3000) : (15 * 60 * 1000)
    },
    title() {
      return `实时电流（${this.store.domainName}）`
    },
    dataRequestParam() {
      let time = ""
      if (this.store.isAbnormal) {
        time = this.currentError?.warningTime || new Date().getTime()
      }
      return {
        projectId: this.getStationCode,
        breakerCode: this.currentError?.breakerCode,
        warningTime: time
      }
    }
  },
  watch: {
    dataRequestParam: {
      immediate: true,
      handler(newV, oldV) {
        if (this.visible && !isEqual(newV, oldV)) {
          this.loadData()
          this.startTimer()
        }
      }
    },
    chartData: {
      immediate: true,
      handler(newV, oldV) {
        if (!isEqual(newV, oldV)) {
          this.$nextTick(() => {
            if (this.hasData) {
              if (!this.chart) {
                this.chart = this.$echarts.init(this.$refs.chart)
              }
              this.drawChart()
            } else {
              this.chart = null
            }
          })
        }
      }
    },
    visible() {
      if (!this.visible) {
        this.stopTimer()
      }
    }
  },
  beforeDestroy() {
    this.stopTimer()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    stopTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    },
    startTimer() {
      this.stopTimer()
      this.timer = setInterval(this.loadData, this.interval)
    },
    isSinglePoint(preValue, value, latterValue) {
      return (preValue === undefined || preValue === null || preValue === "")
          && (latterValue === undefined || latterValue === null || latterValue === "")
    },
    loadData() {
      if (!this.visible) {
        return
      }
      this.chartData = {}
      this.isLoading = true
      http(api.getFireElectricParamByType, this.dataRequestParam).then(res => this.chartData = res || [])
        .finally(() => this.isLoading = false)
      this.chartData = {
        "ylist": {
          "A相电流": [
            1, 2, 3, 4, 5, 6, 7, 8, 9, 12
          ],
          "B相电流": [
            10, 20, 30, 40, 50, 60, 70, 80, 90, 120
          ],
          "C相电流": [
            6, 7, 31, 43, 15, 66, 70, 18, 91, 12
          ]
        },
        "xlist": [
          "2024-09-19 09:38:11",
          "2024-09-19 09:38:26",
          "2024-09-19 09:38:41",
          "2024-09-19 09:38:56",
          "2024-09-19 09:39:11",
          "2024-09-19 09:39:26",
          "2024-09-19 09:39:41",
          "2024-09-19 09:39:56",
          "2024-09-19 09:40:11",
          "2024-09-19 09:40:26"
        ]
      }
    },
    getOption(data, legends, yUnit) {
      const xAxis = getNoThemeCommonAxisX(data.xlist, true)
      xAxis.splitLine.show = false
      const yList = data.ylist || []
      const yAxis = getCommonAxisY(yUnit, [0, 8, 0, -25], "", "right", false, "#3F4D5F", "#3F4D5F")
      yAxis.splitLine = {show: true, lineStyle: {type: [1, 3], dashOffset: 1, color: "#3F4D5F"}}
      const legend = {...defaultLegendsOption, left: "center", itemWidth: 14,
        itemHeight: 2, icon: "rect", textStyle: {color: "#fff"}}
      return {
        xAxis,
        yAxis,
        grid: {
          top: 35,
          bottom: 20,
          left: 25,
          right: 25,
          containLabel: true
        },
        legend,
        dataZoom: [
          {
            type: "slider",
            start: 0,
            end: 100,
            height: 6,
            left: 10,
            right: 4,
            bottom: 6,
            moveHandleStyle: {opacity: 0.5}
          },
          {type: "inside", start: 0, end: 100}
        ],
        tooltip: getCommonTooltip(yUnit, "", "rgba(255, 255, 255, 0.7)", "rgba(255, 255, 255, 0.7)", 
          "#303440", "#1E1F25", false),
        series: this.getSeries(yList, legends)
      }
    },
    getSeries(yList, legends) {
      let ychart = []
      for( let key in yList){
        ychart.push(yList[key])
      }
      return ychart.map((line, index) => this.getLine(legends[index], line || [], 
        this.colors[index], "circle", index + 1))
    },
    getLine(name, data, color, symbol = "circle", z) {
      let lineSeries = getLineSeries(name, data, color, symbol, z)
      lineSeries.itemStyle.normal.borderColor = color
      return lineSeries
    },
    drawChart() {
      this.$nextTick(()=>{
        this.chart = this.$echarts.init(this.$refs.chart)
        this.chart.setOption(this.getOption(this.chartData, this.legends, this.unit))
      })
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .date-types {
  display: none !important;
}

.nodata {
  margin: auto;
  font-size: 14px;
  color: #C9CDD4;
}

.el-icon-loading {
  margin: auto;
  font-size: 18px;
  color: #fff;
}

.chart {
  width: 100%;
  height: 100%;
}

/deep/ .collapse-button {
  display: none !important;
}

</style>
