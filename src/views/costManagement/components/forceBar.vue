<template>
  <div class="ele-income-bar">
    <solid-bar-chart v-if="forceElectricObj?.histogram?.xnames?.length" :custom-option="customOption"
      :y-axis="axisY" :colors="barColors" ref="myChart" :chart-data="chartData" class="bar-chart" 
      :draw-shadow="false" :doubleYaxis="true" show-legend :x-axis="xAxis" :bar-gap="4" :showLabel="true" 
      :forceBarWidth="forceBarWidth"/>
    <span v-else class="nodata">暂无数据</span>
  </div>
</template>

<script>
import {getCommonAxisX, getDataZoom} from "components/charts/chart"
import SolidBarChart from "components/charts/solidBarChart.vue"
import {hexToRgba} from "utils"
import {getCommonAxisY} from "view/energyMag/js/chart"
import {mapGetters} from "vuex"
export default {
  name: "forceBar",
  components: {
    SolidBarChart
  },
  props: {
    forceBarWidth: String,
    forceElectricObj: Object
  },
  data() {
    return {
      // axisY: [],
      barColors: [
        ["rgba(245, 108, 108, 0.46)", "rgba(245, 108, 108, 1)",
          "rgba(245, 108, 108, 0.8)", "rgba(245, 108, 108, 1)", "rgba(245, 108, 108, 0.7)"],
        ["rgba(0, 216, 195, 0.46)", "rgba(78,225,210,1)", 
          "rgba(0, 216, 195, 0.8)", "rgba(38,191,166,1)", "rgba(150,242,227,1)"]
      ]
    }
  },
  // watch: {
  //   forceElectricObj: {
  //     deep: true,
  //     immediate: true,
  //     handler(val){
  //       this.axisY = [{...getCommonAxisY(val.histogram.ylist[0].powerUnit), position: "left"}, 
  //         {...getCommonAxisY(""), position: "right"}]
  //     }
  //   }
  // },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    customOption() {
      return {
        legend: {left: "center"},
        grid: {
          top: 60,
          bottom: this.dataZoom ? 35 : 10,
          left: 30,
          right: 30,
          containLabel: true
        },
        dataZoom: this.dataZoom
      }
    },
    dataZoom() {
      // 监听theme触发图表更新
      // eslint-disable-next-line no-unused-vars
      const theme = this.getTheme
      const pageSize = 12
      if (pageSize && this.chartData?.xList?.length > pageSize) {
        const end = (pageSize / this.chartData.xList.length) * 100
        return getDataZoom(end)
      }
      return undefined
    },
    axisY() {
      // 监听theme触发图表更新
      // eslint-disable-next-line no-unused-vars
      const theme = this.getTheme
      return [{...getCommonAxisY(this.forceElectricObj.histogram.ylist[0].powerUnit), position: "left"}, 
        {...getCommonAxisY(""), position: "right"}]
    },
    xAxis() {
      // 监听theme触发图表更新
      // eslint-disable-next-line no-unused-vars
      const theme = this.getTheme
      const borderColor = document.documentElement.style.getPropertyValue("--border")
      const splitLine = {
        show: true,
        lineStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {offset: 0, color: hexToRgba(borderColor, 0)},
              {offset: 1, color: hexToRgba(borderColor, 1)}
            ],
            globalCoord: true // 缺省为 false
          }
        }
      }
      const xAxis = {...getCommonAxisX(this.chartData?.xList, true), splitLine}
      xAxis.axisLabel.margin = 12
      xAxis.axisPointer.type = "shadow"
      return xAxis
    },
    chartData() {
      const yList = [
        this.forceElectricObj.histogram.ylist[0].power?.map(data => ({value: data, tooltipValue: (data ?? "--")})),
        this.forceElectricObj.histogram.ylist[0].average?.map(data => ({value: data, tooltipValue: (data ?? "--")}))
      ]
      return {
        // xList: this.timeList,
        xList: this.forceElectricObj.histogram.xnames,
        yList,
        legend: {
          left: "center",
          itemHeight: 14,
          itemWidth: 14
        },
        legends: ["无功罚款", "平均功率因数"],
        series: {
          label: {
            normal: {
              show: true
            }
          }
        },
        unit: ""
      }
    }
  },
  methods: {
    legendChanged(params){
      this.axisY = []
      if (params["无功罚款"]) {
        this.axisY = [{...getCommonAxisY(this.forceElectricObj.histogram.ylist[0].powerUnit), position: "left"}, 
          {...getCommonAxisY(""), position: "right"}]
      }else{
        this.axisY = [{...getCommonAxisY(""), position: "left"}, 
          {...getCommonAxisY(""), position: "right"}]
      }
    }
  }
}
</script>

<style lang="less" scoped>
.ele-income-bar {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
  height: 100%;

  .bar-chart {
    width: 100%;
    height: 100%;
  }

  .nodata {
    color: var(--fontColorSecondary);
    font-size: 16px;
    margin: auto;
  }
}
</style>
