<template>
  <div ref="chart"></div>
</template>

<script>
import {forEach, get, isEmpty, map, merge, round} from "lodash"
import {mapGetters} from "vuex"
import {isNumber} from "../../utils/rules"
import {
  defaultLegendsOption,
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  registerCubeShape,
  renderRectShadow
} from "./chart"

export default {
  name: "stackSolidBarChart",
  data() {
    return {
      chart: undefined,
      total: [],
      base: [],
      selectedLegends: {},
      totalColor: "#CAD5D8",
      symbolWidth: 22
    }
  },
  computed: {
    ...mapGetters("login", ["getcollapse"]),
    ...mapGetters("theme", ["getTheme"])
  },
  props: {
    chartData: {}, // {xList: [], yList:[], total:[], legends: [], totalName: '', drawTotalLine: false, unit: ''}
    colors: Array, // [[left, top, right]],
    xAxisLabelStyle: {},
    totalLineLabelOffset: Array,
    totalLineLabelRotate: {
      type: Number,
      default: 30
    },
    grid: {},
    align: String,
    dataZooms: Boolean,
    showLabel: Boolean,
    showLine: {
      type: Boolean,
      default: true
    },
    getItemStyleType: {
      type: Boolean,
      default: false
    },
    barWidth: {
      type: Number,
      default: 24
    },
    showLabelHover: Boolean,
    customOption: {},
    symbolSize: {
      type: Number,
      default: 0
    }
  },
  watch: {
    chartData() {
      this.chart.clear()
      this.handleChartData()
      this.drawChart()
    },
    getTheme() {
      this.chart.clear()
      this.handleChartData()
      this.drawChart()
    },
    getcollapse() {
      setTimeout(() => {
        this.$echarts.init(this.$refs.chart).resize()
      }, 500)
      // this.$nextTick(()=>{
      //   this.$echarts.init(this.$refs.chart).resize()
      // })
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
      // if (yList.length === 1) {
      //   this.total = first
      //   return
      // }
      for (let i = 0; i < yList.length; i++) {
        const result = []
        for (let j = 0; j < first.length; j++) {
          let point = Number(get(yList, `[${i}][${j}]`))
          let value = Number(get(this.base, `[${i}][${j}]`)) ?? 0
          if (isNumber(point)) {
            value = round(Number(point) + Number(value), 2)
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
    getSeriesItem(data, index) {
      const name = get(this.chartData, `legends[${index}]`)
      const [colorLeft, colorTop, colorRight] = get(this.colors, index, [])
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
    getSeriesItemBar(data, index) {
      const name = get(this.chartData, `legends[${index}]`)
      const [colorTop, colorRight] = get(this.colors, index, [])
      return {
        type: "bar",
        name,
        stack: "stack",
        barWidth: this.barWidth,
        barGap: "20%",
        barCategoryGap: "20%",
        itemStyle: {
          color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {offset: 0, color: colorRight},
            {offset: 1, color: colorTop}
          ])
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
        symbol: "circle",
        symbolSize: this.symbolSize,
        label: {
          show: true,
          color: this.chartData?.drawTotalTextColor ? this.chartData?.drawTotalTextColor
            : document.documentElement.style.getPropertyValue("--fontColorSecondary"),
          offset: this.totalLineLabelOffset || [10, 0],
          rotate: this.totalLineLabelRotate
        },
        tooltip: {
          show: !this.showLabel
        },
        itemStyle: {
          normal: {
            color: this.chartData.drawTotalLineColor ? this.chartData.drawTotalLineColor :
              document.documentElement.style.getPropertyValue("--lineBorder"),
            lineStyle: {
              type: "dashed",
              width: this.showLine ? 3 : 0
            }
          }
        },
        z: 9999
      }
    },
    getLegendItem(name, color) {
      return {
        name,
        itemStyle: {color, borderColor: color}
      }
    },
    drawChart() {
      const yAxis = getCommonAxisY(this.chartData.unit,
        this.chartData.nameTextPadding ?? [0, 8, 15, -13], false, this.align)
      const xAxis = getCommonAxisX(this.chartData.xList, true)
      xAxis.axisLabel.margin = 12
      // xAxis.axisLine = this.chartData.axisLine
      xAxis.axisPointer.type = "shadow"
      if (this.xAxisLabelStyle) {
        // xAxis.axisLabel = {...xAxis.axisLabel, ...this.xAxisLabelStyle}
      }
      const series = map(this.chartData.yList, (data, i) => this.getItemStyleType ? this.getSeriesItemBar(data, i) : this.getSeriesItem(data, i))
      const legendData = map(this.chartData.legends, (name, i) =>
        this.getLegendItem(name, get(this.colors, `[${i}][2]`)))
      // series.push(this.renderShadow())
      if (this.chartData.drawTotalLine) {
        series.push(this.getTotalLine())
        legendData.push(this.getLegendItem(this.chartData.totalName, this.totalColor))
      }
      if (this.showLabel) {
        series.push(this.getTotalLine())
      }
      const option = {
        xAxis,
        yAxis,
        backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
        dataZoom: this.dataZooms ? getDataZoom() : "",
        grid: this.grid || {
          top: 50,
          bottom: 10,
          left: 38,
          right: 10,
          containLabel: true
        },
        tooltip: this.chartData.tooltip?.trigger == "axis" ? this.chartData.tooltip :
          getCommonTooltip(this.chartData.unit),
        legend: {
          ...defaultLegendsOption(),
          ...this.chartData.legend,
          textStyle: {
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
          },
          icon: undefined,
          data: legendData
        },
        series
      }
      registerCubeShape(this.$echarts)
      this.chart.setOption(merge(option, this.customOption))
    },
    renderShadow() {
      return {
        type: "custom",
        name,
        tooltip: {show: false},
        renderItem: (params, api) => renderRectShadow(params, api, this.symbolWidth, 0),
        z: -1,
        data: this.total
      }
    }
  }
}
</script>

<style lang="less" scoped>
</style>
