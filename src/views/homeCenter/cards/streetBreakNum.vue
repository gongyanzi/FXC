<template>
  <card-layout :title="'数量列表'" :numb="'总数：' + countBreak +'套'">
    <div class="street-breaker-container scrollWarrp" v-loading="loading">
      <div class="echart" v-if="datas.length">
        <div class="sels">
          <el-button v-for="item in faultTypes" class="typeBtn" :class="{'is-active': category == item.value}"
            :key="item.value" @click="updates(item.value)">{{ item.label }}</el-button>
        </div>
        <div class="imgs" :style="{marginTop: gridTop + 'px'}">
          <div class="flow" :style="{height: itemHeight + 'px'}" v-for="(item,index) in datas" :key="index">{{ index+1 }}</div>
        </div>
        <div id="myCharts" :style="{ width: '420px', height: chartHeight + 'px' }"/>
      </div>
      <div class="echart" style="height:100%;" v-else-if="!loading">
        <div class="sels">
          <el-button v-for="item in faultTypes" :class="{'is-active': category == item.value}" :key="item.value"
            @click="updates(item.value)">{{ item.label }}</el-button>
        </div>
        <div class="nodata">暂无数据</div>
      </div>
    </div>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayoutLong"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {isEqual} from "lodash"

export default {
  name: "totalPrice",
  components: {
    CardLayout
  },
  data() {
    return {
      faultTypes: [
        {
          label: "全部",
          value: "0"
        },
        {
          label: "故障",
          value: "1"
        },
        {
          label: "预警",
          value: "2"
        }
      ],
      option: {},
      datas: [],
      category: 0,
      msg: 0,
      myChart: null,
      countBreak: 0,
      lengthName: 0,
      itemHeight: 60,
      gridTop: 50,
      loading: false
    }
  },
  created() {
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
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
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
    updates(item) {
      this.category = item
      this.getDatas()
    },
    getDatas() {
      this.$nextTick(() => {
        this.loading = true
        let param = {
          projectId: this.getStationCode,
          type: this.category
        }
        this.cancelRequest(api.rootBreakerNum.url)
        http(api.rootBreakerNum, param).then(res => {
          this.datas = res || []
        }).finally(() => this.loading = false)
      })
    },
    drawLine() {
      let _this = this
      this.$nextTick(() => {
        if (!this.myChart) {
          this.myChart = this.$echarts.init(document.getElementById("myCharts"))
        }
        let y_data = []
        let legend = []
        let getmyd = []
        let objData = [{datas: {data: []}}, {datas: {data: []}}, {datas: {data: []}}, {datas: {data: []}}]
        this.countBreak = 0
        let counts = 0
        this.datas.forEach(item => {
          this.lengthName = (item.domainName.length > this.lengthName ? item.domainName.length : this.lengthName)
          y_data.push(item.domainName)
          counts = (item?.faultCount) + Number(item?.warningCount) + Number(item?.offlineCount) 
          + Number(item?.onlineCount) > counts ? (item?.faultCount) + Number(item?.warningCount) 
          + Number(item?.offlineCount) + Number(item?.onlineCount) : counts
          getmyd.push(item.totalCount)
          this.countBreak += parseInt(item.totalCount)
          objData[0].datas.data.push(item.faultCount)
          objData[0].datas.name = "故障"
          objData[1].datas.data.push(item.warningCount)
          objData[1].datas.name = "预警"
          objData[2].datas.data.push(item.offlineCount)
          objData[2].datas.name = "离线"
          objData[3].datas.data.push(item.onlineCount)
          objData[3].datas.name = "在线"
        })
        let barColors = [
          ["#FE2A2A", "#FE2A2A"],
          ["#FFC547", "#FFC547"],
          ["#7A8A99", "#7A8A99"],
          ["#00CCB9", "#00CCB9"]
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
        if (this.category == 1) {
          legend = ["故障"]
        } else if (this.category == 2) {
          legend = ["预警"]
        } else {
          legend = []
        }
        objData.forEach((item, index) => {

          if (this.category == 0) {
            legend.push(item.datas.name)
          }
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
              borderRadius: [2, 2, 2, 2],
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
            width: 50,
            data: item.datas.data
          }
          serverDatas.push(dataObj)
        })
        let option = {
          grid: {
            containLabel: true,
            top: this.gridTop,
            left: 50 - this.lengthName * 10,
            right: -100,
            bottom: 0
          },
          legend: {
            left: "10px",
            zlevel: 9999000,
            data: legend,
            itemWidth: 12,
            itemHeight: 6,
            textStyle: {
              fontSize: 12,
              color: "#D8F0FF"
            }
          },
          tooltip: {
            show: true,
            "trigger": "axis",
            "axisPointer": {
              type: "none"

            },
            backgroundColor: "rgba(12, 24, 31, 0.9)",
            borderColor: "#00CCB9",
            textStyle: {
              color: "#fff",
              fontSize: 16
            },
            position: function (point) {
              let yPoint = 0
              if(_this.category == 1 || _this.category == 2){
                yPoint = [380, point[1] - 20]
              }else{
                yPoint = [380, point[1] - 200]
              }
              return yPoint // 固定 Tooltip 的位置
            },
            extraCssText: "z-index: 999999",
            appendToBody: true,
            formatter: function (params) {
              params.pop()
              let relVal = ""
              if (_this.category == 1) {
                relVal = "<div style='text-align:left; position: relative;width: 150px;height: 45px'>"
                for (let i = 0, l = params.length; i < l; i++) {
                  let param = params[i]
                  if (param.seriesName == "故障") {
                    let shopName = params[i].axisValue
                    let label = params[i].seriesName ? (params[i].seriesName + " : ") : ""
                    let data = params[i].data
                    let color = params[i].color.colorStops[1].color
                    relVal += `<div style='height: 10px'>
                      <span style="font-size: 14px;margin-bottom: 16px">${shopName}</span><br>
                      <span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 8px;border:3px solid ${color}'></span>
                      ${label}<span style='margin-left: 20px;display: inline-block; width: 50px;text-align:left'> ${data}套</span></div><br>`
                  }
                }
                relVal += "</div>"
              } else if (_this.category == 2) {
                relVal = "<div style='text-align:left; position: relative;width: 150px;height: 45px'>"
                for (let i = 0, l = params.length; i < l; i++) {
                  let param = params[i]
                  if (param.seriesName == "预警") {
                    let shopName = params[i].axisValue
                    let label = params[i].seriesName ? (params[i].seriesName + " : ") : ""
                    let data = params[i].data
                    let color = params[i].color.colorStops[1].color
                    relVal += `<div style='height: 10px'>
                      <span style="font-size: 14px;margin-bottom: 16px">${shopName}</span><br>
                      <span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 8px;border:3px solid ${color}'></span>
                      ${label}<span style='margin-left: 20px;display: inline-block; width: 50px;text-align:left'> ${data}套</span></div><br>`
                  }
                }
                relVal += "</div>"
              } else {
                let num = 0
                let shopName = params[0].axisValue
                relVal = `<div style='text-align:left; position: relative;width: 150px;padding-bottom: 30px'>
                  <span style="font-size: 14px;margin-bottom: 16px">${shopName}</span><br>`
                for (let i = 0, l = params.length; i < l; i++) {
                 
                  let param = params[i]
                  const label = param.seriesName ? (param.seriesName + " : ") : ""
                  const data = param.data
                  if (param.seriesName == "在线" || param.seriesName == "离线") {
                    num += parseInt(data)
                  }
                  const color = param.color.colorStops[1].color
                  relVal += "<div style='height: 20px'><span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 8px;border:3px solid " + color + ";'></span>" + label + "<span style='margin-left: 20px;display: inline-block; width: 50px;text-align:left'> " + data + " 套</span></div>" + "<br>"
                }
                relVal += "<span style='display: inline-block;padding: 3px;position: absolute; left: 3px;right:0;'>  总数：<span style='margin-left: 25px'>" + num + "</span>套</span></div>"
              }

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
                position: "inside",
                textStyle: {
                  color: "#D8F0FF",
                  fontSize: "14",
                  lineHeight: 28
                },
                // 调整左侧文字的3个属性，缺一不可
                verticalAlign: "bottom",
                align: "left",
                //调整文字上右下左
                padding: [-15, -40, 8, 10]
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
                  color: "#D8F0FF",
                  fontSize: "14"
                },
                verticalAlign: "bottom",
                align: "left",
                // 调整右侧数值文字的3个属性，缺一不可
                padding: [0, 0, 15, -105],
                formatter: "{value}套"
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
  .sels {
    position: absolute;
    right: 0px;
    top: 0px;
    z-index: 99999;
    /deep/.el-button {
      border: none !important;
      padding: 5px 10px;
      font-size: 12px;
      color: #829199;
    }
    /deep/.el-button:not(.operation) + .el-button {
      margin-left: 0 !important;
    }
    .is-active {
      color: #fff;
      background: rgba(0, 255, 230, 0.14);
      border-radius: 3px;
      border: 1px solid #00ffe6 !important;
    }
  }
}
.nodata {
  width: 100%;
  color: #fff;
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
