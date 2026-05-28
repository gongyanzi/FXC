<template>
  <div class="echart" style="height:100%;width:100%">
    <div ref="myChart" class="bg" :style="{ width: '100%', height: '100%' }"></div>
  </div>
</template>

<script>
import {flatten, isNil, keys, max, merge, min} from "lodash"
import {getCenterAxisX, getCenterAxisY, getCenterTooltip} from "view/center/js/chart"

export default {
  data() {
    return {
      chartData: {
        columns: ["week", "ylist", "tlist"],
        rows: []
      },
      keys: {
        fault: "故障",
        warning: "告警",
        mm: "环比",
        yy: "同比",
        t: "预测值",
        y: "实际值",
        "预测值": "预测值",
        "实际值": "实际值"
      },
      labelColor: "rgba(216, 240, 255, 0.60)",
      series: [],
      myChart: null
    }
  },
  mounted() {
    this.drawLine()
  },
  components: {},
  props: {
    datas: {
      type: Object
    },
    unit: {
      type: String
    },
    leftng: {
      type: String
    },
    colorList: {
      type: Array
    },
    smooth: Boolean,
    customOption: {}
  },
  watch: {
    datas: {
      handler() {
        //父组件param对象改变会触发此函数
        this.drawLine()
        this.resize()
      },
      deep: true
    },
    unit: {
      handler() {
        //父组件param对象改变会触发此函数
        this.drawLine()
      }
    }
  },
  methods: {
    resize() {
      if (this.myChart) {
        this.myChart.resize()
      }
    },
    drawLine() {
      let datekeys = keys(this.datas.ymap)
      let thats = this
      this.series = []
      datekeys.forEach((element, index) => {
        this.series.push(
          {
            name: this.keys[element] ? this.keys[element] : element,
            type: "line",
            symbolSize: 5,
            symbol: "circle",
            smooth: this.smooth,
            // showSymbol: false,
            itemStyle: { //面积图颜色设置
              normal: {
                color: thats.colorList[index],
                lineStyle: {
                  color: {
                    type: "linear",
                    x: 0,
                    y: 1,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 1,
                        color: "rgba(0,0,0,0)" // 100% 处的颜色
                      },
                      {
                        offset: 0.1,
                        color: thats.colorList[index] // 0% 处的颜色
                      },
                      {
                        offset: 0.5,
                        color: thats.colorList[index] // 0% 处的颜色
                      },
                      {
                        offset: 0.9,
                        color: thats.colorList[index] // 0% 处的颜色
                      },
                      {
                        offset: 0,
                        color: "rgba(0,0,0,0)"  // 100% 处的颜色
                      }
                    ],
                    globalCoord: true // 缺省为 false
                  },
                  width: 3
                },
                areaStyle: {
                  opacity: 0.4,
                  color: {
                    type: "linear",
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0,
                        color: thats.colorList[index] // 0% 处的颜色
                      },
                      {
                        offset: 1,
                        color: "rgba(0,0,0,0)" // 100% 处的颜色
                      }
                    ],
                    globalCoord: true // 缺省为 false
                  }
                }
              }
            },
            data: this.datas.ymap?.[element]?.map((value, i) => {
              const isSinglePoint = this.isSinglePoint(this.datas.ymap?.[element]?.[i - 1],
                value, this.datas.ymap?.[element]?.[i + 1])
              const itemStyle = isSinglePoint ? {} : {opacity: 0}
              return {value, symbolSize: 4, itemStyle, emphasis: {itemStyle: {color: this.colorList?.[index]?.[1]}}}
            })
          }
        )
      })
      // 基于准备好的dom，初始化echarts实例
      if (!this.myChart) {
        this.myChart = this.$echarts.init(this.$refs.myChart)
        this.myChart.on("click", params => {
          this.$emit("clickChart", params.seriesIndex, params.dataIndex)
        })
        this.myChart.on("legendselectchanged", params=>{
          this.$emit("legendChanged", params.selected)
        })
      }
      // 绘制图表
      let that = this

      const values = flatten(this.series.map(item => item.data))
      let maxValue = max(values)
      const yAxis = getCenterAxisY(this.unit)
      yAxis.nameTextStyle.padding = [0, 8, 0, 0]
      const minValue = min(values)
      yAxis.min = minValue ? undefined : 0
      yAxis.max = maxValue ? undefined : 1
      if (yAxis.min === 0 && yAxis.max === 1) {
        yAxis.splitNumber = undefined
      }
      const xAxis = getCenterAxisX(this.datas?.xlist)
      xAxis.axisPointer.type = "line"
      const tooltip = getCenterTooltip(this.unit)

      const option = {
        legend: {
          show: that.series && that.series.length > 1,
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
        tooltip,
        grid: {
          top: "60",
          left: 3,
          right: 3,
          bottom: 0,
          containLabel: true
        },
        xAxis,
        yAxis,
        series: this.series
      }
      this.myChart.setOption(merge(option, this.customOption))
    },
    hideTip() {
      if (this.myChart) {
        this.myChart.dispatchAction({
          type: "hideTip"
        })
      }
    },
    isSinglePoint(preValue, value, latterValue) {
      return !isNil(value) && isNil(preValue) && isNil(latterValue)
    }
  }
}
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style lang="less" scoped>
.tittop {
  display: flex;
  color: #fff;
  justify-content: space-between;
  width: 90%;
  margin: 10px auto 0 auto;
}

.coll {
  color: #27f5ff !important;
}
</style>
