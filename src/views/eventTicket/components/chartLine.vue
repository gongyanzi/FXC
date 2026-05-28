<template>
  <div class="chartLine">
    <div :id="'envChart' + i" ref="chart" class="chart" v-show="isChart"></div>
    <div class="nodate" v-show="!isChart">暂无数据</div>
  </div>
</template>

<script>
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getLineSeries
} from "@/components/charts/chart"
import {mapGetters} from "vuex"
import {forEach, isEmpty} from "lodash"

export default {
  data(){
    return {
      colorsLine: [
        ["rgba(0, 216, 195,0)", "#00D8C3"],
        ["rgba(209, 230, 15,0)", "#D1E60F"],
        ["rgba(103, 219, 255,0)", "#F2A230"],
        ["rgba(184, 35, 245,0)", "#D92B38"],
        ["rgba(0, 128, 255, 0)", "#00CC00"],
        ["rgba(245, 166, 35,0)", "#0080FF"],
        ["rgba(184, 35, 245,0)", "#5252CC"],
        ["rgba(184, 35, 245,0)", "#002BFF"],
        ["rgba(94, 214, 200,0)", "#BB33FF"],
        ["rgba(255, 102, 18,0)", "#FF6699"],
        ["rgba(103, 219, 255,0)", "#5DB9FF"],
        ["rgba(184, 35, 245,0)", "#52EBD1"],
        ["rgba(0, 128, 255, 0)", "#98B8D9"],
        ["rgba(245, 166, 35,0)", "#D9B500"],
        ["rgba(184, 35, 245,0)", "#B2BFFF"],
        ["rgba(184, 35, 245,0)", "#2BD680"],
        ["rgba(0, 216, 195,0)", "#00D8C3"],
        ["rgba(209, 230, 15,0)", "#D1E60F"],
        ["rgba(103, 219, 255,0)", "#F2A230"],
        ["rgba(184, 35, 245,0)", "#D92B38"],
        ["rgba(0, 128, 255, 0)", "#00CC00"],
        ["rgba(245, 166, 35,0)", "#0080FF"],
        ["rgba(184, 35, 245,0)", "#5252CC"],
        ["rgba(184, 35, 245,0)", "#002BFF"],
        ["rgba(94, 214, 200,0)", "#BB33FF"],
        ["rgba(255, 102, 18,0)", "#FF6699"],
        ["rgba(103, 219, 255,0)", "#5DB9FF"],
        ["rgba(184, 35, 245,0)", "#52EBD1"]
      ],
      isChart: true
    }
  },
  props: {
    chartData: Object,
    i: Number
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    getTheme() {
      this.drawChart(this.chartData)
    },
    chartData: {
      deep: true,
      handler(){
        this.isChart = false
        this.drawChart(this.chartData)
      }
    }
  },
  created() {
    this.drawChart(this.chartData)
  },
  methods: {
    drawChart(res) {
      console.log("chartData", res?.ylist)
      if(!isEmpty(res?.ylist)){
        const option = {
          xAxis: getCommonAxisX(res.xlist || [], true, true),
          yAxis: getCommonAxisY(res.unit || ""),
          grid: {
            top: "30",
            bottom: "44",
            left: "28",
            right: "28",
            containLabel: true
          },
          legend: {
            width: "80%",
            itemWidth: 8,
            type: "scroll",
            itemHeight: 8,
            pageIconSize: "14",
            orient: "horizontal",
            icon: "circle",
            textStyle: {
              padding: [1, 0, 1, 1],
              color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
              fontSize: 14
            }
          },
          dataZoom: getDataZoom(),
          tooltip: {
            ...getCommonTooltip(res.unit || ""),
            confine: true,
            enterable: true //允许鼠标进入提示框浮层中，默认为false
            
          },
          series: this.getSeries(res.ylist)
        }
        this.$nextTick(() => {
          this.$echarts.init(this.$refs.chart).clear()
          this.$echarts.init(this.$refs.chart).setOption(option)
        })
        this.isChart = true
      }else{
        this.isChart = false
        return []
      }
    },
    getSeries(yList) {
      const arr = []
      forEach(yList, (line, index) => {
        arr.push({
          ...getLineSeries(index, line || [], this.colorsLine[index], "circle", index + 1),
          smooth: true,
          z: index + 1
        })
      })
      return arr
    }
  }
}
</script>

<style lang="less" scoped>
.nodate{
    display: flex;
    justify-content: center;
    align-items: center;
    line-height: 220px;
}
.chart{
    width: 100%;
    height: 100%;
}
</style>
