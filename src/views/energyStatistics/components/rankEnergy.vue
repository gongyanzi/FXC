<template>
  <div class="rankLayout">
    <title-card :titles="'用能排行榜TOP10'" @onDownload="onDownload" @amplifys="amplifys"
                style="padding: 16px 16px 0;">
      <template slot="amplify">
        <title-card :titles="'用能排行榜TOP10'" :downLoad="false" :amplify="false"></title-card>
        <div class="rankChart">
          <solid-bar-chart v-if="hasData" :totalLineLabelRotate="0" :showLabel="true" :showLine="false"
                           :chart-data="chartDate" :colors="barColors" class="charts2" ref="chart2"/>
          <div v-else class="nodata">暂无数据</div>
        </div>
      </template>
    </title-card>
    <div class="rankChart" ref="suibiandeqiming" v-loading="loading">
      <div class="chartFilter">
        <div class="domainNames" :class="domainAct == item?.key ? 'act' : ''" v-for="item in domainTypes"
             :key="item?.key" @click="changeEnergyType(item)">{{ item.name }}
        </div>
      </div>
      <solid-bar-chart v-if="hasData" :totalLineLabelRotate="0" :showLabel="true" :showLine="false"
                       :chart-data="chartDate" :colors="barColors" class="charts1" :custom-option="barOption"
                       :totalLineLabelOffset="[0,0]"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </div>
</template>
<script>
import titleCard from "./titleCard"
import SolidBarChart from "../../../components/charts/stackSolidBarChart"
import {mapGetters} from "vuex"
import {screenshotDomToPng} from "utils/exports"

export default {
  props: {
    rank: {},
    timeData: [],
    energyList: {
      type: Array,
      default: () => []
    },
    loading: {type: Boolean, default: false}
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"])
  },
  data() {
    return {
      hasData: false,
      barColors: [
        ["#52EBD1", "#B4F7E8", "#00D8C3"],
        ["#5DB9FF", "#8BD1FF", "#33BBFF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#888EE0", "#A6ADEB", "#6D6DD9"]
      ],
      chartDate: {},
      dataCharts: {},
      domainAct: "",
      domainTypes: [],
      barOption: {
        grid: {left: 38},
        xAxis: {axisLabel: {interval: 0, width: 65}}
      }
    }
  },
  components: {
    titleCard,
    SolidBarChart
  },
  watch: {
    rank: {
      deep: true,
      handler() {
        this.hasData = false
        let eLists = JSON.parse(JSON.stringify(this.energyList))
        for (let i in eLists) {
          if (eLists[i].name.indexOf("综合能耗") >= 0) {
            eLists[i].name = "综合"
          }
        }
        this.domainTypes = eLists
        this.domainAct = this.energyList[0]?.key
        this.$nextTick(() => {
          this.dataCharts = this.rank[this.domainAct + "Rank"]
          this.drawChart(this.dataCharts)
        })

      }
    }
  },
  methods: {
    changeEnergyType(item) {
      let obj = {}
      this.domainAct = item?.key
      obj = this.rank[this.domainAct + "Rank"]
      this.dataCharts = obj
      this.drawChart(this.dataCharts)

    },
    amplifys() {
      this.drawChart(this.dataCharts)
    },
    onDownload() {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      let title = times + this.getStationInfo.projectName + "用能排行榜Top10图表"
      screenshotDomToPng(this.$refs.suibiandeqiming, title, {scale: 1.5})
    },
    drawChart(res) {
      let yList = []
      let arrLegends = []
      if (this.domainAct == "comprehensive") {
        if (res?.ordinate) {
          res.ordinate.forEach(element => {
            yList.push(element.ordinate)
            arrLegends.push(element.typeName)
          })
        }
      } else {
        if (res?.ordinate) {
          yList = [res.ordinate]
          this.domainTypes.forEach(element => {
            if (element?.key == this.domainAct) {
              arrLegends.push(element.name)
            }
          })
        }
      }

      if (yList.length > 0) {
        this.hasData = true
      } else {
        this.hasData = false
      }
      this.chartDate = {
        xList: res?.abscissa,
        yList: yList,
        legends: arrLegends,
        unit: res?.units,
        drawTotalLine: false,
        // axisLine: {show: true, lineStyle: {color: document.documentElement.style.getPropertyValue("--border")}},
        legend: {
          left: "center",
          itemHeight: 14,
          itemWidth: 14
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
.rankLayout {
  width: calc(100% - 40px);
  margin-left: 40px;
  border-radius: 8px;
  height: 100%;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);

  .top_title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 3px;

    .tTit {
      font-size: 18px;
      line-height: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
    }

    .oper {
      display: flex;

      .operIcon {
        width: 16px;
        height: 16px;
        margin-left: 24px;
        cursor: pointer;
      }
    }
  }
}

.rankChart {
  background: var(--background1stLvContainer);
  display: flex;
  padding: 0 16px 16px;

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

    .domainNames:hover {
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
      background: var(--themeColorAlpha10Per);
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
  height: 260px;
}

.charts2 {
  width: 850px;
  height: 260px;
}

/deep/ .el-dialog__header {
  padding: 23px 20px;
}
</style>
