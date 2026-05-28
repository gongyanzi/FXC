<template>
  <card-layout title="违规用电统计" @changeDateType="handleDateChange" :isDate="true">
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
          color: "rgba(51,153,255,0.8)",
          highlight: "rgba(51,153,255,0.2)"
        },
        {
          color: "rgba(0,216,195,0.8)",
          highlight: "rgba(0,216,195,0.2)"
        },
        {
          color: "rgba(255,153,51,0.8)",
          highlight: "rgba(255,153,51,0.2) "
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
      http(api.breachElectricCount, {projectId: this.getStationCode, dateType: this.dateType})
        .then(res => {
          if(res.length === 0){
            this.originalData = []
            this.chartData = {}
            this.drawChart()
          }else{
            this.originalData = res || []
            const offHoursCharging = res.map(item => item.offHoursCharging)
            const electricBikeCharging = res.map(item => item.electricBikeCharging)
            const prohibitedAppliance = res.map(item => item.prohibitedAppliance)
            this.chartData.dateList = res.map(item => item.name.length > 5 ?
              item.name.substring(0, 5) + "..." : item.name)
            this.chartData.ymap = [
              {name: "非营业时间充电", data: offHoursCharging},
              {name: "电动自行车充电", data: electricBikeCharging},
              {name: "违禁电器", data: prohibitedAppliance}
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
          left: "center",
          icon: "circle",
          itemHeight: 5,
          itemWidth: 5,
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
