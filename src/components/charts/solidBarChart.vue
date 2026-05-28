<template>
  <div ref="chart"/>
</template>

<script>
import bus from "components/common/bus"
import {flatten, get, invoke, isEmpty, isEqual, map, merge, values} from "lodash"
import {mapGetters} from "vuex"
import {
  defaultLegendsOption,
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getCubeBar,
  registerCubeShape,
  getDataZoom
} from "./chart"
import {getColorVar} from "@/theme/handler/theme"

export default {
  name: "solidBarChart",
  props: {
    chartData: {}, // {xList: [], yList:[], total:[], legends: [], unit: ''}
    // 颜色渐变：顶部单色，左侧面: 从上到下 leftStart->mid， 右侧面：mid -> rightEnd
    colors: Array, // [[leftStart, leftEnd, rightStart, rightEnd, top]],
    drawShadow: {
      type: Boolean,
      default: true
    },
    showLabel: Boolean,
    xAxis: [Object, Array],
    yAxis: [Object, Array],
    dataZoom: {
      default: false
    },
    showLegend: Boolean,
    legendPos: String,
    grid: {
      type: Object,
      default: () => ({
        top: 50,
        bottom: 30,
        left: 20,
        right: 10,
        containLabel: true
      })
    },
    doubleYaxis: {
      type: Boolean,
      default: false
    },
    tooltip: {},
    barWidth: {
      type: Number,
      default: 22
    },
    barHight: {
      type: Number,
      default: 10
    },
    barLabelColor: {
      type: String,
      default: "#98A3A6"
    },
    customOption: {},
    barGap: Number,
    newLegend: {},
    isCenter: {
      type: Boolean,
      default: false
    },
    dataZoomColor: {},
    forceBarWidth: String
  },
  data() {
    return {
      chart: {},
      selectedLegend: {}
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.drawChart()
    this.listenSizeChange()
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getcollapse"]),
    allSelected() {
      return isEmpty(this.selectedLegend)
    },
    barLabelRotate() {
      return get(this.chartData, "yList", []).length > 1 ? 30 : 0
    }
  },
  watch: {
    forceBarWidth() {
      this.$echarts.init(this.$refs.chart).resize()
    },
    getcollapse() {
      setTimeout(() => {
        this.$echarts.init(this.$refs.chart).resize()
      }, 500)
    },
    chartData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
    },
    getTheme() {
      this.$nextTick(this.drawChart)
    }
  },
  methods: {
    listenSizeChange() {
      bus.$on("cardSizeChange", () => invoke(this.chart, "resize"))
    },
    drawChart() {
      const legends = get(this.chartData, "legends", [])
      const yList = get(this.chartData, "yList", [])
      const option = {
        xAxis: this.getAxisX(),
        yAxis: this.getAxisY(),
        dataZoom: this.dataZoom ? getDataZoom(100, 0, this.dataZoomColor) : {show: false},
        grid: {
          ...this.grid
        },
        tooltip: this.tooltip || getCommonTooltip(this.chartData.unit),
        legend: this.showLegend ?
          {
            ...defaultLegendsOption(),
            ...this.chartData.legend,
            icon: "none",
            left: this.legendPos === "left" ? 30 : "right",
            selected: this.selectedLegend,
            data: map(legends, (name, i) => {
              const color = get(this.colors, `[${i}][2]`)
              if(name == "收益"){
                return {name, icon: "circle", itemStyle: {color: color, borderColor: color}}
              }
              return {name, icon: "roundRect", itemStyle: {color: color, borderColor: color}}
            }),
            ...this.newLegend
          } : {show: false},
        series: this.getSeries(yList)
      }
      this.chart.on("legendselectchanged", params=>{
        this.$emit("legendChanged", params.selected)
      })
      this.chart.clear()
      registerCubeShape(this.$echarts, this.barWidth, this.barHight)
      this.chart.setOption(merge(option, this.customOption), true)
    },
    getAxisY() {
      if(this.doubleYaxis){
        const yAxis = this.yAxis
        if(yAxis && yAxis.splitLine && yAxis.axisLabel && yAxis.nameTextStyle){
          yAxis.splitLine.lineStyle.color = this.isCenter ? getColorVar("--centerPageChartSplitLine") : getColorVar("--border")
          yAxis.axisLabel.color = this.isCenter ? "rgba(216,240,255,0.6)" : getColorVar("--fontColorSecondary")
          yAxis.nameTextStyle.color = this.isCenter ? "rgba(216,240,255,0.6)" : getColorVar("--fontColorSecondary")
        }
        return yAxis || getCommonAxisY(this.chartData.unit, [0, 8, 0, -25], true)
      }else{
        const yAxis = this.yAxis
        let max, min
        if (values(this.selectedLegend).length && !values(this.selectedLegend).find(selected => selected)) {
          [min, max] = this.chart?.getModel?.()?.getComponent("yAxis", 0)?.axis?.scale?._extent || [0, 1]
        }
        if(yAxis && yAxis.splitLine && yAxis.axisLabel && yAxis.nameTextStyle){
          yAxis.splitLine.lineStyle.color = this.isCenter ? getColorVar("--centerPageChartSplitLine") : getColorVar("--border")
          yAxis.axisLabel.color = this.isCenter ? "rgba(216,240,255,0.6)" : getColorVar("--fontColorSecondary")
          yAxis.nameTextStyle.color = this.isCenter ? "rgba(216,240,255,0.6)" : getColorVar("--fontColorSecondary")
        }
        if(this.yAxis.isSchool){
          yAxis.splitLine.lineStyle.color = "rgba(127, 131, 139, 0.3)"
        }
        return {
          ...(yAxis || getCommonAxisY(this.chartData.unit, [0, 8, 0, -25], true)),
          max,
          min
        }
      }
      
    },
    getAxisX() {
      if (this.xAxis) {
        const fromxAxis = this.xAxis
        fromxAxis.axisLabel.color = this.isCenter ? "rgba(216,240,255,0.8)" : getColorVar("--fontColorSecondary")
        return fromxAxis
      }
      const xAxis = getCommonAxisX(this.chartData.xList, false)
      xAxis.axisLabel.margin = 12
      xAxis.axisLine.show = false
      xAxis.axisPointer.type = "shadow"
      if (this.xAxisLabelStyle) {
        xAxis.axisLabel = {...xAxis.axisLabel, ...this.xAxisLabelStyle}
      }
      return xAxis
    },
    getSeries(yList) {
      const selectedLegends = Object.keys(this.selectedLegend).filter(legend => this.selectedLegend[legend])
      const midIndex = this.allSelected ? (yList.length - 1) / 2 : (selectedLegends.length - 1) / 2
      const legends = get(this.chartData, "legends", [])
      const axisY = this.getAxisY()
      const hasManyAxisY = Array.isArray(axisY) && axisY.length
      return flatten(map(yList, (list, i) => {
        const name = legends[i]
        const colors = get(this.colors, `[${i}]`, [])
        const index = this.allSelected ? i : selectedLegends.findIndex(legend => legend === name)
        const yAxisIndex = hasManyAxisY ? Math.min((axisY.length - 1), i) : 0
        return this.getSolidBar(name, list, colors, index, midIndex, yAxisIndex)
      }))
    },
    getSolidBar(name, data, colors, index, midIndex, yAxisIndex) {
      return [
        {
          name, // bar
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
            show: this.showLabel,
            color: this.barLabelColor,
            distance: 7,
            position: "top",
            rotate: this.barLabelRotate,
            align: this.barLabelRotate ? "left" : "center",
            offset: this.barLabelRotate ? [-this.barWidth / 2 + 6, 0] : [0, 0]
          },
          data,
          barGap: (this.barGap || 0) / this.barWidth * 100 + "%",
          yAxisIndex
        },
        {
          ...getCubeBar(name, data, colors, index, midIndex, this.barWidth, this.drawShadow, this.barGap || 0),
          yAxisIndex
        }
      ]
    }
  }
}
</script>

<style lang="less" scoped>

</style>
