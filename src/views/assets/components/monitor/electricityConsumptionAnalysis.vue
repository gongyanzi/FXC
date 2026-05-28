<template>
  <base-card-layout :title="title" has-chart has-more>
    <template slot="header">
      <div class="mode-group-box">
        <div class="mode-btn-group">
          <div v-for="mode in dateModes" :key="mode.key" :class="{ 'is-active': dateMode === mode.key }"
               class="data-mode" plain size="mini" type="text" @click="changeModeDate(mode)">
            {{ mode.value }}
          </div>
        </div>
        <!-- <el-button-group class="mode-btn-group">
          <el-button v-for="mode in dataModes" :key="mode.key" :class="{ 'is-active': dataMode === mode.key }"
            class="data-mode" plain size="mini" type="text" @click="changeMode(mode)">
            {{ mode.value }}
          </el-button>
        </el-button-group> -->
      </div>
    </template>
    <template slot="content">
      <div class="flexs" id="chartContent">  
        <div v-show="hasData" id="htChart"></div>
        <div class="noData" v-show="!hasData">暂无数据</div>
        <div v-show="dataMode == '2'" class="right-tab-content" >
          <div class="flexone" :style="cssVar">
            <div class="oneInfo">
              <img :src="$loadImg('/icon/electricityAnalysis'+dateMode+'Past.svg')"/>
              <div>
                <span class="boldFont">{{ formatElecLegend(elecData.past) }}
                  <span class="unit" v-if="isEnergy">
                    {{elecData.pastUnit||"kW·h"}}
                  </span>
                  <span class="unit" v-else>{{elecData.lastEnergyUnit||"kW·h"}}</span>
                </span><br>{{ legend.past }}用电
              </div>
            </div>
          </div>
          <div class="flexone" :style="cssVar">
            <div class="oneInfo">
              <img :src="$loadImg('/icon/electricityAnalysis'+dateMode+'Now.svg')"/>
              <div>
                <span class="boldFont">
                  {{ formatElecLegend(elecData.current) }}
                  <span v-if="isEnergy" class="unit">
                    {{elecData.currentUnit||"kW·h"}}
                  </span>
                  <span v-else class="unit">{{elecData.currentEnergyUnit||"kW·h"}}</span>
                </span><br>
                {{ legend.current }}用电
              </div>
            </div>
          </div>
          <div class="flexone" :style="cssVar">
            <div class="oneInfo">
              <img :src="$loadImg('/icon/electricityAnalysis3.svg')"/>
              <div v-if="isEnergy">
                <span :class="{up: isRatioUp, down: isRatioDown}" class="boldFont percent"
                :style="{color:elecData.ratio=='N/A'?'#d92b38':''}">
                    {{ $formatUiValue(elecData.diff) }} 
                    <span class="unit">{{elecData.diffUnit||"kW·h"}}</span> 
                </span>
                <div class="oneInfo-item">
                  {{ legend.percent }}
                  <span :class="{up: isRatioUp, down: isRatioDown}" class="percent ringRatio"
                  :style="{color:elecData.ratio=='N/A'?'#d92b38':''}">
                    {{ elecData.ratio ? elecData.ratio : "--" }}
                  </span>
                  <svg-icon v-if="isRatioDown" icon-class="arrow-desrease" class-name="percent-arrow decrease"/>
                  <svg-icon v-if="isRatioUp" icon-class="arrow-increase" class-name="percent-arrow"/>
                </div>
              </div>
              <div v-else>
                  <span :class="{up: isCompareUp, down: isCompareDown}" class="boldFont percent">
                    {{ $formatUiValue(elecData.diff) }} <span class="unit">{{elecData.diffUnit||"kW·h"}}</span> </span>
                <div class="oneInfo-item">
                  {{ legend.percent }}
                  <span :class="{up: isCompareUp, down: isCompareDown}" class="percent ringRatio">
                    {{ $formatUiValue(elecData.percent) }}
                  </span>
                  <!-- <img v-if="isCompareUp || isCompareDown"
                    :src="$loadImg(isCompareUp ?'/icon/percent-up.svg':'/icon/percent-down.svg')"
                    class="percent-arrow"/> -->
                  <svg-icon v-if="isCompareDown" icon-class="arrow-desrease" class-name="percent-arrow decrease"/>
                  <svg-icon v-if="isCompareUp" icon-class="arrow-increase" class-name="percent-arrow"/>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- <div v-show="dataMode == '1'">
          <div id="pieChart"></div>
          <div class="legend">
            <div class="legendInfo" v-for="(item, index) in pieData" :key="index">
              <span class="legendIcon" :style="{ borderColor: colors[index][1] }"></span>{{ item.name }}<br>
              <span class="boldFont">{{ item.value }}</span>
            </div>
          </div>
        </div> -->
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {isEqual, isNull, indexOf} from "lodash"
import {mapGetters} from "vuex"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getGradientLineSeries, isSinglePoint
} from "../../../../components/charts/chart"
import BaseCardLayout from "./baseCardLayout"
import bus from "../../../../components/common/bus"
import {
  isNdm,
  isNdb,
  isNdw,
  isCabinet,
  isDb,
  isDYDLQ,
  isMiddlePowerCircuit,
  isNdq,
  isIntegratedProtector
} from "../../../../utils/breakers"
import {getTextWidth} from "../../../../utils/text"

const defaultElecData = {current: "", past: "", percent: ""}
const defualtChartData = {
  timeLine: [],
  unit: "kW·h",
  legends: [],
  yList: []
}

export default {
  name: "ElectricityConsumptionAnalysis",
  components: {
    BaseCardLayout
  },
  inject: ["domain"],
  data() {
    return {
      hasData: false,
      dataMode: "2",
      dataModes: [
        {key: "1", value: "分时段"},
        {key: "2", value: "总用电量"}
      ],
      dateMode: "month",
      dateModes: [
        {key: "day", value: "日"},
        {key: "month", value: "月"},
        {key: "year", value: "年"}
      ],
      legends: {
        year: {current: "今年", past: "去年", percent: "同比"},
        month: {current: "本月", past: "上月", percent: "环比"},
        day: {current: "今日", past: "昨日", percent: "环比"}
      },
      colors: [
        ["rgba(54, 133, 255, 0)", "rgba(54, 133, 255, 1)", "rgba(54, 133, 255, 0)"],
        ["rgba(56, 204, 186, 0)", "rgba(56, 204, 186, 1)", "rgba(56, 204, 186, 0)"],
        ["rgba(76, 180, 255, 0)", "rgba(76, 180, 255, 1)", "rgba(76, 180, 255, 0)"],
        ["rgba(156, 214, 255,0)", "rgba(156, 214, 255, 1)", "rgba(156, 214, 255, 0)"]
      ],
      chart: null,
      chartData: {...defualtChartData},
      chartPie: null,
      elecData: {...defaultElecData},
      pieData: [
        {value: 40, name: "尖"},
        {value: 38, name: "峰"},
        {value: 32, name: "平"},
        {value: 30, name: "谷"}
      ],
      chartContent: null
    }
  },
  props: {
    title: {
      type: String
    },
    size: {
      type: Object
    },
    deviceBreakCode: String
  },
  computed: {
    rightTabHeight(){
      return this.chartContent.offsetHeight - 32
    },
    cssVar() {
      const _site = {
        "height": (this.size.height - 128) / 3 + "px"
      }
      return _site
    },
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    legend() {
      return this.legends[this.dateMode]
    },
    isCompareUp() {
      return !isNull(this.elecData.percent) && (this.elecData.percent == "N/A" || 
        (indexOf(this.elecData.percent, "-") < 0 && parseInt(this.elecData.percent) > 0))
    },
    isRatioUp() {
      return parseFloat(this.elecData.ratio) / 100 > 0
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    isDb() {
      return isDb(this.domain.type)
    },
    isDYDLQ() {
      return isDYDLQ(this.domain.type)
    },
    isNdq() {
      return isNdq(this.domain.type)
    },
    isPSTZB(){
      return isIntegratedProtector(this.domain.type)
    },
    isMiddlePowerCircuit(){
      return isMiddlePowerCircuit(this.domain.type)
    },
    isCompareDown() {
      return !isNull(this.elecData.percent) && (this.elecData.percent != "N/A" 
        && (indexOf(this.elecData.percent, "-") >= 0 || parseInt(this.elecData.percent) <= 0))
    },
    isRatioDown() {
      return parseFloat(this.elecData.ratio) / 100 <= 0
    },
    isEnergy(){
      return this.isCabinet || this.isDb || this.isNdq || this.isMiddlePowerCircuit || this.isDYDLQ 
      || isNdm(this.domain.type) || isNdb(this.domain.type) || isNdw(this.domain.type) || this.isPSTZB 
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.chart = this.$echarts.init(document.getElementById("htChart"))
    // this.chartPie = this.$echarts.init(document.getElementById("pieChart"))
    this.chartContent = document.getElementById("chartContent")
    this.resizeChart()
    this.loadChartData()
    // this.drawChartPie()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    refresh() {
      this.loadChartData()
    },
    resizeChart() {
      if (this.chart) {
        this.chart.resize({
          width: this.chartContent.offsetWidth - 235,
          height: this.chartContent.offsetHeight - 0 //- 68
        })
      }
      if (this.chartPie) {
        this.chartPie.resize({
          width: 400,
          height: this.size.height - 68
        })
      }
    },
    formatElecLegend(value) {
      return (value || value === 0) ? value : "--"
    },
    changeMode(mode) {
      this.dataMode = mode.key
      this.drawChart()
    },
    changeModeDate(mode) {
      this.dateMode = mode.key
      this.loadChartData()
    },
    loadChartData() {
      const apiUrl =  this.isEnergy ?
        api.getEnergyStatistical : api.getPDFMonitorEnergyStatics
      let params = {}
      if( this.isEnergy){
        params = {
          breakCode: this.domain.type == "PDG" ? this.deviceBreakCode : this.domain.breakerCode,
          type: this.dateMode == "year" ? "1" : this.dateMode == "month" ? "2" : "3"
        }
      }else{
        params = {
          domainCode: this.domain.code,
          energyType: "electric",
          type: this.dateMode == "year" ? "1" : this.dateMode == "month" ? "2" : "3"
        }
      }
      http(apiUrl, params).then(res => {
        if(this.isEnergy){
          if (res.ylist.length == 0 && res.ylistBefore.length == 0) {
            this.hasData = false
          } else {
            this.hasData = true
          }
          this.chartData = {
            timeLine: res.xlist || [],
            unit: "kW·h",
            legends: [this.legend.past, this.legend.current],
            yList: [res.ylistBefore || [], res.ylist || []]
          }
          this.elecData = {
            current: res.now, 
            currentUnit: res.nowUnit, 
            past: res.before,
            pastUnit: res.beforeUnit, 
            ratio: res.ratio, 
            diff: res.diff,
            diffUnit: res.diffUnit
          }
        }else{
          if (res.ylist.length == 0 && res.ylistBefore.length == 0) {
            this.hasData = false
          } else {
            this.hasData = true
          }
          this.chartData = {
            timeLine: res.xlist || [],
            unit: "kW·h",
            legends: [this.legend.past, this.legend.current],
            yList: [res.ylistBefore || [], res.ylist || []]
          }
          this.elecData = {
            current: res.now, past: res.before, percent: res.ratio, diff: res.diff,
            diffUnit: res.diffUnit, lastEnergyUnit: res.beforeUnit, currentEnergyUnit: res.nowUnit
          }
        }
      }).catch(() => {
        this.chartData = {...defualtChartData}
        this.elecData = {...defaultElecData}
      })
    },
    drawChart() {
      const option = this.getOption()
      this.chart.clear()
      this.chart.setOption(option)
    },
    array2obj(array, key) {
      let resObj = {}
      for (let i = 0; i < array.length; i++) {
        resObj[array[i][key]] = array[i]
      }
      return resObj
    },

    drawChartPie() {
      let that = this
      let value = "22元"
      let objData = this.array2obj(this.pieData, "name")
      const option = {
        legend: {
          orient: "vertical",
          left: "70%",
          top: "center",
          align: "left",
          itemGap: 20,

          icon: "path://M512 0C229.2 0 0 229.2 0 512s229.2 512 512 512 512-229.2 512-512S794.8 0 512 0z m0 608c-53 0-96-43-96-96s43-96 96-96 96 43 96 96-43 96-96 96z",
          formatter: function (name) {
            return "{title|" + name + "}\n{value|" + objData[name].value + "}"
          },
          textStyle: {
            rich: {
              title: {
                fontSize: 14,
                lineHeight: 20,
                color: "rgba(119, 140, 162, 1)"
              },
              value: {
                fontSize: 18,
                lineHeight: 18,
                fontWeight: "bold",
                color: "rgba(34, 34, 34, 1)"
              }
            }
          }
        },
        title: [
          {
            text: "当月占比环形图",
            x: "center",
            y: "5%",
            textStyle: {
              fontSize: 18,
              color: "rgba(119, 140, 162, 1)"
            }
          }, {
            text: "{c|总计}{a|" + value + "}",
            x: "center",
            y: "bottom",
            textStyle: {
              rich: {
                a: {
                  fontSize: 24,
                  color: "rgba(34, 34, 34, 1)"
                },

                c: {
                  fontSize: 14,
                  color: "rgba(119, 140, 162, 1)",
                  padding: [0, 10]
                }
              }
            }
          }],
        toolbox: {
          show: false
        },
        series: [
          {
            name: "Nightingale Chart",
            type: "pie",
            radius: ["20%", "50%"],
            center: ["30%", "50%"],
            roseType: "area",
            labelLine: {
              show: false
            },
            label: {
              show: false,
              position: "center"
            },
            itemStyle: {
              normal: {
                color: function (params) {
                  return that.colors[params.dataIndex][1]
                }
              }
            },
            data: that.pieData
          }
        ]
      }
      this.chartPie.clear()
      this.chartPie.setOption(option)
    },
    getOption() {
      const yAxis = getCommonAxisY(this.chartData.unit, [0, 0, 0, -25])
      yAxis.axisLine.show = false
      const xAxis = getCommonAxisX(this.chartData.timeLine, true, false)
      // xAxis.splitLine.lineStyle.type = 'dotted'
      this.chartData.yList.map((line, index) => {
        const lineConfig = getGradientLineSeries(this.chartData.legends[index], line, ...this.colors[index])
        lineConfig.itemStyle.normal.areaStyle = undefined
        lineConfig.lineStyle = {width: 4}
        return lineConfig
      })
      return {
        xAxis,
        yAxis,
        grid: {
          top: 50,
          bottom: 20,
          left: getTextWidth(this.chartData.unit) + 10,
          right: 30,
          containLabel: true
        },
        legend: {
          icon: "roundRect",
          right: "center",
          top: 10,
          textStyle: {
            color: "#747A7F"
          },
          itemHeight: 3,
          itemWidth: 18
        },
        tooltip: getCommonTooltip(this.chartData.unit),
        series: this.chartData.yList.map((line, index) =>
          this.getLineConfig(this.chartData.legends[index], this.chartData.yList[index], this.colors[index] || []))
      }
    },
    getLineConfig(name, data, colors) {
      return {
        type: this.dataMode == "1" ? "bar" : "line",
        showSymbol: true,
        name,
        data: data?.map((value, i) => {
          const isSingle = isSinglePoint(data?.[i - 1], value, data?.[i + 1])
          const itemStyle = isSingle ? {} : {opacity: 0}
          return {value, symbolSize: 4, itemStyle, emphasis: {itemStyle: {opacity: 1}}}
        }) || [],
        smooth: true,
        itemStyle: {
          normal: {
            color: colors[1],
            lineStyle: {
              width: 2,
              color: {
                type: "linear",
                x: 0,
                y: 1,
                x2: 1,
                y2: 1,
                colorStops: [
                  {offset: 0, color: colors[0]},
                  {offset: 0.25, color: colors[1]},
                  {offset: 0.75, color: colors[1]},
                  {offset: 1, color: colors[2]}
                ],
                globalCoord: true
              }
            },

            areaStyle: {
              opacity: 0.2,
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: colors[1] // 0% 处的颜色
                  },

                  {
                    offset: 1,
                    color: colors[0] // 100% 处的颜色
                  }
                ],
                globalCoord: true // 缺省为 false
              }
            }
          }
        }
      }
    }
  },
  watch: {
    size() {
      this.resizeChart()
    },
    chartData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
    },
    getTheme() {
      this.drawChart()
    }
  }
}

</script>

<style lang="less" scoped>
.data-mode {
  color: var(--fontColorRegular);
  padding: 5px 0px;
  margin: 0 12px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;

  &.is-active {
    color: var(--fontColorTitle);
    // background: var(--themeColorAlpha10Per);
    font-weight: 600;
    border: none;
    border-bottom: 2px solid var(--themeColor);
  }
}

.mode-group-box {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.mode-btn-group {
  display: flex;
  margin-right: 20px;
  text-align: right;
}

.flexs {
  height: 100%;
  display: flex;
  justify-content: space-between;

  #htChart {
    flex: 1;
    height: 100%;
  }

  .noData {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.flexone {
  display: flex;
  width: 228px;
  justify-content: space-between;
  padding: 10px 20px;
  border: 1px solid var(--border);
  // margin: 20px 0;
  margin-right: 0;
  align-items: center;
  border-radius: 8px;
  overflow: hidden;

  .oneInfo {
    flex: 1;
    display: flex;
    align-items: center;
    color: var(--fontColorSecondary);
    line-height: 2rem;

    img {
      margin-right: 16px;
      width: 40px;
    }

    .oneInfo-item {
      display: flex;
      align-items: center;
    }
  }

  img {
    width: 40px;
    height: 40px;
  }
}

.boldFont {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--fontColorRegular);

  .unit {
    font-size: 14px;
  }
}

.percent {
  &.ringRatio {
    margin-left: 5px;
  }

  &.up {
    color: var(--error);
  }

  &.down {
    color: var(--earlyWarnColor);
  }
}

.percent + .percent {
  border-left: 2px dashed rgba(160, 177, 208, 0.6);
  margin-left: 10px;
  padding-left: 10px;
}

// .legend {
//   color: rgba(119, 140, 162, 1);
//   line-height: 2.5rem;
//   margin-left: 30px;

//   .legendInfo {
//     margin: 20px 0;
//   }

//   .legendIcon {
//     display: inline-block;
//     width: 3px;
//     height: 3px;
//     border-radius: 5px;
//     border-width: 3px;
//     border-style: solid;
//     margin-right: 5px;
//   }
// }
.percent-arrow {
  width: 14px !important;
  height: 14px !important;
  margin-left: 6px;
  margin-bottom: 0px;
  color: #D92B38;

  &.decrease {
    color: var(--earlyWarnColor);
  }
}
.right-tab-content{
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  height: 100%;
  padding-top: 20px;
}
</style>
