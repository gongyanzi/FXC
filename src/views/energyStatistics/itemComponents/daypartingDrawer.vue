<template>
  <iw-drawer class="dayPartingDrawer" @close="handleClose" title="" :visible="visible" size="65%">
    <template slot="header">
      <title-card :titles="checkData.domainName" class="drawer-top-title" :amplify="false" @onDownload="onDownload" />
    </template>
    <template>
      <div class="drawer-content scrollWarrp">
        <!-- <dayparting-top class="drawer-content-top"></dayparting-top> -->
        <div class="drawer-content-top" ref="topContainer">
          <div class="top-card">
            <accumulate-eleConsumption :filterData="filterData" :timeData="timeData" :data="topData.totalEnergy"
               class="top-card-left"></accumulate-eleConsumption>
            <time-card :rightData="topData.subVoList" class="top-card-right"></time-card>
          </div>
          <div class="rankChart">
            <solid-bar-chart v-if="hasData" :grid="grid" :dataZooms="true" :totalLineLabelRotate="1"
                            :showLabel="false" :showLabelHover="false" :chart-data="chartData" :colors="barColors" 
                            class="charts1" :symbolSize="5"/>
            <div v-else class="nodata">暂无数据</div>
          </div>
        </div>
        <div class="bot-table">
          <dayparting-table-detail v-if="visible" :filterData="filterData" :timeData="timeData"  
          :checkData="checkData"  :style="{minHeight:botHeight+ 'px'}"></dayparting-table-detail>
        </div>
      </div>
    </template>
  </iw-drawer>
</template>

<script>
import iwDrawer from "../../../components/iw/iwDrawer.vue"
import TitleCard from "../components/titleCard.vue"
import AccumulateEleConsumption from "./accumulateEleConsumption"
import TimeCard from "./timeCard.vue"
import SolidBarChart from "../../../components/charts/stackSolidBarChart"
import DaypartingTableDetail from "./daypartingTableDetail.vue"
import {mapGetters, mapMutations} from "vuex"
import {screenshotDomToPng} from "utils/exports"
import {COLOR_MAP} from "../js/colorMap"
import http from "http"
import api from "api"
import {isNull} from "lodash"
export default {
  name: "daypartingDrawer",
  components: {
    iwDrawer,
    AccumulateEleConsumption,
    TimeCard,
    SolidBarChart, 
    TitleCard,
    DaypartingTableDetail
  },
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    },
    checkData: {
      type: Object
    },
    visible: Boolean
  },
  data() {
    return {
      hasData: false,
      barColors: [],
      chartData: {
        xList: [],
        yList: []
      },
      grid: {
        bottom: "14%",
        left: "1%",
        right: 10,
        containLabel: true
      },
      botHeight: 0,
      topData: {
        totalEnergy: {value: "", unit: ""},
        subVoList: []
      },
      tableData: []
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
    visible(){
      this.topData = {
        totalEnergy: {value: "", unit: ""},
        subVoList: []
      }
      this.hasData = false
      if(this.visible){
        this.getTopData()
        this.drawData()
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    calcHeight() {
      let board = document.getElementsByClassName("drawer-content")[0]
      this.botHeight = board.offsetHeight - 435
    },
    onDownload() {
      let text = this.filterData.type == 0 ? "年" : this.filterData.type == 1 ? "月" : ""
      let times = typeof this.timeData === "string" ? 
        this.timeData : this.timeData?.[0] + text + "-" + this.timeData?.[1] + text
      let nodeName = this.checkData.domainName == this.getStationInfo.projectName ? "" : " " + this.checkData.domainName
      let title = times + " " + this.getStationInfo.projectName + nodeName + " 分时段用电图表"
      screenshotDomToPng(this.$refs.topContainer, title, {scale: 1.5})
    },
    handleClose(){
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    getTopData(){
      this.cancelRequest(api.queryDaypartDataSummary.url)
      let params = {
        projectId: this.getStationCode,
        ...this.filterData,
        domainCodeList: [this.checkData.domainCode]
      }
      http(api.queryDaypartDataSummary, params).then(res=>{
        this.topData.totalEnergy.value = res.powerConsumption
        this.topData.totalEnergy.unit = res.powerConsumptionUnit
        this.topData.subVoList = res.subVoList
      })
    },
    drawData(){
      this.cancelRequest(api.queryDaypartBarChart.url)
      let params = {
        projectId: this.getStationCode,
        ...this.filterData,
        domainCodeList: [this.checkData.domainCode]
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
      })
    }
  }
}
</script>

<style lang="less" scoped>
.dayPartingDrawer{
  /deep/.iw-drawer-footer{
    display: none;
  }
}
.drawer-top-title{
  /deep/.top_title{
    margin-bottom: 0;
  }
}
.drawer-content{
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow-y: auto;

  &-top{
    flex-shrink: 0;
    padding: 0;
    /deep/.accumulate-box{
      width: 240px;
      .top-info{
        width: calc(100% - 30px);
      }
    }
    height: 435px;
      background: var(--background1stLvContainer);
      overflow: hidden;
      position: relative;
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
        /deep/.value{
          font-size: 30px;
        }
        /deep/.bot-value{
          padding-right: 10px;
        }
        /deep/.time{
          font-size: 12px;
        }
      }
      &-right{
        /deep/.time-card-item{
          padding: 12px;
        }
        /deep/.value{
          font-size: 1.8rem;
        }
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
  }

  .charts1 {
    width: 100%;
    height: 270px;
  }
  
  .bot-table{
    flex: 1;
  }
}

</style>
