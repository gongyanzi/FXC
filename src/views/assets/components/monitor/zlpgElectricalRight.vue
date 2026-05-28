<template>
  <base-card-layout :title="title" has-more>
    <template slot="header">
      <div class="title">{{ chartData.value }}{{ chartData.unit }}</div>
    </template>
    <template slot="content">
      <div v-if="noData" class="no-data">暂无数据</div>
      <div v-else id="htChart"></div>
    </template>
  </base-card-layout>
</template>

<script>
import BaseCardLayout from "./baseCardLayout"
// import http from "http"
// import api from "api"
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import {isCabinet} from "../../../../utils/breakers"
import bus from "../../../../components/common/bus"
import {getCommonAxisX, getCommonAxisY, getCommonTooltip} from "components/charts/chart"
import {dataTypeMap} from "./electricalLineChart"

const defualtChartData = {
  timeLine: [],
  unit: "℃",
  legends: [],
  yList: []
}
export default {
  name: "historyTrends",
  components: {
    BaseCardLayout
  },
  inject: ["domain"],
  props: {
    title: {
      type: String
    },
    size: {
      type: Object
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    colors() {
      const colors = [
        ["rgba(56, 204, 186, 0)", "rgba(56, 204, 186, 1)", "rgba(56, 204, 186, 0)"]
      ]
      return colors
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    chartSize() {
      return {
        width: this.size.width - 40,
        height: this.size.height - 68
      }
    },
    noData() {
      return isEmpty(this.chartData)
    }
  },
  data() {
    return {
      dataMode: "",
      dataModes: [],
      labelMap: dataTypeMap,
      unit: "",
      chart: null,
      chartData: {...defualtChartData}
    }
  },
  mounted() {
    this.loadChartData()
    bus.$on("refreshRealTime", this.refresh)
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    refresh() {
      this.loadChartData()
    },
    loadChartData() {
      let res = {
        refUnit: "℃",
        max: 0.0,
        min: 0.0,
        curTemperature: 0.0,
        xlist: [
          "00:00",
          "00:15",
          "00:30",
          "00:45",
          "01:00"
        ],
        ylists: [
          0.0,
          0.0,
          0.0,
          0.0,
          0.0
        ]
      }
      this.chartData = {
        timeLine: res.xlist || [],
        unit: res.refUnit,
        legends: ["温度"],
        yList: [res.ylists || []],
        value: res.curTemperature
      }
      this.chart = this.$echarts.init(document.getElementById("htChart")) 
      const yAxis = getCommonAxisY(this.chartData.unit, [0, 0, 0, -25], true)
      const xAxis = getCommonAxisX(this.chartData.timeLine, false, false)
      const option = {
        xAxis,
        yAxis,
        grid: {
          top: 50,
          bottom: 20,
          left: 50,
          right: 30
        },
        legend: {
          icon: "roundRect",
          right: 30,
          top: 10,
          textStyle: {
            color: "#747A7F"
          },
          itemHeight: 6,
          itemWidth: 18
        },
        tooltip: getCommonTooltip(this.chartData.unit),
        series: this.chartData.yList.map((line, index) =>
          this.getLineConfig(this.chartData.legends[index], this.chartData.yList[index], this.colors[index] || []))
      }
      this.chart.setOption(option, true)
      // http(api.getZYPTemperature, {
      //   domainCode: this.domain.code,
      //   stationCode: this.getStationCode
      // }).then(res => {
      //   this.chartData = {
      //     timeLine: res.xlist || [],
      //     unit: res.refUnit,
      //     legends: ["温度"],
      //     yList: [res.ylists || []],
      //     value: res.curTemperature
      //   }
      //   this.chart = this.$echarts.init(document.getElementById("htChart"))
      //   this.drawChart()
      // })
    },
    drawChart() {
      const option = this.getOption()
      // this.chart.clear()
      this.chart.setOption(option, true)
    },
    getOption() {
      const yAxis = getCommonAxisY(this.chartData.unit, [0, 0, 0, -25], true)
      const xAxis = getCommonAxisX(this.chartData.timeLine, false, false)
      return {
        xAxis,
        yAxis,
        grid: {
          top: 50,
          bottom: 20,
          left: 50,
          right: 30
        },
        legend: {
          icon: "roundRect",
          right: 30,
          top: 10,
          textStyle: {
            color: "#747A7F"
          },
          itemHeight: 6,
          itemWidth: 18
        },
        tooltip: getCommonTooltip(this.chartData.unit),
        series: this.chartData.yList.map((line, index) =>
          this.getLineConfig(this.chartData.legends[index], this.chartData.yList[index], this.colors[index] || []))
      }
    },
    getLineConfig(name, data, colors) {
      return {
        type: "line",
        showSymbol: false,
        name,
        data,
        smooth: true,
        // smooth: true,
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
  }
}
</script>

<style lang="less" scoped>
.no-data {
  color: #a5a7aa;
  font-size: 14px;
  line-height: 279px;
  text-align: center;
}

#htChart {
  width: 100%;
  height: 100%;
  position: relative;
}

.title {
  width: 70%;
  text-align: left;
  color: var(--secondary-text);

  span {
    margin-left: 10px;
    color: var(--fontColorRegular);
  }
}

/deep/ .card-title-wrapper {
  color: var(--secondary-text);
}
</style>
