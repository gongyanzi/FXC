<template>
  <div class="chartContent">
    <div class="mvCabintleChart" id="mvCabintleChartScreen"></div>
  </div>
</template>
<script>
export default {
  props: {
    utilizationRate: {
      type: [String, Number],
      default: 0
    }
  },
  data() {
    return {
      chart: null,
      currentColor: "#00D8C3",
      colorInterval: [100],
      colorStrList: ["#00D8C3"],
      colorList: []
    }
  },
  watch: {
    utilizationRate() {
      this.loadData()
    }
  },
  mounted(){
    this.chart = this.$echarts.init(document.getElementById("mvCabintleChartScreen"))
    this.loadData()
  },
  methods: {
    drawChart() {
      this.chart?.clear()
      this.chart?.setOption(this.getOption())
    },
    loadData() {
      this.drawChart()
    },
    getOption() {
      this.chart = this.$echarts.getInstanceByDom(document.getElementById("mvCabintleChartScreen"))
      if (this.chart == null) {
        this.chart = this.$echarts.init(document.getElementById("mvCabintleChartScreen"))
      } else {
        this.chart.clear()
      }
      let option = {
        series: [{
          name: "内部进度条",
          type: "gauge",
          radius: "85%",
          splitNumber: 10,
          center: ["40%", "50%"],
          startAngle: 180,
          endAngle: 360,
          axisLine: {
            lineStyle: {
              color: [
                [this.utilizationRate / 100, "#00D8C3"],
                [1, "rgba(0, 216, 195, 0.1)"]
              ],
              width: 8
            }
          },
          axisLabel: {
            show: false
          },
          axisTick: {
            show: false

          },
          splitLine: {
            show: false
          },
          itemStyle: {
            show: false
          },
          detail: {
            formatter: function(value) {
              if (value !== 0) {
                let num = Math.round(value ) 
                return parseInt(num).toFixed(0) + "%"
              } else {
                return 0
              }
            },
            offsetCenter: [0, -20],
            textStyle: {
              padding: [0, 0, 0, 0],
              fontSize: 18,
              fontWeight: "700",
              color: "#fff"
            }
          },
          title: { //标题
            show: true,
            offsetCenter: [0, 8], // x, y，单位px
            textStyle: {
              color: "#8C95A1",
              fontSize: 12, //表盘上的标题文字大小
              fontWeight: 400,
              fontFamily: "PingFangSC"
            }
          },
          data: [{
            name: "负荷率",
            value: this.utilizationRate ?? 0
          }],
          pointer: {
            show: false
          }
        },
        {
          name: "外部刻度",
          type: "gauge",
          center: ["40%", "50%"],
          radius: "120%",
          min: 0, //最小刻度
          max: 100, //最大刻度
          splitNumber: 5, //刻度数量
          startAngle: 180,
          endAngle: 360,
          axisLine: {
            show: true,
            lineStyle: {
              width: 1,
              color: [
                [1, "rgba(0,0,0,0)"]
              ]
            }
          }, //仪表盘轴线
          axisLabel: {
            show: true,
            color: "#829199",
            distance: 25
          }, //刻度标签。
          axisTick: {
            show: false,
            splitNumber: 7,
            lineStyle: {
              color: "#00D8C3", //用颜色渐变函数不起作用
              width: 1
            },
            length: -8
          }, //刻度样式
          splitLine: {
            show: false,
            length: -20,
            lineStyle: {
              color: "#00D8C3" //用颜色渐变函数不起作用
            }
          }, //分隔线样式
          detail: {
            show: false
          },
          pointer: {
            show: false
          }
        }
        ]
      }
      return option
    }
  }
}
</script>
<style scoped lang="less">
.chartContent {
  width: 220px !important;
  height: 180px !important;
  // overflow: hidden;
  position: relative;
  border-width: 0 !important;
  background: none !important;
  .mvCabintleChart {
    width: 220px;
    height: 160px;
    position: absolute;
    top: 40px;
  }
}
</style>
