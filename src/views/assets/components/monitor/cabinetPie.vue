<template>
  <div id="transformerGauge" ref="chart"></div>
</template>

<script>
import {mapGetters} from "vuex"
export default {
  name: "forcePie",
  data() {
    return {
      chart: undefined,
      dataValue: 0.55
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getcollapse"])
  },
  mounted() {
    this.drawChart()
  },
  props: {
    startAngle: {
      type: String,
      default: "180"
    },
    endAngle: {
      type: String,
      default: "0"
    },
    subtext: {
      type: String,
      default: "负荷率"
    },
    min: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 100
    },
    splitNumber: {
      type: Number,
      default: 10
    },
    showScaleNum: {
      type: Array,
      default: ()=>[0, 20, 40, 60, 80, 100]
    },
    titlePadding: {
      type: Array,
      default: ()=>[30, 4]
    },
    titleNumSize: {
      type: Number,
      default: 24
    },
    titleUnitSize: {
      type: Number,
      default: 17
    }
  },
  watch: {
    getcollapse() {
      setTimeout(() => {
        this.$echarts.init(this.$refs.chart).resize()
      }, 500)
    },
    getTheme() {
      this.drawChart()
    }
  },
  methods: {
    drawChart() {
      this.chart?.clear()
      // this.chart = this.$echarts.init(document.getElementById("transformerGauge"))
      this.chart = this.$echarts.init(this.$refs.chart)
      this.chart?.setOption(this.getOption())
    },
    getOption() {
      let option = {
        center: ["50%", "50%"],
        title: [{
          show: true,
          text: `{x|${(this.dataValue * 100).toFixed(0)}}{a|%}`,
          subtext: this.subtext,
          bottom: "5",
          x: "center",
          borderRadius: 15,
          padding: this.titlePadding,
          textStyle: {
            rich: {
              x: {
                fontSize: this.titleNumSize,
                fontWeight: 600,
                color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                fontFamily: "D-DINExp, D-DINExp",
                textAlign: "left",
                lineHeight: 25
              },
              a: {
                fontSize: this.titleUnitSize,
                fontWeight: 600,
                color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                fontFamily: "D-DINExp, D-DINExp",
                textAlign: "left",
                lineHeight: 25
              }
            }
          },
          subtextStyle: {
            fontWeight: "400",
            fontSize: this.titleUnitSize,
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
            textAlign: "center",
            lineHeight: 0
          }
        }],
        series: [
          // 第一层的白色border
          {
            type: "gauge",
            center: ["50%", "70%"],
            radius: "100%",
            shape: "ring",
            startAngle: this.startAngle, //起始角度，同极坐标
            endAngle: this.endAngle, //终止角度，同极坐标
            min: this.min,
            max: this.max,
            splitNumber: this.splitNumber,
            axisLine: {
              roundCap: "round",
              lineStyle: {
                width: 11,
                color: [[1, document.documentElement.style.getPropertyValue("--background1stLvContainer")]],
                shadowColor: "#B8C5CC",
                shadowBlur: 2
              }
            },
            itemStyle: {
              show: false
            },
            axisLabel: {
              show: true,
              color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
              distance: -40,
              formatter: (value)=> {
                switch (true) {
                  case this.showScaleNum.includes(value):
                    return value
                  default:
                    return ""
                }
              }
            },
            textStyle: {
              fontSize: 14
            },
            axisTick: {
              show: false
            },
            splitLine: {
              show: false
            },
            detail: {
              show: false
            }
          },
          // 第二层的灰色
          {
            type: "gauge",
            center: ["50%", "70%"],
            radius: "95.5%",
            shape: "ring",
            startAngle: this.startAngle, //起始角度，同极坐标
            endAngle: this.endAngle, //终止角度，同极坐标
            min: this.min,
            max: this.max,
            splitNumber: this.splitNumber,
            axisLine: {
              roundCap: "round",
              lineStyle: {
                width: 5,
                color: [[1, document.documentElement.style.getPropertyValue("--border")]]
              }
            },
            itemStyle: {
              show: false
            },
            axisLabel: {
              show: false,
              color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
              distance: -45,
              formatter: (value)=> {
                switch (true) {
                  case this.showScaleNum.includes(value):
                    return value
                  default:
                    return ""
                }
              }
            },
            textStyle: {
              fontSize: 14
            },
            axisTick: {
              show: false
            },
            splitLine: {
              show: false
            },
            detail: {
              show: false
            }
          },
          // 第三层的渐变色
          {
            type: "gauge",
            center: ["50%", "70%"],
            radius: "95.5%",
            shape: "ring",
            startAngle: this.startAngle, //起始角度，同极坐标
            endAngle: this.endAngle, //终止角度，同极坐标
            min: this.min,
            max: this.max,
            splitNumber: this.splitNumber,
            pointer: {
              show: false
            },
            axisTick: {
              show: false 
            },
            splitLine: {
              show: false
            },
            axisLine: {
              show: true,
              roundCap: "round",
              lineStyle: {
                width: 5,
                shadowBlur: 0,
                color: [
                  [
                    this.dataValue,
                    {
                      type: "linear",
                      x: 0,
                      y: 0,
                      x2: 1,
                      y2: 1,
                      colorStops: [
                        {
                          offset: 0,
                          color: "rgba(0, 216, 195, 1)" // 0% 处的颜色
                        },
                        {
                          offset: 0.5,
                          color: "rgba(0, 238, 159, 1)" // 100% 处的颜色
                        }
                      ],
                      global: false // 缺省为 false
                    }
                  ]
                ]
              }
            },
            axisLabel: {
              show: false
            },
            detail: {
              show: false
            },
            data: [{
              value: this.dataValue
            }]
          }

        ]
      }
      return option
    }
  }
}
</script>

<style lang="less" scoped>
#transformerGauge {
  width: 100%;
  height: 100%;
}
</style>
