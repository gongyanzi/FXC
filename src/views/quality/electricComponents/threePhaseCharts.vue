<template>
  <div id="threeChart" class="chart"></div>
</template>

<script>
import * as echarts from "echarts"
import {mapGetters} from "vuex"

export default {
  name: "threePhaseCharts",
  props: {
    lcUcNum: Number,
    laUaNum: Number,
    lbUbNum: Number
  },
  data() {
    return {
      myChart: ""
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"])
  },
  mounted() {
    this.$nextTick(() => {
      this.getChart()
    })
  },
  watch: {
    getTheme(){
      this.myChart.clear()
      this.getChart()
    }
  },
  methods: {
    getLabelPosition(num){
      let labelPosition = ""
      if(num == 0){
        labelPosition = "right"
      }else if(num < 70){
        labelPosition = [10, 10]
      }else if(num < 90){
        labelPosition = [0, 15]
      }else if(num < 130){
        labelPosition = [-5, 18]
      }else if(num < 150){
        labelPosition = [-15, 15]
      }else if(num < 170){
        labelPosition = [-20, 10]
      }else if(num < 220){
        labelPosition = [10, 10]
      }else if(num < 260){
        labelPosition = [0, 20]
      }else if(num < 300){
        labelPosition = [-5, 18]
      }else if(num < 340){
        labelPosition = [-15, 15]
      }else{
        labelPosition = [-20, 10]
      }
      return labelPosition
    },
    getLabelPosition4(num){
      let laUaLabelPosition4 = ""
      if(num == 0){
        laUaLabelPosition4 = "top"
      }else if(num < 70){
        laUaLabelPosition4 = [5, -25]
      }else if(num < 90){
        laUaLabelPosition4 = [10, -15]
      }else if(num < 130){
        laUaLabelPosition4 = [10, -18]
      }else if(num < 150){
        laUaLabelPosition4 = [10, 0]
      }else if(num < 170){
        laUaLabelPosition4 = [5, 0]
      }else if(num < 220){
        laUaLabelPosition4 = [-35, 5]
      }else if(num < 260){
        laUaLabelPosition4 = [-40, -5]
      }else if(num < 300){
        laUaLabelPosition4 = [-35, -15]
      }else if(num < 340){
        laUaLabelPosition4 = [-35, -20]
      }else{
        laUaLabelPosition4 = [-30, -30]
      }
      return laUaLabelPosition4
    },
    getChart() {
      let chartDom = document.getElementById("threeChart")
      this.myChart = echarts.init(chartDom)
      let option

      let data = []
      // i == 0 长线 i == 1 短线 i== 2 长线label i == 3 短线label i == 4 最外面的label
      
      let lcUcRotate = this.lcUcNum
      let lcUcLabelPosition = this.getLabelPosition(lcUcRotate)
      let lcUcLabelPosition4 = this.getLabelPosition4(lcUcRotate)
      // lc uc
      for (let i = 0; i < 5; i++) {
        data.push({
          // 第一个参数 垂直位置
          // 第二个参数 水平位置 配合symbolRotate 形成角度
          // 使线的长度正好在圆心到最外面的圆的边
          value: [i == 0 ? 20 : i == 1 ? 15 : i == 2 || i == 4 ? 40 : 30, lcUcRotate],
          // 第一个参数 线的宽度 第二个 线的长度
          symbolSize: [i == 0 || i == 1 ? 2 : 5, i == 0 ? 126 : i == 1 ? 96 : 5],
          symbol: i == 2 || i == 3 ? "circle" : "rect",
          symbolRotate: lcUcRotate * -1,
          itemStyle: {
            normal: {
              color: "#00D8C3",
              opacity: i == 2 || i == 3 || i == 4 ? "1" : "0.5"
            },
            emphasis: {
              shadowColor: "#5AD8FF",
              shadowBlur: 10,
              scale: false
            }
          },
          label: {
            show: i == 2 || i == 3 || i == 4 ? true : false,
            position: i == 2 || i == 3 ? lcUcLabelPosition : i == 4 ? lcUcLabelPosition4 : "",
            fontWeight: i == 4 ? "bold" : "",
            fontSize: i == 4 ? 16 : 12,
            color: i == 4 ? document.documentElement.style.getPropertyValue("--themeColor") : "#7DA1B3",
            lineHeight: i == 4 ? 30 : "",
            formatter: function () {
              return i == 2 ? "Uc" : i == 3 ? "Ic" : i == 4 ? lcUcRotate + "°" : ""
            }
          }
        })
      }

      let laUaRotate = this.laUaNum
      let laUaLabelPosition = this.getLabelPosition(laUaRotate)
      let laUaLabelPosition4 = this.getLabelPosition4(laUaRotate)
      // la Ua
      for (let i = 0; i < 5; i++) {
        data.push({
          value: [i == 0 ? 20 : i == 1 ? 15 : i == 2 || i == 4 ? 40 : 30, laUaRotate],
          symbolSize: [i == 0 || i == 1 ? 2 : 5, i == 0 ? 126 : i == 1 ? 96 : 5],
          symbol: i == 2 || i == 3 ? "circle" : "rect",
          symbolRotate: laUaRotate * -1,
          itemStyle: {
            normal: {
              color: "#FFBB33",
              opacity: i == 2 || i == 3 || i == 4 ? "1" : "0.5"
            },
            emphasis: {
              shadowColor: "#5AD8FF",
              shadowBlur: 10,
              scale: false
            }
          },
          label: {
            show: i == 2 || i == 3 || i == 4 ? true : false,
            position: i == 2 || i == 3 ? laUaLabelPosition : i == 4 ? laUaLabelPosition4 : "",
            fontWeight: i == 4 ? "bold" : "",
            fontSize: i == 4 ? 16 : 12,
            color: i == 4 ? document.documentElement.style.getPropertyValue("--themeColor") : "#7DA1B3",
            lineHeight: i == 4 ? 30 : "",
            formatter: function () {
              return i == 2 ? "Ua" : i == 3 ? "Ia" : i == 4 ? laUaRotate + "°" : ""
            }
          }
        })
      }

      let lbUbRotate = this.lbUbNum
      let lbUbLabelPosition = this.getLabelPosition(lbUbRotate)
      let lbUbLabelPosition4 = this.getLabelPosition4(lbUbRotate)
      // lb ub
      for (let i = 0; i < 5; i++) {
        data.push({
          value: [i == 0 ? 20 : i == 1 ? 15 : i == 2 || i == 4 ? 40 : 30, lbUbRotate],
          symbolSize: [i == 0 || i == 1 ? 2 : 5, i == 0 ? 126 : i == 1 ? 96 : 5],
          symbol: i == 2 || i == 3 ? "circle" : "rect",
          symbolRotate: lbUbRotate * -1,
          itemStyle: {
            normal: {
              color: "#FF4D5A",
              opacity: i == 2 || i == 3 || i == 4 ? "1" : "0.5"
            },
            emphasis: {
              shadowColor: "#5AD8FF",
              shadowBlur: 10,
              scale: false
            }
          },
          label: {
            show: i == 2 || i == 3 || i == 4 ? true : false,
            position: i == 2 || i == 3 ? lbUbLabelPosition : i == 4 ? lbUbLabelPosition4 : "",
            fontWeight: i == 4 ? "bold" : "",
            fontSize: i == 4 ? 16 : 12,
            color: i == 4 ? document.documentElement.style.getPropertyValue("--themeColor") : "#7DA1B3",
            lineHeight: i == 4 ? 30 : "",
            formatter: function () {
              return i == 2 ? "Ub" : i == 3 ? "Ib" : i == 4 ? lbUbRotate + "°"  : ""
            }
          }
        })
      }

      option = {
        legend: {left: 10},
        tooltip: {
          trigger: "axis",
          triggerOn: "none",
          axisPointer: {
            // 坐标轴指示器，坐标轴触发有效
            type: "line", // 默认为直线，可选为：'line' | 'shadow'
            // axis:'auto',
            lineStyle: {
              color: "rgba(0,0,0,0)"
            }
          }
        },
        polar: {},
        angleAxis: {
          splitLine: {show: false},
          axisLine: {show: false},
          axisTick: {show: false},
          axisLabel: {show: false},
          min: 0,
          max: 360
        },
        radiusAxis: {
          splitLine: {
            show: true,
            lineStyle: {
              color: document.documentElement.style.getPropertyValue("--background3stLvContainer"),
              width: 2,
              type: [5, 2],
              dashOffset: 5
            }
          },
          axisLine: {show: false},
          axisTick: {show: false},
          axisLabel: {show: false},
          min: 0,
          max: 40,
          splitNumber: 4
        },
        grid: {
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          containLabel: true
        },
        series: [
          {
            name: "",
            type: "scatter",
            coordinateSystem: "polar",
            data: data,
            emphasis: {
              disable: false,
              scale: false,
              scaleSize: 0
            }
          }
        ]
      }

      option && this.myChart.setOption(option)
    }
  }
}
</script>

<style lang="less" scoped>
.chart {
  width: 100%;
  height: 100%;
}
</style>
