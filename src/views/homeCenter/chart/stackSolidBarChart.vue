<template>
  <div ref="chart"></div>
</template>

<script>
import {
  defaultLegendsOption,
  getCommonAxisY,
  getCommonTooltip,
  registerCubeShape,
  renderRectShadow
} from "../../../components/charts/chart.js"
import {getNoThemeCommonAxisX} from "../js/chart.js"
import {forEach, get, isEmpty, map, max, merge, min, round} from "lodash"
import {isNumber} from "../../../utils/rules"
import {mapGetters} from "vuex"

export default {
  name: "stackSolidBarChart",
  data() {
    return {
      chart: undefined,
      total: [],
      base: [],
      selectedLegends: {},
      totalColor: "#CAD5D8"
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"])
  },
  props: {
    chartData: {}, // {xList: [], yList:[], total:[], legends: [], totalName: '', drawTotalLine: false, unit: ''}
    colors: Array, // [[left, top, right]],
    xAxisLabelStyle: {},
    totalLineLabelOffset: Array,
    totalLineLabelRotate: Number,
    grid: {},
    showLabel: Boolean,
    noShadow: Boolean,
    barWidth: {
      type: Number,
      default: 22
    },
    customOption: {}
  },
  watch: {
    chartData() {
      this.chart.clear()
      this.selectedLegends = {}
      this.handleChartData()
      this.drawChart()
    },
    getTheme() {
      this.chart.clear()
      this.handleChartData()
      this.drawChart()
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.chart.on("legendselectchanged", (params) => {
      this.selectedLegends = params.selected
      this.handleChartData()
      this.drawChart()
    })
    this.handleChartData()
    this.drawChart()
  },
  methods: {
    getYList() {
      const yList = [...get(this.chartData, "yList", [])]
      if (isEmpty(this.selectedLegends)) {
        return yList
      }
      const first = get(yList, "[0]", [])
      forEach(this.chartData.legends, (legend, index) => {
        if (!this.selectedLegends[legend]) {
          yList[index] = new Array(first.length).fill(null)
        }
      })
      return yList
    },
    handleChartData() {
      this.base = []
      this.total = []
      const yList = this.getYList()
      if (!yList.length) {
        return
      }
      const first = get(yList, "[0]", [])
      this.base.push(new Array(first.length).fill(null))
      if (yList.length === 1) {
        this.total = first
        return
      }
      for (let i = 0; i < yList.length; i++) {
        const result = []
        for (let j = 0; j < first.length; j++) {
          let point = get(yList, `[${i}][${j}]`)
          let value = get(this.base, `[${i}][${j}]`)
          if (isNumber(point)) {
            value = round(point + value, 2)
          }
          result.push(value)
        }
        if (i === (yList.length - 1)) {
          this.total = result
        } else {
          this.base.push(result)
        }
      }
    },
    getColor(index) {
      const colors = get(this.colors, index) || []
      if (!colors.length) {
        const randomColor = `rgb(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)})`
        colors.push(randomColor, randomColor, randomColor)
      }
      return colors
    },
    getSeriesItem(data, index) {
      const name = get(this.chartData, `legends[${index}]`)
      const [colorLeft, colorTop, colorRight] = this.getColor(index)
      return {
        type: "custom",
        name,
        itemStyle: {
          color: colorRight
        },
        renderItem: (params, api) => {
          const base = get(this.base, `[${index}][${params.dataIndex}]`)
          const [bottomX, bottomY] = api.coord([api.value(0), base])
          const [topX, topY] = api.coord([api.value(0), api.value(1) + base])
          const children = [{
            type: "CubeLeft",
            shape: {
              api,
              xValue: api.value(0),
              yValue: api.value(1),
              x: topX,
              y: topY,
              xAxisPoint: [bottomX, bottomY]
            },
            style: {
              fill: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {offset: 0, color: colorTop},
                {offset: 1, color: colorLeft}
              ])
            }
          },
          {
            type: "CubeRight",
            shape: {
              api,
              xValue: api.value(0),
              yValue: api.value(1),
              x: topX,
              y: topY,
              xAxisPoint: [bottomX, bottomY]
            },
            style: {
              fill: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {offset: 0, color: colorLeft},
                {offset: 1, color: colorRight}
              ])
            }
          }]
          api.value(1) && children.push({
            type: "CubeTop",
            shape: {
              api,
              xValue: api.value(0),
              yValue: api.value(1),
              x: topX,
              y: topY,
              xAxisPoint: [bottomX, bottomY]
            },
            style: {
              fill: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {offset: 0, color: colorTop},
                {offset: 1, color: colorTop}
              ])
            }
          }
          )
          return {type: "group", children}
        },
        data,
        z: index + 2
      }
    },
    getTotalLine() {
      return {
        name: this.chartData.totalName,
        smooth: true,
        type: "line",
        data: this.total,
        symbolSize: this.showLabel ? 0 : 8,
        label: {
          show: true,
          color: "#98A3A6",
          offset: this.totalLineLabelOffset || [8, 0],
          rotate: this.totalLineLabelOffset || 30
        },
        tooltip: {
          show: !this.showLabel
        },
        itemStyle: {
          normal: {
            color: this.showLabel ? "rgba(0,0,0,0)" : this.totalColor,
            lineStyle: {
              type: "dashed",
              width: 3
            }
          }
        },
        z: 9999
      }
    },
    getLegendItem(name, color) {
      return {
        name,
        textStyle: {color: "#C9CDD4"},
        itemStyle: {color, borderColor: color}
      }
    },
    drawChart() {
      const name = !this.chartData.hideAxisUnit ? this.chartData.unit : ""
      const yMax = isNumber(max(this.total)) ? undefined : 1
      const yMin = isNumber(min(this.total)) ? undefined : 0
      const yAxis = {...getCommonAxisY(name, [0, 8, 0, -25], "", "right", false, "#525F66"), min: yMin, max: yMax}
      yAxis.axisLabel.color = "#C2CCD8"
      yAxis.nameTextStyle.color = "#C2CCD8"
      const xAxis = getNoThemeCommonAxisX(this.chartData.xList, true)
      xAxis.axisLabel.margin = 12
      xAxis.axisLine.show = false
      xAxis.axisLine.lineStyle.color = "#C2CCD8"
      xAxis.axisPointer.type = "shadow"
      if (this.xAxisLabelStyle) {
        xAxis.axisLabel = {...xAxis.axisLabel, ...this.xAxisLabelStyle}
      }
      const series = map(this.chartData.yList, (data, i) => this.getSeriesItem(data, i))
      const legendData = map(this.chartData.legends, (name, i) => this.getLegendItem(name, get(this.colors, `[${i}][2]`)))
      if (!this.noShadow) {
        series.push(this.renderShadow())
      }
      if (this.chartData.drawTotalLine) {
        series.push(this.getTotalLine())
        legendData.push(this.getLegendItem(this.chartData.totalName, this.totalColor))
      } else if (this.total?.length) {
        series.push({
          type: "bar",
          barWidth: this.barWidth,
          itemStyle: {
            normal: {
              color: "transparent"
            }
          },
          tooltip: {
            show: false
          },
          label: {
            show: false
          },
          data: this.total,
          barGap: "0"
        })
      }
      if (this.showLabel) {
        series.push(this.getTotalLine())
      }
      const option = {
        xAxis,
        yAxis,
        grid: this.grid || {
          top: 65,
          bottom: 40,
          left: 50,
          right: 30
        },
        tooltip: getCommonTooltip(this.chartData.unit, "", "rgba(255, 255, 255, 0.7)", "rgba(255, 255, 255, 0.7)", "#303440", "#1E1F25"),
        legend: {
          ...defaultLegendsOption,
          icon: undefined,
          data: legendData
        },
        series
      }
      registerCubeShape(this.$echarts, this.barWidth, this.barWidth / 2)
      this.chart.setOption(merge(option, this.customOption))
    },
    renderShadow() {
      return {
        type: "custom",
        name,
        tooltip: {show: false},
        renderItem: (params, api) => renderRectShadow(params, api, this.barWidth, 0),
        z: -1,
        data: this.total
      }
    }
  }
}
</script>

<style lang="less" scoped>

</style>
