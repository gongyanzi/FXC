<template>
  <card-layout title="电气预警统计" @changeDateType="handleDateChange" :isDate="true">
    <div class="ele-fault-summary">
      <div ref="barChart" v-show="originalData.length > 0" class="chart" :style="{height: '100%'}"></div>
      <span class="nodata" v-show="originalData.length === 0">暂无数据</span>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {
  getCommonAxisX,
  getCommonAxisY,
  getDataZoom,
  defaultLegendsOption,
  getCommonTooltip
} from "components/charts/chart"
import cardLayout from "./cardLayout"

export default {
  name: "electricFaultSummary",
  components: {
    cardLayout
  },
  data() {
    return {
      dateType: "",
      barColors: [
        {
          color: "rgba(0,216,195,0.8)",
          highlight: "rgba(0,216,195,0.2)"
        },
        {          
          color: "rgba(41,204,41,0.8)",
          highlight: "rgba(41,204,41,0.2)"
        },
        {
          color: "rgba(255,153,51,0.8)",
          highlight: "rgba(255,153,51,0.2) "
        },
        {
          color: "rgba(51,153,255,0.8)",
          highlight: "rgba(51,153,255,0.2)"
        },
        {          
          color: "rgba(153,102,255,0.8)",
          highlight: "rgba(153,102,255,0.2)"
        },
        {
          color: "rgba(122, 163, 204, 0.8)",
          highlight: "rgba(122, 163, 204, 0.2)"
        },
        {
          color: "rgba(255, 51, 85, 0.8)",
          highlight: "rgba(255, 51, 85, 0.2)"
        },
        {          
          color: "rgba(255, 64, 244, 0.8)",
          highlight: "rgba(255, 64, 244, 0.2)"
        }
      ],
      originalData: [],
      chartData: {}
    }
  },
  mounted() {
    this.loadData()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"])
  },
  watch: {
    getTheme() {
      this.drawChart()
    }
  },
  methods: {
    handleDateChange(type) {
      this.dateType = type
      this.loadData()
    },
    loadData() {
      http(api.electricalOverLimitCount, {projectId: this.getStationCode, dateType: this.dateType})
        .then(res => {
          if(res.length === 0){
            this.originalData = []
            this.chartData = {}
            this.drawChart()
          }else{
            this.originalData = res || []
            const overTemperature = res.map(item => item.overTemperature)
            const overVoltage = res.map(item => item.overVoltage)
            const underVoltage = res.map(item => item.underVoltage)
            const overload = res.map(item => item.overload)
            const overPower = res.map(item => item.overPower)
            const leakageCurrent = res.map(item => item.leakageCurrent)
            const voltageImbalance = res.map(item => item.voltageImbalance)
            const currentImbalance = res.map(item => item.currentImbalance)
            this.chartData.dateList = res.map(item => item.name.length > 5 ?
              item.name.substring(0, 5) + "..." : item.name)
            this.chartData.ymap = [
              {name: "过温", data: overTemperature},
              {name: "过压", data: overVoltage},
              {name: "欠压", data: underVoltage},
              {name: "过载", data: overload},
              {name: "过功率", data: overPower},
              {name: "漏电", data: leakageCurrent},
              {name: "电压不平衡", data: voltageImbalance},
              {name: "电流不平衡", data: currentImbalance}
            ]
            this.drawChart() 
          }
        })
    },
    drawChart(){
      let legend = []
      let series = []
      for(let i in this.chartData?.ymap){
        legend.push(this.chartData.ymap[i].name)
      }
      this.chartData.ymap.forEach((item, index) => {
        series.push({
          name: item.name,
          type: "bar",
          stack: "total",
          label: {
            show: false
          },
          itemStyle: {
            borderRadius: [4, 4, 4, 4],
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: this.barColors[index].color // 0%处的颜色
                },
                {
                  offset: 1,
                  color: this.barColors[index].highlight // 100%处的颜色
                }
              ],
              global: false
            }
          },
          barWidth: 10,
          // emphasis: {
          //   focus: "series"
          // },
          data: item.data
        })
      })
      let option = {
        legend: { 
          ...defaultLegendsOption(),
          type: "scroll",
          orient: "horizontal",
          pageIconSize: "10",
          pageIconColor: this.getTheme === "white" ? "#26BFA6" : "rgba(0, 255, 230, 1)",
          pageIconInactiveColor: this.getTheme === "white" ? "#B6BBBF" : "rgba(13, 95, 89, 1)",
          pageTextStyle: {
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
          },
          left: "center",
          icon: "circle",
          itemHeight: 6,
          itemWidth: 6,
          textStyle: {
            lineHeight: 16,
            fontSize: 12,
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
          },
          selectedMode: true,
          data: legend
        },
        grid: {
          left: "2%",
          right: "2%",
          bottom: "15%",
          top: "30%",
          containLabel: true
        },
        dataZoom: getDataZoom(),
        xAxis: getCommonAxisX(this.chartData.dateList, false),
        yAxis: getCommonAxisY("次", [0, 8, 0, -25], true, "right", false),
        tooltip: getCommonTooltip("次"),
        series: series
      }
      this.$nextTick(()=>{
        this.chart = this.$echarts.init(this.$refs.barChart)
        this.chart.setOption(option)
      })
    }
  }
}
</script>

<style scoped lang="less">
.ele-fault-summary {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;

  .chart {
    width: 100%;
    height: 100%;
  }
}
.nodata {
  margin: auto;
  font-size: 14px;
  color: #C9CDD4;
}
</style>
