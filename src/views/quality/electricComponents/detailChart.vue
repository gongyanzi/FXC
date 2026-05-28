<template>
  <div v-if="chartData.xcoordinate && chartData.xcoordinate.length" id="envChart" ref="harmonicChart"
    class="chart">
  </div>
  <div v-else class="chart nodata">暂无数据</div>
</template>

<script>
import {flatten, get, isNumber, map, uniq} from "lodash"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getLineSeries,
  getToolTipMarkPoint
} from "components/charts/chart"

export default {
  name: "detailCard",
  props: {
    data: Object
  },
  data() {
    return {
      chart: undefined,
      limitLineColor: "#FF4343",
      colors: [
        ["rgba(56, 125, 255,0)", "rgba(56, 125, 255, 1)"],
        ["rgba(94, 214, 200,0)", "rgba(94, 214, 200, 1)"],
        ["rgba(245, 166, 35,0)", "rgba(245, 166, 35, 1)"],
        ["rgba(255, 102, 18,0)", "rgba(255, 102, 18, 1)"],
        ["rgba(103, 219, 255,0)", "rgba(103, 219, 255, 1)"],
        ["rgba(184, 35, 245,0)", "rgba(184, 35, 245, 1)"]
      ],
      warningLinesData: [],
      chartData: {}
    }
  },
  mounted() {
    this.$emit("getChartRef", this.$refs.harmonicChart)
    if(this.chartData.xcoordinate && this.chartData.xcoordinate.length){
      this.chart = this.$echarts.init(document.getElementById("envChart"))
      this.$nextTick(() => {
        // this.loadChartData()
      })
    }
  },
  methods: {
    loadChartData() {
      let yList = []
      for(let i in this.data.ylist){
        yList.push({
          curveName: i,
          coordinate: this.data.ylist[i]
        })
      }
      let obj = {
        xcoordinate: this.data.xlist,
        ycoordinate: yList
      }
      this.chartData = obj
      this.drawChart()
    },
    drawChart() {
      const warningLines = this.formatWarningLines()
      const option = {
        xAxis: getCommonAxisX(this.chartData.xcoordinate || []),
        yAxis: getCommonAxisY(this.data.unit, [0, 0, 0, -25], true),
        grid: {
          top: 50,
          bottom: 20,
          left: 0,
          right: 0,
          containLabel: true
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
        tooltip: getCommonTooltip(this.data.unit),
        series: this.getSeries(warningLines)
      }
      option.tooltip.appendToBody = false
      this.$nextTick(() => {
        this.chart.clear()
        this.chart = this.$echarts.init(document.getElementById("envChart"))
        this.chart.setOption(option, true)
      })
    },
    formatWarningLines() {
      const arr = []
      isNumber(this.chartData.thresholdMin) && arr.push([this.chartData.thresholdMin])
      isNumber(this.chartData.thresholdMax) && arr.push([this.chartData.thresholdMax])
      this.warningLinesData = arr
      return arr
    },
    getSeries(warningLines) {
      if (!this.chartData.ycoordinate) {
        return []
      }
      const overThree = this.chartData.ycoordinate.length > 3 ? true : false
      return flatten(map(this.chartData.ycoordinate, (item, index) => {
        const data = this.chartData.ycoordinate[index].coordinate
        return this.getSeriesDataLine(item.curveName, data, this.colors[index], warningLines[index], index, overThree)
      }))
    },
    getWarningLines(name, lines, color) {
      const xListLength = get(this.chartData, "xcoordinate.length")
      const lineLength = this.warningLinesData.length == 2
      const minText = "告警下限：" + this.chartData.thresholdMin
      const maxText = "告警上限：" + this.chartData.thresholdMax
      return map(uniq(lines), data => {
        return isNumber(data) ? {
          ...getLineSeries(name, new Array(xListLength).fill(data), "transparent", "none"),
          tooltip: {show: false},
          markLine: {
            label: {
              color,
              position: "insideEndTop",
              formatter: (lineLength && data === this.chartData.thresholdMin) ||
                data === this.chartData.thresholdMin ? minText : maxText
            },
            symbol: "none",
            lineStyle: {color, type: "dotted"},
            data: [{name: "预警线", yAxis: data}]
          }
        } : {}
      })
    },
    getSeriesDataLine(name, data, color, warningList = [], index, showMarkPoint) {
      const seriesDataLine = {
        ...getLineSeries(name, data, color[1], "emptyCircle"),
        smooth: true,
        showSymbol: false,
        z: index,
        markPoint: !showMarkPoint ? getToolTipMarkPoint(color[1]) : null
      }
      const warningLines = this.getWarningLines(name, warningList, this.limitLineColor)
      return [
        seriesDataLine,
        ...warningLines
      ]
    }
  }
}
</script>

<style lang="less" scoped>
.chart {
  width: 100%;
  height: 100%;
}

.nodata{
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
