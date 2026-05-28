<template>
  <div class="top-chart"  ref="topContainer">
    <title-card class="top-title" titles="分时段用电" :amplify="false" @onDownload="onDownload" />
    <div v-loading="loading">
      <div class="top-card">
        <accumulate-eleConsumption :filterData="filterData" :timeData="timeData" :data="topData.totalEnergy" 
          class="top-card-left"></accumulate-eleConsumption>
        <TimeCard :rightData="topData.subVoList"></TimeCard>
      </div>
      <div class="rankChart">
        <solid-bar-chart v-if="hasData" :grid="grid" :dataZooms="true" :totalLineLabelRotate="1"
          :showLabel="false" :showLabelHover="false" :chart-data="chartData" :colors="barColors" 
          class="charts1" :symbolSize="5"/>
        <div v-else class="nodata">暂无数据</div>
      </div>
    </div>
  </div>
</template>

<script>
import AccumulateEleConsumption from "./accumulateEleConsumption"
import TimeCard from "./timeCard.vue"
import SolidBarChart from "../../../components/charts/stackSolidBarChart"
import {mapGetters, mapMutations} from "vuex"
import TitleCard from "../components/titleCard.vue"
import {screenshotDomToPng} from "utils/exports"
import {COLOR_MAP} from "../js/colorMap"
import http from "http"
import api from "api"
import {isNull} from "lodash"
export default {
  name: "daypartingTop",
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    }
  },
  components: {
    AccumulateEleConsumption,
    TimeCard,
    SolidBarChart,
    TitleCard
  },
  data() {
    return {
      hasData: false,
      barColors: [
      ],
      chartData: {
        xList: [],
        yList: []
      },
      grid: {
        bottom: "14%",
        left: "3%",
        right: 10,
        containLabel: true
      },
      topData: {
        totalEnergy: {value: "", unit: ""},
        subVoList: []
      },
      loading: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"])
  },
  mounted () {
  },
  watch: {
    getTheme() {
      this.drawData()
    },
    filterData: {
      deep: true,
      handler(){
        this.topData = {
          totalEnergy: {value: "", unit: ""},
          subVoList: []
        }
        this.hasData = false
        if (this.filterData.startTimeStr && this.filterData.endTimeStr && this.filterData.domainCodeList?.length > 0) {
          this.loading = true
          this.getTopData()
          this.drawData()
        }else if(this.filterData.hasError){
          this.loading = false
        }
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    onDownload() {
      let text = this.filterData.type == 0 ? "年" : this.filterData.type == 1 ? "月" : ""
      let times = typeof this.timeData === "string" ? this.timeData : 
        this.timeData?.[0] + text + "-" + this.timeData?.[1] + text
      let title = times + " " + this.getStationInfo.projectName + "分时段用电图表"
      screenshotDomToPng(this.$refs.topContainer, title, {scale: 1.5})
    },
    getTopData(){
      this.cancelRequest(api.queryDaypartDataSummary.url)
      let params = {
        projectId: this.getStationCode,
        ...this.filterData
      }
      http(api.queryDaypartDataSummary, params).then(res=>{
        this.topData.totalEnergy.value = res.powerConsumption
        this.topData.totalEnergy.unit = res.powerConsumptionUnit
        this.topData.subVoList = res.subVoList
      }).finally(()=>{
        this.loading = false
      })
    },
    drawData(){
      this.cancelRequest(api.queryDaypartBarChart.url)
      let params = {
        projectId: this.getStationCode,
        ...this.filterData
      }
      http(api.queryDaypartBarChart, params).then(res=>{
        const yList = []
        const legends = [] 
        const barColorsList = []
        const yaxisData = res.yaxis
        const result = []
        yaxisData.forEach(item=>{
          yList.push(item.data)
          legends.push(COLOR_MAP[item.type].nameLegend)
          barColorsList.push(COLOR_MAP[item.type].colorList)
          result.push(item.data.every(x => isNull(x)))
        })
        if (yList.length > 0) {
          result.every((x) => x == true) ? this.hasData = false : this.hasData = true
        } else {
          this.hasData = false
        }
        this.barColors = barColorsList
        this.chartData = {
          xList: res.xaxis,
          yList,
          legends,
          "totalName": "总发电量",
          "unit": "kW·h",
          "drawTotalLine": true,
          "drawTotalLineColor": this.getTheme == "white" ?
            document.documentElement.style.getPropertyValue("--lineBorder") :
            document.documentElement.style.getPropertyValue("--backgroundotherTransparent40"),
          "drawTotalTextColor": document.documentElement.style.getPropertyValue("--fontColorTitle"),
          "axisLine": {
            "show": true,
            "lineStyle": {
              "color": document.documentElement.style.getPropertyValue("--fontColorTitle")
            }
          },
          "legend": {
            "left": "center",
            "itemHeight": 12,
            "itemWidth": 14
          }
        }
      }).catch(()=>{
        this.hasData = false
      }).finally(()=>{
        this.loading = false 
      })
    }
  }
}
</script>

<style lang="less" scoped>
.top-chart {
  height: 480px;
  background: var(--background1stLvContainer);
  padding: 16px;
  overflow: hidden;
  position: relative;
  border-radius: 8px;
  div{
    background: var(--background1stLvContainer);
  }
}
.top-chart-title {
  font-size: 18px;
  line-height: 18px;
  font-weight: bold;
  color: var(--fontColorTitle);
  margin-bottom: 16px;
}
.top-card{
  display: flex;
  justify-content: space-between;
  align-items: center;
  &-left{
    margin-right: 16px;
  }
}
.rankChart {
  display: flex;
  margin-top: 16px;

  .nodata {
    width: 100%;
    line-height: 265px;
    text-align: center;
    color: var(--fontColorDisabled);
    font-size: 12px;
  }

  .chartFilter {
    margin-right: 16px;

    .domainNames {
      background: var(--backgroundWhole);
      border: 1px solid var(--backgroundWhole);
      width: 84px;
      height: 40px;
      line-height: 40px;
      text-align: center;
      color: var(--fontColorRegular);
      font-size: 16px;
      border-radius: 4px;
      margin-top: 13px;
      cursor: pointer;
    }

    .act {
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
      background: var(--themeColorAlpha10Per);
    }
  }
}
.charts1 {
  width: 100%;
  height: 270px;
}
.top-title{
  /deep/.top_title{
    margin-bottom: 0px;
    line-height: 30px;
    height: 30px;
    padding-bottom: 16px;
  }
}
</style>
