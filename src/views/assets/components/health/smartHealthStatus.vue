<template>
  <base-card-layout has-chart has-more title="健康状态">
    <template slot="content">
      <div id="hsChart" :style="{width: '100%', height: '100%'}"></div>
    </template>
  </base-card-layout>
</template>

<script>
import BaseCardLayout from "../monitor/baseCardLayout"
import {isEqual, round} from "lodash"

const MIN_SYMBOL_SIZE = 0

export default {
  name: "healthyStatus",
  components: {
    BaseCardLayout
  },
  props: {
    healthyStatus: {
      type: Object,
      default: () => {
      }
    }
  },
  data() {
    return {
      lifeData: [
        {label: "分闸", valueKey: "open", color: "#FF6E64", x: 117, y: 76},
        {label: "合闸", valueKey: "close", color: "#38CCBA", x: 60, y: 180}
      ],
      scale: 1.3,
      chart: undefined,
      chartData: [], // [117, 76, 0, '电气寿命', '#1368F4'] x坐标，y坐标, value, name, color
      xMax: 0,
      xMin: 0,
      yMax: 0,
      yMin: 0
    }
  },
  mounted() {
    this.chart = this.$echarts.init(document.getElementById("hsChart"))
    this.updateChartData()
  },
  watch: {
    healthyStatus() {
      this.updateChartData()
    },
    chartData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
    }
  },
  methods: {
    drawChart() {
      this.chart.clear()
      let options = this.getOptions()
      this.chart.setOption(options)
    },
    updateChartData() {
      const chartData = []
      this.lifeData.forEach(data => {
        let value = this.healthyStatus[data.valueKey]
        if (value) {
          chartData.push([data.x, data.y, value, data.label, data.color])
        }
      })
      this.chartData = chartData
    },
    calcAxisMaxAndMin() {
      const xCoordinates = [], yCoordinates = []
      this.chartData.forEach(item => {
        const size = Math.max(100 * this.scale, MIN_SYMBOL_SIZE)
        xCoordinates.push(item[0] + size, item[0] - size)
        yCoordinates.push(item[1] + size, item[1] - size)
      })
      this.xMax = Math.max(...xCoordinates)
      this.xMin = Math.min(...xCoordinates)
      this.yMax = Math.max(...yCoordinates)
      this.yMin = Math.min(...yCoordinates)
    },
    getOptions() {
      this.calcAxisMaxAndMin()
      const scale = this.scale
      const xAxis = this.chartData.length > 0 ? {max: this.xMax, min: this.xMin} : {}
      const yAxis = this.chartData.length > 0 ? {max: this.yMax, min: this.yMin} : {}
      const legendData = this.chartData.map(item => item[3])
      const option = {
        grid: {
          left: 0,
          top: "10%",
          right: 100,
          bottom: 10
        },
        legend: {
          right: "0",
          top: "middle",
          data: legendData,
          orient: "vertical",
          icon: "path://M512 0C229.2 0 0 229.2 0 512s229.2 512 512 512 512-229.2 512-512S794.8 0 512 0z m0 608c-53 0-96-43-96-96s43-96 96-96 96 43 96 96-43 96-96 96z",
          textStyle: {
            color: "#778CA2",
            lineHeight: 20
          }
        },
        emphasis: {
          focus: "series"
        },
        tooltip: {
          trigger: "item",
          formatter: function (params) {
            let tooltip = "<div style='text-align:left; position: relative;'>"
            tooltip += `<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color:${params.data[4]};'></span>${params.seriesName}：${params.data[2]}%<br>`
            tooltip += "</div>"
            return tooltip
          }
        },
        xAxis: {show: false, ...xAxis},
        yAxis: {show: false, ...yAxis},
        series: this.chartData.map((dataItem, index) => {
          return {
            name: dataItem[3],
            data: [dataItem],
            type: "scatter",
            symbolSize: function () {
              return Math.max(dataItem[2] * scale, MIN_SYMBOL_SIZE)
            },
            label: {
              show: true,
              formatter: round(dataItem[2], 2) + "%",
              fontWeight: "bold",
              fontSize: dataItem[2] <= 30 ? 10 : dataItem[2] / 30 + 10,
              position: "inside",
              color: "#fff",
              textBorderColor: dataItem[4],
              textBorderWidth: 2
            },
            itemStyle: {
              shadowBlur: 10,
              shadowColor: "rgba(255,255,255,0.72)",
              shadowOffsetY: -10,
              shadowOffsetX: -10,
              color: {
                type: "radial",
                x: 0.5,
                y: 0.4,
                r: 1,
                colorStops: [
                  {offset: 0.4, color: dataItem[4]},
                  {offset: 1, color: "rgba(255,255,255,0.72)"}
                ],
                global: false // 缺省为 false
              }
            },
            z: 1000 - dataItem[2] + index
          }
        })
      }
      return option
    }
  }
}
</script>

<style scoped>

</style>
