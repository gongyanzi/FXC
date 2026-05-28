<template>
  <card-layout title="设备统计">
    <div class="street-breaker-container scrollWarrp" v-loading="loading">
      <div class="echart" v-if="datas.length">
        <div id="myCharts" :style="{ width: '920px', height: chartHeight + 'px' }"/>
      </div>
      <div class="echart" style="height:100%;" v-else-if="!loading">
        <div class="nodata">暂无数据</div>
      </div>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {isEqual} from "lodash"
import CardLayout from "./cardLayoutLong"
export default {
  name: "onOffLineStatistics",
  components: {
    CardLayout
  },
  data() {
    return {
      option: {},
      datas: [],
      msg: 0,
      myChart: null,
      countBreak: 0,
      lengthName: 0,
      itemHeight: 60,
      gridTop: 50,
      loading: false
    }
  },
  mounted() {
    this.getDatas()
  },
  watch: {
    datas(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        if (this.datas?.length) {
          this.drawLine()
        } else {
          this.myChart = null
        }
      }
    },
    chartHeight() {
      this.myChart?.resize?.()
    },
    getTheme() {
      this.drawLine()
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    chartHeight() {
      const size = this.datas?.length
      if (size) {
        return size * this.itemHeight + this.gridTop
      }
      return 0
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getDatas() {
      this.$nextTick(() => {
        this.loading = true
        this.cancelRequest(api.rootBreakerNum.url)
        http(api.equipmentCount, {projectId: this.getStationCode}).then(res => {
          this.datas = res || []
        }).finally(() => this.loading = false)
      })
    },
    drawLine() {
      this.$nextTick(() => {
        if (!this.myChart) {
          this.myChart = this.$echarts.init(document.getElementById("myCharts"))
        }
        let y_data = []
        let legend = []
        let getmyd = []
        let objData = [{datas: {data: []}}, {datas: {data: []}}]
        this.countBreak = 0
        let counts = 0
        this.datas.forEach(item => {
          this.lengthName = (item.name.length > this.lengthName ? item.name.length : this.lengthName)
          y_data.push(item.name)
          counts = Number(item?.offline) + Number(item?.online) > counts 
            ? Number(item?.offline) + Number(item?.online) : counts
          getmyd.push(Number(item?.offline) + Number(item?.online))
          this.countBreak += parseInt(Number(item?.offline) + Number(item?.online))
          objData[0].datas.data.push(item.online)
          objData[0].datas.name = "在线"
          objData[1].datas.data.push(item.offline)
          objData[1].datas.name = "离线"
        })
        let barColors = [
          ["rgba(0, 216, 195, 0.20)", "rgba(0, 216, 195, 0.80)"],
          ["rgba(163, 184, 204, 0.20)", "rgba(163, 184, 204, 0.80)"]
        ]
        let countArr = []
        for (let i = 0; i < this.datas.length; i++) {
          countArr.push(Math.ceil(counts * 1.2) ? Math.ceil(counts * 1.2) : 100)
        }
        let serverDatas = [{
          type: "bar",
          silent: true,
          yAxisIndex: 1,
          barWidth: 20,
          itemStyle: {
            color: "rgba(255, 216, 195, 0.1)",
            borderRadius: [4, 4, 4, 4]
          },
          data: countArr
        }]
        objData.forEach((item, index) => {
          legend.push(item.datas.name)
          let dataObj = {}
          dataObj = {
            type: "bar",
            name: item.datas.name,
            stack: "总数",
            label: {
              show: false
            },
            legendHoverLink: false,
            barWidth: 12,
            itemStyle: {
              borderRadius: [4, 4, 4, 4],
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 1,
                y2: 0,
                colorStops: [
                  {offset: 0, color: barColors[index][0]}, // 0% 处的颜色
                  {offset: 1, color: barColors[index][1]} // 100% 处的颜色
                ],
                global: false // 缺省为 false
              }
            },
            width: 150,
            data: item.datas.data
          }
          serverDatas.push(dataObj)
        })
        let option = {
          grid: {
            containLabel: true,
            top: this.gridTop,
            left: 0,
            right: -100,
            bottom: 0
          },
          legend: {
            icon: "circle",
            left: "center",
            data: legend,
            itemWidth: 6,
            itemHeight: 6,
            textStyle: {
              fontSize: 12,
              color: document.documentElement.style.getPropertyValue("--fontColorRegular")
            }
          },
          tooltip: {
            show: true,
            borderColor: document.documentElement.style.getPropertyValue("--border"),
            trigger: "axis",
            backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
            position: function (point) {
              return [point[0] + 50, point[1] - 50]
            },
            // "axisPointer": {
            //   type: "none"
            // },
            // textStyle: {
            //   color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
            //   fontSize: 16
            // },
            // extraCssText: "z-index: 999999",
            // appendToBody: true,
            formatter: function (params) {
              params.pop()
              let relVal = ""
              let num = 0
              let shopName = params[0].axisValue.length > 10 ? params[0].axisValue.substring(0, 10) + "..." 
                : params[0].axisValue
              relVal = `<div style='text-align:left; position: relative;width: 150px;
                background-color: ${document.documentElement.style.getPropertyValue("--background1stLvContainer")};
                color: ${document.documentElement.style.getPropertyValue("--fontColorTitle")};'>
                <span style="font-size: 14px;display: inline-block; height:25px;">${shopName}</span><br>`
              for (let i = 0, l = params.length; i < l; i++) {
                let param = params[i]
                const label = param.seriesName ? (param.seriesName + " : ") : ""
                const data = param.data
                if (param.seriesName == "在线" || param.seriesName == "离线") {
                  num += parseInt(data)
                }
                const color = param.color.colorStops[1].color
                relVal += `
                <div style='height: 5px;'>
                  <span style='display: inline-block; width: 10px; height:10px; border-radius: 8px;
                    background-color:${color};'></span>
                  ${label}
                  <span style='margin-left: 5px;'>${data}套</span>
                </div><br>`
              }
              relVal += `
                <span style='display: inline-block'>
                  总数：<span>${num}</span>套
                </span>
              </div>`
              return relVal
            }
          },
          xAxis: {
            axisLabel: {
              show: false
            },
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            splitLine: {
              show: false
            }
          },
          yAxis: [
            {
              type: "category",
              inverse: true,
              axisLabel: {
                padding: [0, 0, 10, -5],
                inside: true,
                verticalAlign: "bottom",
                lineHeight: 36,
                formatter: function (value) {
                  let k = y_data.indexOf(value)
                  let title = value.length > 15 ? value.substring(0, 15) + "..." : value
                  let index = k < 9 ? "0" + (k + 1) : k + 1
                  return `{b|${index}} {a|${title}}`
                },
                rich: {
                  b: {
                    fontFamily: "DOUYINSANSBOLD, DOUYINSANSBOLD",
                    borderColor: document.documentElement.style.getPropertyValue("--themeColor"),
                    borderRadius: 4,
                    borderWidth: 1,
                    padding: [4, 3, 2, 3],
                    color: document.documentElement.style.getPropertyValue("--themeColor"),
                    fontSize: 12
                  },
                  a: {
                    fontFamily: "PingFangSC, PingFang SC",
                    fontSize: 14,
                    color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                    padding: [4, 0, 0, 8]
                  }
                }
              },
              splitLine: {
                show: false
              },
              axisTick: {
                show: false
              },
              axisLine: {
                show: false
              },
              data: y_data
            },
            {
              type: "category",
              inverse: true,
              splitLine: {
                show: false
              },
              axisTick: {
                show: false
              },
              axisLine: "none",
              axisLabel: {
                position: "inside",
                textStyle: {
                  color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                  fontSize: "14"
                },
                verticalAlign: "bottom",
                align: "left",
                // 调整右侧数值文字的3个属性，缺一不可
                padding: [0, 0, 15, -105],
                formatter: "{value} 套",
                fontFamily: "DOUYINSANSBOLD, DOUYINSANSBOLD"
              },
              data: getmyd
            }
          ],
          series: serverDatas
        }
        this.myChart.setOption(option, true)
      })

    }
  }
}
</script>
 
<style lang="less" scoped>
.street-breaker-container {
  display: flex;
  flex-direction: column;
  overflow: hidden scroll;
  height: 100%;
}

.echart {
  display: flex;
  position: relative;
  .imgs {
    width: 50px;
    position: absolute;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 50px;
  }
  .flow {
    width: 38px;
    height: 38px;
    margin-bottom: 0px;
    margin-left: 2px;
    background: url('../../../assets/dark/center/flow01.png') no-repeat;
    background-size: 100% auto;
    font-size: 18px;
    color: #fff;
    text-align: center;
  }
}
.nodata {
  width: 100%;
  color: var(--fontColorSecondary);
  line-height: 450px;
  display: flex;
  justify-content: center;
}

/deep/ .el-loading-mask {
  background: rgba(60, 75, 89, 0.04) !important;

  .el-loading-spinner {
    .circular {
      background: rgba(60, 75, 89, 0.5);
      border-radius: 25px;
    }
    .path {
      stroke: #fff !important;
    }
  }
}
</style>
