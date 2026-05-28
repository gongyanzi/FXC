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
      titleTextPadding: [],
      titleTextColor: "",
      circleBackgroundColor: "",
      tooltipBackgroundColor: "",
      titleBackgroundImg: {},
      factory: 0, //考核标准
      loadRate: 0, //平均功率因数
      powerPrice: 0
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
    forceElectricObj: Object
  },
  watch: {
    forceElectricObj: {
      deep: true,
      immediate: true,
      handler(val){
        this.loadRate = val?.leftChart?.avgPowerFactor
        this.powerPrice = val?.leftChart?.powerPrice == null ? "--" : val?.leftChart?.powerPrice
        this.factory = val?.leftChart?.factory
        this.$nextTick(()=>{
          this.drawChart()
        })
      }
    },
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
      this.chart = this.$echarts.init(document.getElementById("transformerGauge"))
      this.chart?.setOption(this.getOption())
    },
    getOption() {
      // title奖罚数值以及奖罚图片
      if (Number(this.loadRate) < Number(this.factory)) {
        this.circleBackgroundColor = "#FF3342" 
        this.tooltipBackgroundColor = "rgba(255, 51, 66, 0.5)" 
      } else if (Number(this.loadRate) > Number(this.factory)) {
        this.circleBackgroundColor = "#00D8C3"
        this.tooltipBackgroundColor = "rgba(0, 216, 195, 0.5)"
      }else{
        this.circleBackgroundColor = "#00D8C3"
        this.tooltipBackgroundColor = "rgba(0, 216, 195, 0.5)"
      }
      // 根据价格正负去判断，title字体颜色以及奖罚图片
      if (Number(this.powerPrice) > 0) {
        this.titleTextColor = "#FF3342" 
        this.titleTextPadding = [14, 3, 10, 3]
        this.titleBackgroundImg = {image: this.$loadImg("/center/penalty.png")}
      } else if (Number(this.powerPrice) < 0) {
        this.titleTextColor = "#00D8C3"
        this.titleTextPadding = [14, 3, 10, 3]
        this.titleBackgroundImg = {image: this.$loadImg("/center/reward.png")}
      }else{
        this.titleTextColor = "#829199"
        this.titleTextPadding = [14, 23, 10, 3]
        this.titleBackgroundImg = "transparent"
      }
      let option = {
        center: ["50%", "56%"],
        title: [{
          show: true,
          text: `{a|}{x|${this.powerPrice}}`,
          subtext: "力调电费(元)",
          bottom: "0",
          x: "center",
          borderRadius: 15,
          padding: [4, 14],
          textStyle: {
            rich: {
              a: {
                height: 16,
                width: 16,
                borderColor: "red",
                align: "center",
                verticalAlign: "middle",
                backgroundColor: this.titleBackgroundImg
              },
              x: {
                padding: this.titleTextPadding,
                fontSize: 24,
                fontWeight: 600,
                color: this.titleTextColor,
                fontFamily: "D-DINExp, D-DINExp",
                align: "center"
              }
            }
          },
          subtextStyle: {
            fontWeight: "400",
            fontSize: 14,
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
            textAlign: "center",
            lineHeight: 30
          }
        }],
        series: [
          // ...seriesData,
          // 第一层的灰色（内圈数字）
          {
            type: "gauge",
            center: ["50%", "56%"],
            radius: "97.5%",
            startAngle: 215, //起始角度，同极坐标
            endAngle: -35, //终止角度，同极坐标
            min: 0,
            max: 1,
            splitNumber: 100,
            axisLine: {
              lineStyle: {
                width: 20,
                color: [[1, document.documentElement.style.getPropertyValue("--border")]]
              }
            },
            itemStyle: {
              show: false
            },
            axisLabel: {
              distance: 10,
              rich: {
                a: {
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#829199",
                  lineHeight: 20,
                  align: "center"
                },
                x: {
                  fontSize: 12,
                  fontWeight: 400,
                  color: "#829199",
                  fontFamily: "PingFangSC, PingFang SC",
                  align: "center"
                }
              },
              formatter: (value)=> {
                switch (value) {
                  case Number(this.factory):
                    return `{a|${value.toFixed(2)}}\n{x|考核标准}`
                  case 0:
                    return `{a|${value.toFixed(2)}}`
                  case 1:
                    return `{a|${value.toFixed(2)}}`
                  default:
                    return ""
                }
              }
            },
            textStyle: {
              fontSize: 14
            },
            axisTick: {
              show: false,
              splitNumber: 1
            },
            splitLine: {
              show: false
            },
            detail: {
              show: false
            }
          },
          // 第二层的渐变色（考核标准箭头位置）
          {
            type: "gauge",
            center: ["50%", "56%"],
            radius: "94.5%",
            startAngle: 215, //起始角度，同极坐标
            endAngle: -35, //终止角度，同极坐标
            min: 0,
            max: 1,
            splitNumber: 100,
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
              lineStyle: {
                width: 12,
                shadowBlur: 0,
                color: [
                  [
                    this.factory,
                    {
                      type: "linear",
                      x: 0,
                      y: 0,
                      x2: 1,
                      y2: 1,
                      colorStops: [
                        {
                          offset: 0,
                          color: "rgba(255, 51, 66, 1)" // 0% 处的颜色
                        },
                        {
                          offset: 0.5,
                          color: "rgba(255, 145, 89, 1)" // 100% 处的颜色
                        }
                      ],
                      global: false // 缺省为 false
                    }
                  ],
                  [
                    1,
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
              show: false,
              distance: -40,
              rotate: -55,
              rich: {
                a: {
                  height: 16,
                  width: 16,
                  backgroundColor: {
                    image: this.$loadImg("/center/piearrow.png")
                  }
                }
              },
              formatter: (value) => {
                switch (value) {
                  case this.factory:
                    return "{a|}"
                  default:
                    return ""
                }
              }
            },
            detail: {
              show: false
            }
          },
          // 第三层的渐变色(toolip)
          {
            type: "gauge",
            // center: ["50%", "52%"],
            center: ["50%", "56%"],
            radius: "94.5%",
            startAngle: 215, //起始角度，同极坐标
            endAngle: -35, //终止角度，同极坐标
            min: 0,
            max: 1,
            splitNumber: 100,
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
              show: false
            },
            axisLabel: {
              distance: 0,
              lineHeight: 27.4,
              rich: {
                b: {
                  width: 80,
                  height: 30,
                  backgroundColor: this.tooltipBackgroundColor,
                  borderColor: this.tooltipBackgroundColor,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#ffffff",
                  borderRadius: [4, 4, 0, 0],
                  fontFamily: "D-DINExp, D-DINExp",
                  align: "center"
                },
                x: {
                  width: 80,
                  height: 25,
                  borderRadius: [0, 0, 4, 4],
                  backgroundColor: this.tooltipBackgroundColor,
                  borderColor: this.tooltipBackgroundColor,
                  fontSize: 12,
                  fontWeight: 400,
                  color: "#ffffff",
                  fontFamily: "PingFangSC, PingFang SC",
                  align: "center"
                }
              },
              formatter: (value) => {
                switch (value) {
                  case this.loadRate:
                    return  `{b|${value.toFixed(2)}}\n{x|平均功率因数}`
                  default:
                    return ""
                }
              }
            },
            detail: {
              show: false
            }
          },
          // 进度圆圈
          {
            type: "pie",
            center: ["50%", "56%"],
            radius: ["88%", "88%"],
            hoverAnimation: true,
            startAngle: 213,
            endAngle: -35,
            zlevel: 1,
            legendHoverLink: true,
            data: [{
              name: "",
              value: this.loadRate,
              label: {
                show: false
              },
              labelLine: {
                show: false
              },
              itemStyle: {
                color: "rgba(0,0,0,0)"
              }
            },
            {
              //画中间的小圆点图标
              name: "",
              value: 0,
              label: {
                position: "inside",
                backgroundColor: this.circleBackgroundColor,
                borderRadius: 15,
                padding: 10,
                borderWidth: 3,
                borderColor: "#ffffff"
              },
              itemStyle: {
                color: "rgba(255,255,255,0)"
              }
            },
            {
              name: "",
              value: (360 / 250) - (this.loadRate),
              label: {
                show: false
              },
              labelLine: {
                show: false
              },
              itemStyle: {
                color: "rgba(255,255,255,0)"
              }
            }]
          },
          // 指针
          {
            title: {
              show: false
            },
            center: ["50%", "56%"],
            markPoint: {
              symbol: "circle",
              symbolSize: 10,
              data: [
                //跟你的仪表盘的中心位置对应上，颜色可以和画板底色一样
                {value: "", x: "50%", y: "56%", itemStyle: {color: "#FFF"}}
              ]
            },
            name: "",
            type: "gauge",
            startAngle: 215, //起始角度，同极坐标
            endAngle: -35, //终止角度，同极坐标
            min: 0,
            max: 1,
            splitNumber: 100,
            axisLine: {
              show: false
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: false
            },
            pointer: {
              show: true,
              length: "55%",
              radius: "50%",
              icon: "triangle",
              width: 15, //指针粗细
              itemStyle: {
                color: this.circleBackgroundColor
              }
            },
            detail: {
              show: false
            },
            data: [{
              value: this.loadRate || "--"
            }]
          },
          // 考核标准指针
          {
            title: {
              show: false
            },
            center: ["50%", "56%"],
            name: "",
            type: "gauge",
            startAngle: 215, //起始角度，同极坐标
            endAngle: -35, //终止角度，同极坐标
            axisLine: {
              show: false
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: false
            },
            pointer: {
              icon: "path://M525.873548 897.156129l-383.174193-761.723871 763.045161-1.981935-379.870968 763.705806z",
              length: 11,
              width: 4,
              offsetCenter: [0, "-132%"],
              itemStyle: {
                color: this.circleBackgroundColor
              }
            },
            detail: {
              show: false
            },
            min: 0,
            max: 1,
            data: [{
              value: this.factory || "--"
            }]
          },
          // 指针上的圆
          { 
            type: "pie",
            tooltip: {
              show: true
            },
            hoverAnimation: false,
            legendHoverLink: false,
            radius: ["3%", "6%"],
            center: ["50%", "56%"],
            zlevel: 1,
            label: {
              normal: {
                show: false
              }
            },
            labelLine: {
              normal: {
                show: false
              }
            },
            data: [{
              value: 0,
              itemStyle: {
                normal: {
                  color: this.circleBackgroundColor
                }
              }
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
.forcePie{
  width: 100%;
  height: 100%;
}
#transformerGauge {
  width: 100%;
  height: 100%;
}
.nodata {
  text-align: center;
  color: var(--fontColorSecondary);
  font-size: 16px;
  margin: 114px auto;
}
</style>
