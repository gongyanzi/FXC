<template>
  <div class="rankLayout" v-loading="loading">
    <title-card :titles="'分项'+(filterData.energyName?'用'+filterData.energyName:'')+'趋势'" @onDownload="onDownload" @amplifys="amplifys">
      <template slot="amplify">
        <title-card :titles="'分项'+(filterData.energyName?'用'+filterData.energyName:'')+'趋势'" :downLoad="false" :amplify="false"></title-card>
        <div class="rankChart">
          <solid-bar-chart v-if="hasData" :grid="grid" :dataZooms="true" :align="'left'" :totalLineLabelRotate="0" :showLabel="true" :showLine="false" :chart-data="barCharts" :colors="barColors" class="charts2" />
          <div v-else class="nodata">暂无数据</div>
        </div>
      </template>
    </title-card>
    <div class="rankChart" ref="suibiandeqiming">
      <solid-bar-chart v-if="hasData" :grid="grid" :dataZooms="true" :align="'left'" :totalLineLabelRotate="0" :showLabel="true" :showLine="false" :chart-data="barCharts" :colors="barColors" class="charts1" />
      <div v-else class="nodata">暂无数据</div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {isNull} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {screenshotDomToPng} from "utils/exports"
import SolidBarChart from "../../../components/charts/stackSolidBarChart"
import titleCard from "../components/titleCard"

export default {
  props: {
    filterData: {},
    timeData: []
  },
  data() {
    return {
      hasData: false,
      barColors: [
        ["#52EBD1", "#B4F7E8", "#00D8C3"],
        ["#5DB9FF", "#8BD1FF", "#33BBFF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#888EE0", "#A6ADEB", "#6D6DD9"],
        ["#004D0A", "#006C0B", "#008C09"],
        ["#FF9933", "#FFB157", "#FFAB23"],
        ["#8C40FF", "#BD83FF", "#D2A5FF"],
        ["#793406", "#A65111", "#D27320"],
        ["#4D7CFE", "#4DA9FF", "#5DB9FF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#B61B2B", "#D92B38", "#E14C51"],
        ["#003079", "#0048A6", "#0062D2"],
        ["#4D000F", "#4D000F", "#4D1C00"],
        ["#6628D2", "#BD83FF", "#E5C6FF"],
        ["#52EBD1", "#B4F7E8", "#00D8C3"],
        ["#5DB9FF", "#8BD1FF", "#33BBFF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#888EE0", "#A6ADEB", "#6D6DD9"],
        ["#004D0A", "#006C0B", "#008C09"],
        ["#FF9933", "#FFB157", "#FFAB23"],
        ["#8C40FF", "#BD83FF", "#D2A5FF"],
        ["#793406", "#A65111", "#D27320"],
        ["#4D7CFE", "#4DA9FF", "#5DB9FF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#B61B2B", "#D92B38", "#E14C51"],
        ["#003079", "#0048A6", "#0062D2"],
        ["#4D000F", "#4D000F", "#4D1C00"],
        ["#52EBD1", "#B4F7E8", "#00D8C3"],
        ["#5DB9FF", "#8BD1FF", "#33BBFF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#888EE0", "#A6ADEB", "#6D6DD9"],
        ["#004D0A", "#006C0B", "#008C09"],
        ["#FF9933", "#FFB157", "#FFAB23"],
        ["#8C40FF", "#BD83FF", "#D2A5FF"],
        ["#793406", "#A65111", "#D27320"],
        ["#4D7CFE", "#4DA9FF", "#5DB9FF"],
        ["#F7CA77", "#FADC9C", "#FFBB33"],
        ["#B61B2B", "#D92B38", "#E14C51"],
        ["#003079", "#0048A6", "#0062D2"],
        ["#4D000F", "#4D000F", "#4D1C00"],
        ["#6628D2", "#BD83FF", "#E5C6FF"]
      ],
      barCharts: {},
      showLegend: {},
      grid: {
        top: 50,
        bottom: 30,
        left: 20,
        right: 10,
        containLabel: true
      },
      loading: true
    }
  },
  components: {
    titleCard,
    SolidBarChart
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationInfo"])
  },
  watch: {
    filterData: {
      deep: true,
      handler() {
        this.hasData = false
        if (this.time !== null) {
          clearTimeout(this.time)
        }
        this.time = setTimeout(() => {
          if (this.filterData.snList?.length > 0 && this.filterData.startTimeStr && this.filterData.endTimeStr
            && this.filterData.energyId && this.filterData.domainCodes.length > 0 && this.filterData.snList.length > 0) {
            if (this.time !== null) {
              clearTimeout(this.time)
            }
            this.searchChart()

          } else if (this.filterData.hasError) {
            this.loading = false
          } else {
            this.cancelRequest(api.querySubTrend.url)
          }
        }, 300)
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    searchChart() {
      this.cancelRequest(api.querySubTrend.url)
      let params = {
        ...this.filterData
      }
      this.loading = true
      http(api.querySubTrend, params).then((res) => {
        if (res.ymap && JSON.stringify(res.ymap) != "{}") {
          this.dataRsert(res)
        } else {
          this.barCharts.xList = res.xlist
        }
        this.drawChart(res)
        this.loading = false
      }).finally(() => {
        this.loading = false
      })

    },
    amplifys() {
      this.drawChart()
    },
    onDownload() {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      let title = times + this.getStationInfo.projectName + "分项用" + this.filterData?.energyName + "趋势"
      screenshotDomToPng(this.$refs.suibiandeqiming, title, {scale: 1.5})
    },
    drawChart(res) {
      let arrLegends = []
      let yList = []
      let totalNameStr = ""
      if (res?.yaxis) {
        res.yaxis.forEach(element => {
          arrLegends.push(element.energySubName)
          yList.push(element.data)
        })
        const result = []
        yList.forEach(ele => {
          result.push(ele.every(x => isNull(x)))
        })
        if (yList.length > 0) {
          result.every((x) => x == true) ? this.hasData = false : this.hasData = true
        } else {
          this.hasData = false
        }
        this.barCharts = {
          xList: res.xaxis,
          yList: yList,
          legends: arrLegends,
          totalName: totalNameStr,
          unit: this.filterData.unit,
          showLabel: false,
          // axisLine: {show: true, lineStyle: {color: document.documentElement.style.getPropertyValue("--border")}},
          legend: {
            left: "8%",
            top: "0",
            itemWidth: 14,
            type: "scroll",
            itemHeight: 14,
            pageIconSize: "9",
            symbolSize: 12,
            pageIconColor: "#26BFA6",
            pageIconInactiveColor: this.getTheme === "white" ? "#B6BBBF" : "rgba(13, 95, 89, 1)",
            pageTextStyle: {
              color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
            },
            textStyle: {
              color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
            }
          },
          nameTextPadding: this.filterData?.energyName == "电" ? [0, 8, 15, -28] : [0, 8, 15, -5]
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
.rankLayout {
  border-radius: 8px;
  background: var(--background1stLvContainer);
  padding: 16px;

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
  display: flex;

  .nodata {
    width: 100%;
    line-height: 260px;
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
