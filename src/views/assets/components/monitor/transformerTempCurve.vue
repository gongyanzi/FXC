<template>
  <base-card-layout :title="title" has-chart>
    <!-- <div slot="header" class="header-slot">
      <el-select v-model="currentSensor" placeholder="请选择" size="mini" value-key="domainCode" >
        <el-option
            v-for="item in sensors"
            :key="item.domainCode"
            :label="item.domainName"
            :value="item">
        </el-option>
      </el-select>
    </div> -->
    <template slot="content">
      <div class="electrical-data">
        <empty v-if="noData" class="no-data"/>
        <div v-else id="envChart" class="chart"></div>
      </div>

    </template>
  </base-card-layout>

</template>

<script>
import BaseCardLayout from "./baseCardLayout"
import http from "http"
import api from "api"
import Empty from "../../../common/empty"
import {flatten, get, isEmpty, isNumber, map, uniq} from "lodash"
import {formatDate} from "utils"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getLineSeries,
  getToolTipMarkPointNew
} from "components/charts/chart"

export default {
  name: "breakerBottomCard",
  components: {
    BaseCardLayout,
    Empty
  },
  inject: ["domain"],
  data() {
    return {
      sensors: [],
      currentSensor: {},
      date: "",
      chartData: {},
      chart: undefined,
      sensorOptions: [],
      selectedSensors: [],
      limitLineColor: "#FF4343",
      colors: ["#387DFF", "#5ED6C8", "#F5A623", "#FF6612", "#67DBFF", "#B823F5"],
      selectedRow: {},
      unfilteredSensors: []
    }
  },
  mounted() {

    // this.sensors = this.transformerData.sensorList
    // this.currentSensor = this.sensors[0]
    this.initDate()
  },
  props: {
    transformerData: {}
  },
  computed: {
    title() {
      return "温度曲线"
    },
    unit() {
      return get(this.chartData, "unit", "")
    },
    noData() {
      return isEmpty(this.chartData.ylist)
    }
  },
  methods: {
    initDate() {
      const today = new Date()
      this.date = formatDate(today, "yyyy-MM-dd")
      this.loadDetail()
    },
    loadDetail() {
      http(api.electricalBYQHistoryTemperature, {domainCode: this.domain.code}).then(res => {
        this.chartData = res || {}
      }).catch(() => {
        this.drawChart = {}
      }).finally(() => {
        this.drawChart()
      })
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
          left: 30,
          right: 20
        },
        legend: {
          icon: "roundRect",
          right: 5,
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
      this.chart = this.$echarts.init(document.getElementById("envChart"))
      this.chart.setOption(option)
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
        ...getLineSeries(name, data, color, "emptyCircle"),
        smooth: true,
        showSymbol: false,
        z: index + 1,
        markPoint: getToolTipMarkPointNew(color, [88, 36])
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
    transformerData() {
      this.sensors = this.transformerData.sensorList
      // this.currentSensor = this.sensors[0]
    },
    currentSensor() {
      this.loadDetail()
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
  }

  .no-data {
    height: 100%;
  }

}
</style>
