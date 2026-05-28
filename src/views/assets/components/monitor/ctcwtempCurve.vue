<template>
  <base-card-layout :title="title">
    <template slot="content">
      <div class="electrical-data">
        <empty v-if="noData" class="no-data"/>
        <div v-show="!noData" :ref="'envChart'+id" :id="'envChart'+id" class="chart"></div>
      </div>

    </template>
  </base-card-layout>

</template>

<script>
import BaseCardLayout from "./baseCardLayout"
// import http from "http"
// import api from "api"
import Empty from "../../../common/empty"
import {flatten, get, isEmpty, isNumber, map, uniq} from "lodash"
import {formatDate} from "utils"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getLineSeries,
  getGradientLineSeries
} from "components/charts/chart"
import {getTextWidth} from "utils/text"
import {mapGetters} from "vuex"

export default {
  name: "ctcwtempCurve",
  components: {
    BaseCardLayout,
    Empty
  },
  inject: ["domain"],
  data() {
    return {
      sensors: [],
      date: "",
      chartData: {},
      chart: undefined,
      sensorOptions: [],
      selectedSensors: [],
      limitLineColor: "#FF4343",
      colors: [["rgba(255, 171, 51, 0.3)", "rgba(255, 171, 51, 1)"],
        ["rgba(0, 216, 195, 0.3)", "rgba(0, 216, 195, 1)"],
        ["rgba(217, 43, 56, 0.3)", "rgba(217, 43, 56, 1)"]],
      selectedRow: {},
      unfilteredSensors: [],
      noData: false
    }
  },
  mounted() {
    this.initDate()
  },
  props: {
    title: {
      type: String,
      default: "温度曲线"
    },
    id: {
      type: String,
      default: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getcollapse"]),
    ...mapGetters("theme", ["getTheme"]),
    unit() {
      return get(this.chartData, "unit", "")
    },
    isInChart() {
      return this.id == "inChart"
    }
  },
  methods: {
    initDate() {
      const today = new Date()
      this.date = formatDate(today, "yyyy-MM-dd")
      this.loadDetail()
    },
    loadDetail() {

      const res = {
        unit: "℃",
        xlist: [1, 1, 2, 3, 4, 5, 6, 7, 8, 98],
        ylist: {
          "a相": [1, 1, 2, 3, 4, 5, 6, 17, 8, 98],
          "b相": [1, 12, 2, 3, 4, 35, 6, 7, 18, 98],
          "c相": [1, 1, 2, 33, 4, 5, 16, 7, 8, 98]
        }
      }
      res.ylist = this.isInChart ? {
        "a相": [12, 1, 42, 13, 4, 5, 6, 17, 8, 98],
        "b相": [1, 12, 22, 3, 4, 35, 6, 7, 18, 98],
        "c相": [1134, 1, 2222, 33, 4, 15, 16, 7, 8, 98]
      } : res.ylist
      this.chartData = res
      this.noData = isEmpty(this.chartData.ylist)
      this.drawChart()
      // return
      // http(api.electricalBYQHistoryTemperature, {domainCode: this.domain.code}).then(res => {
      //   this.chartData = res || {}
      // }).catch(() => {
      //   this.drawChart = {}
      // }).finally(() => {
      //   this.drawChart()
      // })
    },
    formatWarningLines() {
      return (this.chartData.warningLines || []).map(line => {
        const arr = []
        isNumber(line.minValue) && arr.push(line.minValue)
        isNumber(line.maxValue) && arr.push(line.maxValue)
        return arr
      })
    },
    drawChart() {
      // const warningLines = this.formatWarningLines()
      const option = {
        xAxis: getCommonAxisX(this.chartData.xlist || []),
        yAxis: getCommonAxisY(this.unit, [0, 0, 0, -25], true),
        grid: {
          top: 50,
          bottom: 20,
          left: Math.ceil(getTextWidth(this.unit, "8px sans-serif")),
          right: 20,
          containLabel: true
        },
        legend: {
          icon: "roundRect",
          right: "auto",
          top: 2,
          textStyle: {
            color: "#747A7F"
          },
          itemStyle: {
            borderWidth: 0
          },
          itemHeight: 6,
          itemWidth: 18
        },
        tooltip: getCommonTooltip(this.unit),
        series: this.getSeries(this.chartData.ylist)
      }
      // this.chart.clear()
      setTimeout(() => {
        this.chart = this.$echarts.init(this.$refs["envChart" + this.id])
        console.log(option)
        this.chart.setOption(option)
      }, 200)
      this.$nextTick(()=>{
        // this.chart = this.$echarts.init(document.getElementById("envChart" + this.id))
      })
    },
    getSeries(warningLines) {
      if (!this.chartData.ylist) {
        return []
      }
      return flatten(map(Object.keys(warningLines), (name, index) => {
        const data = warningLines[name]
        return this.getSeriesDataLine(name, data, this.colors[index], warningLines[index], index)
      }))
    },
    getSeriesDataLine(name, data, color, warningList = [], index) {
      const seriesDataLine = {
        ...getGradientLineSeries(name, data, color[0], color[1], color[0]),
        
        smooth: true,
        showSymbol: false,
        z: index + 1
        // markPoint: getToolTipMarkPointNew(color, [88, 36])
      }
      const warningLines = this.getWarningLines(name, warningList, color)
      return [
        seriesDataLine,
        ...warningLines
      ]
    },
    getWarningLines(name, lines, color) {
      const xListLength = get(this.chartData, "xlist.length")
      return map(uniq(lines), data => {
        return isNumber(data) ? {
          ...getLineSeries(name, new Array(xListLength).fill(data), "transparent", "none"),
          tooltip: {show: false},
          markLine: {
            label: {color, position: "insideEndTop"},
            symbol: "none",
            lineStyle: {color, type: "dotted"},
            data: [{name: "预警线", yAxis: data}]
          }
        } : {}
      })
    }
  },
  watch: {
    getTheme: {
      handler() {
        //父组件param对象改变会触发此函数
        this.drawChart()
      }
    },
    getcollapse() {
      setTimeout(() => {
        this.$echarts.init(this.$refs["envChart" + this.id]).resize()
      }, 500)
    }
  }
}
</script>

<style lang="less" scoped>
.header-slot {
  display: flex;
  justify-content: flex-end;
  flex: 1;
  margin-right: 20px;

  .el-dropdown-link {
    color: #26BFA6;
  }
}

.electrical-data {
  flex: 1;
  height: 100%;
  display: inline-flex;
  flex-direction: column;

  .chart {
    width: 100%;
    flex: 1;
    // width: 300px;
    // height: 200px;
  }

  .no-data {
    height: 100%;
  }

}
</style>
