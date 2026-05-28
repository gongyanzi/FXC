<template>
  <div ref="chart" class="bar-chart"/>
</template>

<script>
import {getCommonAxisX, getCommonAxisY} from "components/charts/chart"
import {map} from "lodash"
import {getCenterTooltip} from "../js/chart"
import {toThousands} from "utils/numberUtils"

const ODD_COLORS = ["rgba(0, 255, 231, 1)", "rgba(0, 255, 231, 0.2)"]
const EVEN_COLORS = ["rgba(0, 144, 255, 1)", "rgba(0, 171, 255, 0.2)"]

export default {
  name: "rankBarChart",
  props: {
    unit: String,
    name: String,
    data: {} // {xList: [], yList: []}
  },
  data() {
    return {
      chart: null
    }
  },
  mounted() {
    this.drawChart()
  },
  computed: {
    colors() {
      return map(this.data.data, (value, i) => (i + 1) % 2 === 0 ? EVEN_COLORS : ODD_COLORS)
    }
  },
  watch: {
    data() {
      this.drawChart()
    }
  },
  methods: {
    drawChart() {
      this.chart = this.$echarts.init(this.$refs.chart)
      this.chart.setOption(this.getOption())
    },
    getOption() {
      const tooltip = getCenterTooltip(this.unit)
      tooltip.axisPointer.type = "shadow"

      const labelColor = document.documentElement.style.getPropertyValue("--centerPageChartLabel")

      const yAxis = getCommonAxisX(this.data.projects, false, false)
      yAxis.axisLabel.overflow = "truncate"
      yAxis.axisLabel.ellipsis = "..."
      yAxis.axisLabel.color = labelColor
      yAxis.axisLine.show = false
      yAxis.inverse = true

      const xAxis = getCommonAxisY("", [0, 0, 0, 0], true)
      xAxis.axisLabel.color = labelColor
      xAxis.axisLabel.margin = 12
      xAxis.axisLabel.hideOverlap = true
      xAxis.axisLine.show = false
      xAxis.splitNumber = undefined
      xAxis.nameTextStyle.color = labelColor
      xAxis.splitLine.lineStyle = {
        color: document.documentElement.style.getPropertyValue("--centerPageChartSplitLine"),
        type: "dashed"
      }
      const max = Math.ceil(Math.max(...(this.data?.data || [])) * 1.38)
      return {
        tooltip,
        grid: {
          top: 15,
          bottom: 5,
          left: 0,
          right: 30,
          containLabel: true
        },
        xAxis,
        yAxis,
        legend: {
          show: false
        },
        series: [
          {
            name: this.name,
            type: "bar",
            data: map(this.data.data, (value, i) => {
              const colors = this.colors[i]
              return {
                value,
                tooltipValue: value !== null && value !== undefined ? toThousands(value) : value,
                itemStyle: {
                  color: {
                    type: "linear",
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 0,
                    colorStops: [{
                      offset: 0, color: colors[1] // 0% 处的颜色
                    }, {
                      offset: 1, color: colors[0] // 100% 处的颜色
                    }]
                  }
                }
              }
            }),
            roundCap: true,
            barWidth: 10,
            itemStyle: {
              normal: {
                barBorderRadius: 5
              }
            },
            label: {
              show: true,
              color: "#fff",
              distance: 3,
              offset: [0, 1],
              position: "right",
              verticalAlign: "middle",
              formatter: (params) => {
                return toThousands(params?.value)
              }
            }
          },
          {
            name: this.name,
            type: "bar",
            tooltip: {show: false},
            data: new Array(this.data?.data?.length).fill(max),
            showBackground: true,
            backgroundStyle: {
              color: "rgba(9, 52, 51, 0.8)"
            },
            barWidth: 18,
            barGap: "-135%",
            itemStyle: {
              normal: {
                barBorderRadius: 5,
                color: "transparent"
              }
            }
          }
        ]
      }

    }
  }
}
</script>

<style lang="less" scoped>
.bar-chart {
  width: 100%;
  height: 100%;
}
</style>
