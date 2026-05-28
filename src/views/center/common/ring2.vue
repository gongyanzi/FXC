<template>
  <div class="echart" style="height:100%;">
    <div id="myChart" :style="{ width: '100%', height: '100%' }"></div>
  </div>
</template>

<script>
import {orderBy} from "lodash"

export default {
  props: {
    datas: {
      type: Array
    }
  },
  data() {
    return {
      option: {},
      datas2: [],
      msg: 0,
      myChart: null
    }
  },
  mounted() {
    this.drawLine()
  },
  created() {
  },
  watch: {
    datas: {
      handler() {
        //父组件param对象改变会触发此函数
        this.drawLine()
        if (this.myChart) {
          this.myChart.resize()
        }
      },
      deep: true
    }
  },
  methods: {
    drawLine() {
      let that = this
      this.datas2 = []
      this.msg = 0
      const counts = orderBy(this.datas, ({num}) => Number(num), ["desc"])
      for (let i = 0; i < counts.length; i++) {
        this.datas2.push({
          value: counts[i].num,
          name: counts[i].breakerGroupName,
          itemStyle: {
            shadowColor: "rgba(250, 250, 250, 0.3)",
            shadowBlur: 10
          }
        })
        this.msg += Number(counts[i].num)
      }
      // 基于准备好的dom，初始化echarts实例
      this.myChart = this.$echarts.init(document.getElementById("myChart"))
      this.myChart.on("legendselectchanged", function (item) {
        for (let i in counts) {
          if (counts[i].breakerGroupName == item.name) {
            if (!item.selected[item.name]) {
              that.msg -= Number(counts[i].num)
            } else {
              that.msg += Number(counts[i].num)
            }
            that.drawn()
          }
        }

      })
      this.drawn()
    },
    drawn() {
      let color = [
        "#00FFD7",
        "#04CCF3",
        "#1979E4",
        "#F4E430",
        "#FF912B",
        "#FF2B2B",
        "#294EFF",
        "#7B04F3",
        "#E419CA",
        "#2FEA55"
      ]
      const counts = orderBy(this.datas, ({num}) => Number(num), ["desc"])
      // 绘制图表
      let that = this
      this.myChart.setOption({
        color: color,
        legend: {
          y: "center",
          showVal: true,
          left: "60%",
          padding: [0, 10, 20, 10],
          itemWidth: 10,
          itemHeight: 5,
          orient: "vertical",
          type: "scroll",
          pageIconSize: "10",
          pageIconColor: "rgba(0, 255, 230, 1)",
          pageIconInactiveColor: "rgba(13, 95, 89, 1)",
          pageTextStyle: {
            color: "rgba(216, 240, 255, 0.80)"
          },
          data: counts.map((item, j) => ({
            name: item.breakerGroupName,
            value: item.num,
            itemStyle: {
              color: color[j % 10],
              borderColor: color[j % 10]
            }
          })),
          formatter: function (name) {
            let index = 0
            that.datas2.forEach(function (value) {
              if (value.name == name) {
                index = value.value
              }
            })
            return "{rate|" + name + " " + "}{name|" + index + "}"
          }
        },
        textStyle: {
          lineHeight: 14,
          color: "#fff",
          rich: {
            //这里定义a的样式
            rate: {
              padding: [0, 0, 0, 4]
              // width: 45
            },
            name: {
              width: 20,
              padding: [0, 0, 0, 4]
            }
          }
        },
        title: {
          text: this.msg,
          subtext: "总量",
          top: "45%",
          textAlign: "center",
          left: "23.5%",
          textStyle: {
            color: "rgba(245, 252, 255, 1)",
            fontSize: 16,
            fontWeight: "500"
          }
        },
        tooltip: {
          trigger: "item",
          backgroundColor: document.documentElement.style.getPropertyValue("--backgroundotherTransparent50"),
          borderColor: "transparent",
          formatter: function (params) {
            let dotHtml = `<span style='display:inline-block;margin-right:5px;vertical-align: middle;
            border-radius:5px;width:5px;height:5px;background-color:${params.color}'></span>`
            return dotHtml + "<span style=\"color:" + "#FFFFFF" + ";font-size:12px\">" 
              + params.data["name"] + "\n" + params.data["value"] + "</span>"
          }
        },
        series: [
          {
            //内圆
            type: "pie",
            radius: ["35%", "90%"],
            center: ["25%", "55%"],
            roseType: "radius",
            label: {
              show: false
            },
            data: this.datas2
          }, {
            name: "内环",
            type: "pie",
            silent: true,
            clockwise: true,
            hoverAnimation: false,
            animationType: "scale",
            radius: ["35%", "38%"],
            center: ["25%", "55%"],
            label: {
              normal: {
                position: "left"
              }
            },
            data: [{
              value: 100,
              itemStyle: {
                normal: {
                  color: "rgba(255,255,255,0.3)"
                }
              }
            }]
          }
        ]
      })
    }
  }
}
</script>
<style scoped>
.back {
  cursor: pointer;
  text-align: right;
  color: #fff;
  position: absolute;
  top: 100px;
  right: 30px;
  z-index: 10000;
}

#myChart {
  background: url(../../../assets/dark/icon/breakBg.png) no-repeat;
  background-size: 53% 110%;
}
</style>
