<template>
  <div class="chart" ref="chart" />
</template>

<script>
import {isEqual, round} from "lodash"
import {mapGetters} from "vuex"
import {isNumber} from "../../../../utils/rules"

export default {
  name: "healthyStatus",
  components: {
  },
  props: {
    healthyStatus: {
      type: Object,
      default: () => {
        return {
          "contactWear": null,
          "electricalLife": null,
          "healthIndicators": "58.4",
          "mechanicalLife": null,
          "sn": "1-100NDM5SK00001"
        }
      }
    },
    showBorder: {
      default() {
        return true
      }
    },
    title: {
      default() {
        return "健康状态"
      }
    }
  },
  data() {
    return {
      colors: ["0, 216, 195", "243, 222, 74", "225, 159, 83", "255, 62, 62", "205, 15, 15"],
      colorsItems: ["41, 204, 190", "29, 187, 238", "225, 116, 67"],
      liquidFillColors: [
        {color: "rgba(141, 219, 119, 1)", bgColor: "rgba(141, 219, 119, 0.2)"},
        {color: "rgba(243, 222, 74, 1)", bgColor: "rgba(243, 222, 74, 0.2)"},
        {color: "rgba(225, 159, 83, 1)", bgColor: "rgba(225, 159, 83, 0.2)"},
        {color: "rgba(255, 62, 62, 1)", bgColor: "rgba(255, 62, 62, 0.2)"},
        {color: "rgba(205, 15, 15, 1)", bgColor: "rgba(205, 15, 15, 0.2)"}
      ],
      scale: 0.5,
      chart: undefined,
      xMax: 300,
      yMax: 240
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    healthyState() {
      let text = ""
      const value = this.healthyStatus.healthIndicators
      if (value >= 0) {
        if (value < 5) {
          text = "较差"
        } else if (value >= 5 && value < 20) {
          text = "一般"
        } else if (value >= 20 && value < 40) {
          text = "良好"
        } else if (value >= 40) {
          text = "优秀"
        }
      }
      return text
    },
    showChart() {
      return isNumber(this.healthyStatus.healthIndicators)
    },
    liquidColor() {
      const index = this.getColorIndex(this.healthyStatus.healthIndicators)
      return {color: `rgba(${this.colors[index]}, 1)`, bgColor: `rgba(${this.colors[index]}, 0.2)`}
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.drawChart()
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    healthyStatus(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
    }
  },
  methods: {
    hasTimes(item) {
      return item.label !== "触头磨损" && isNumber(item.times)
    },
    getColorIndex(status) {
      if (status > 40) {
        return 0
      } else if (status > 20) {
        return 1
      } else if (status > 5) {
        return 2
      }
      return 3
    },
    drawChart() {
      this.$nextTick(() => {
        this.chart = this.$echarts.init(this.$refs.chart)
        this.chart.setOption(this.getOptions(), {notMerge: true})
      })
    },
    getOptions() {
      return {
        grid: {
          left: 0,
          top: 0,
          right: 0,
          bottom: 0
        },
        tooltip: {
          trigger: "item",
          appendToBody: false,
          confine: true,
          formatter: function (params) {
            const color = params.data[3]
            let tooltip = "<div style='text-align:left; position: relative;>"
            const data = params.data.length > 1 ? params.data[2] : round(params.data * 100, 4)
            tooltip += `<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; 
            border-radius: 5px;background-color:${color};'></span>${params.seriesName}：${data}%<br>`
            tooltip += "</div>"
            return tooltip
          }
        },
        xAxis: {show: false},
        yAxis: {show: false},
        series: this.getSeries()
      }
    },
    getLiquidItem() {
      const indicator = parseFloat(this.healthyStatus.healthIndicators)
      const {color, bgColor} = this.liquidColor
      const data = [round(indicator / 100, 4), round(indicator / 100, 4)]
      // let text = this.healthyState
      return {
        name: "总健康度",
        type: "liquidFill",
        data,
        backgroundStyle: {borderWidth: 0, color: "transparent"},
        outline: {
          show: true,
          borderDistance: 1,
          itemStyle: {
            borderWidth: 3,
            borderColor: document.documentElement.style.getPropertyValue("--border"),
            shadowBlur: 0
          }
        },
        center: ["52%", "50%"],
        radius: "50%",
        color: [color, bgColor],
        itemStyle: {shadowBlur: 0},
        label: {
          fontSize: 16,
          color,
          normal: {
            show: true,
            position: ["50%", "50%"],
            formatter: function (param) {
              return round(param.value * 100, 4) + "%"
            },
            color: document.documentElement.style.getPropertyValue("--fontColorTitle"), //默认背景下的文字颜色
            insideColor: bgColor, //水波背景下的文字颜色
            fontSize: 12
          }
        }
      }
    },
    getSeries() {
      return [
        this.getLiquidItem()
      ]
    }
  }
}
</script>

<style scoped lang="less">
.chart {
  width: 100%;
  height: 100%;
}
</style>
