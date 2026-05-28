<template>
  <div ref="chart" class="energy-compare"/>
</template>

<script>
import {get, invoke, isEqual, map, merge} from "lodash"
import {defaultLegendsOption, getCubeBar, getGradientLineSeries, registerCubeShape} from "./chart"
import {mapGetters} from "vuex"
import bus from "components/common/bus"
import {ENERGY_NAME} from "utils/constants"
import {toThousands} from "utils/numberUtils"
import {getTextWidth} from "utils/text"

export default {
  name: "energyCompare",
  props: {
    barColors: Array, // [leftStart, leftEnd, rightStart, rightEnd, top]
    lineColors: Array, // [[0%, 100%]]
    chartData: {}, // {xList: [], yMap: {ele: [], yy: [], mm: []}}
    xAxis: {},
    yAxis: {},
    tooltip: {},
    energyType: String,
    newLegend: {},
    barWidth: {
      type: Number,
      default: 16
    },
    barHight: {
      type: Number,
      default: 7
    },
    customOption: {}
  },
  data() {
    return {
      chart: undefined,
      // barWidth: 16,
      selectedLegends: {}
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.chart.on("click", params => {
      this.$emit("clickChart", params.seriesIndex, params.dataIndex)
    })
    this.chart.on("legendselectchanged", (params) => {
      this.selectedLegends = params.selected
      this.drawChart()
    })
    this.initSelectedLegends()
    this.listenSizeChange()
    this.drawChart()
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    unit() {
      return this.chartData?.unit || ""
    },
    energySeriesName() {
      return `用${ENERGY_NAME[this.energyType]}量`
    },
    legends() {
      const eleColor = get(this.barColors, "[2]")
      return [
        {name: this.energySeriesName, itemStyle: {color: eleColor, borderColor: eleColor}},
        {name: "环比", itemStyle: {color: "rgba(0,0,0,0)", borderColor: "rgba(0,0,0,0)"}},
        {name: "同比", itemStyle: {color: "rgba(0,0,0,0)", borderColor: "rgba(0,0,0,0)"}}
      ]
    }
  },
  methods: {
    listenSizeChange() {
      bus.$on("cardSizeChange", () => invoke(this.chart, "resize"))
    },
    drawChart() {
      let leftAxis = {...this.yAxis[0], name: this.selectedLegends[this.energySeriesName] ? this.unit : ""}
      leftAxis.axisLabel.formatter = value =>
        value == 0 ? `{unit|${this.unit}}{value|${value}}` : toThousands(value)
      const yAxis = [
        leftAxis,
        {...this.yAxis[1], name: (this.selectedLegends["同比"] || this.selectedLegends["环比"]) ? "%" : ""}
      ]
      const option = {
        xAxis: this.xAxis,
        yAxis,
        tooltip: this.tooltip,
        legend: {
          ...defaultLegendsOption(),
          itemGap: 10,
          itemWidth: 12,
          itemHeight: 12,
          left: this.newLegend?.left ?? "10",
          top: "0",
          icon: undefined,
          data: this.legends,
          selected: this.selectedLegends,
          textStyle: {
            color: "#829099"
          },
          ...this.newLegend
        },
        grid: {
          top: "30",
          left: Math.ceil(getTextWidth(this.unit, "8px sans-serif")),
          right: Math.ceil(getTextWidth("%", "8px sans-serif")),
          bottom: 20,
          containLabel: true
        },
        series: this.getSeries()
      }
      this.chart.on("legendselectchanged", params=>{
        this.$emit("legendChanged", params.selected)
      })
      this.chart.clear()
      registerCubeShape(this.$echarts, this.barWidth, this.barHight)
      let mergedOption = merge(option, this.customOption)
      this.chart.setOption(mergedOption)
      const [min, max] = this.chart.getModel().getComponent("yAxis")?.axis?.scale?._extent || [0, 1]
      mergedOption.yAxis[0].min = min
      mergedOption.yAxis[0].max = max
      this.chart.setOption(mergedOption)
    },
    getSeries() {
      const barData = this.handleSeriesData(get(this.chartData, "yMap.ele"), this.unit)
      const yy = this.handleSeriesData(get(this.chartData, "yMap.yy"), "%")
      const mm = this.handleSeriesData(get(this.chartData, "yMap.mm"), "%")
      return [
        getCubeBar(this.energySeriesName, this.selectedLegends[this.energySeriesName] ? barData : [], this.barColors, 0, 0, this.barWidth, false),
        this.getLine("同比", this.selectedLegends["同比"] ? yy : [], this.lineColors[0][0], this.lineColors[0][1], this.lineColors[0][0]),
        this.getLine("环比", this.selectedLegends["环比"] ? mm : [], this.lineColors[1][0], this.lineColors[1][1], this.lineColors[1][0])
      ]
    },
    getLine(name, data, colorStart, mainColor, colorStop) {
      const handledData = data.map((item, i) => ({
        ...item,
        symbol: (i === 0 || i === data.length - 1) ? "none" : "circle"
      }))
      const line = getGradientLineSeries(name, handledData, colorStart, mainColor, colorStop)
      line.itemStyle.normal.areaStyle = undefined
      line.yAxisIndex = 1
      line.smooth = true
      line.showSymbol = false
      line.symbol = "circle"
      line.symbolSize = 6
      line.itemStyle.normal = {
        ...line.itemStyle.normal,
        borderWidth: 2,
        borderColor: "#fff",
        borderType: "solid"
      }
      return line
    },
    handleSeriesData(data, unit) {
      return map(data, value => {
        let formattedValue = this.$formatUiValue(value)
        formattedValue += formattedValue === "--" ? "" : unit
        return ({value, tooltipValue: formattedValue})
      })
    },
    initSelectedLegends() {
      this.selectedLegends = {[this.energySeriesName]: true, "同比": true, "环比": true}
    }
  },
  watch: {
    chartData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.initSelectedLegends()
        this.drawChart()
      }
    },
    getTheme() {
      this.drawChart()
    }
  }
}
</script>

<style lang="less" scoped>
.energy-compare {
  width: 100%;
  height: 100%;
}
</style>
