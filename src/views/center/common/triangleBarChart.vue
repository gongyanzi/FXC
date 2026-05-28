<template>
  <div ref="chart" class="triangle-bar-chart"/>
</template>

<script>
import {mapGetters} from "vuex"
import {isEqual, keys, map} from "lodash"
import {getCenterAxisX, getCenterAxisY, getCenterTooltip} from "../js/chart"

export default {
  name: "triangleBarChart",
  data() {
    return {
      chart: undefined
    }
  },
  props: {
    chartData: {}, // {xList: [], yMap: {'光伏': []}}
    colors: Array, // [series1Colors, series2Colors],
    unit: String
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.drawChart()
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    barCategoryGap() {
      return this.chartData.xList && this.chartData.xList.length > 5
        ? (this.chartData.xList.length > 9 ? "-120%" : "-20%")
        : "10%"
    }
  },
  methods: {
    drawChart() {
      const series = this.getSeries()
      const options = {
        legend: {
          itemGap: 50,
          show: series && series.length > 1,
          top: 0,
          icon: "roundRect",
          itemWidth: 10,
          itemHeight: 5,
          textStyle: {
            color: "#fff", //图例字体颜色
            width: 100
          },
          backgroundColor: "transparent"
        },
        grid: {
          top: 40,
          left: 3,
          right: 10,
          bottom: 5,
          containLabel: true
        },
        tooltip: getCenterTooltip(this.unit),
        xAxis: getCenterAxisX(this.chartData.xList, false),
        yAxis: getCenterAxisY(this.unit),
        series
      }
      this.chart.setOption(options, true)
    },
    getSeries() {
      return keys(this.chartData.yMap).map((name, i) => {
        const colors = this.colors[i]
        const isArrColors = colors && colors.length
        return {
          name,
          data: map(this.chartData.yMap[name], (value, i) => {
            const color = isArrColors ? colors[i % colors.length] : colors
            return {value, itemStyle: {color}}
          }),
          type: "pictorialBar",
          symbol: "path://M0,10 L10,10 C5.5,10 5.5,5 5,0 C4.5,5 4.5,10 0,10 z",
          barCategoryGap: this.barCategoryGap,
          itemStyle: {
            opacity: 0.5
          },
          label: {
            show: this.chartData.xList && this.chartData.xList.length < 8,
            position: "top",
            color: "#fff"
          },
          emphasis: {
            itemStyle: {
              opacity: 1
            }
          }
        }
      })
    }
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    chartData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
      if (this.chart) {
        this.chart.resize()
      }
    }
  }
}
</script>

<style lang="less" scoped>
.triangle-bar-chart {
  width: 100%;
  height: 100%;
}
</style>
