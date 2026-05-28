<template>
  <div class="overview">
    <div class="overview_top">
      <div class="overview_top_left" ref="topTotalFee">
        <div class="overview-top-bg"></div>
        <title-card :titles="'总电费'" :amplify="false" class="top-title" @onDownload="onDownload">
          <template slot="amplify">
            <div class="top-content">
              <svg-icon icon-class="totalFeeBg" class-name="top-content-bg"/>
              <div class="top-content-inner">
                <div class="top-content-inner-left">
                  <div class="top-number-list">
                    <template v-if="numberList.length">
                      <template v-for="(item, index) in  numberList">
                        <div v-if="!(item===','||item==='.')" :key="item+index"
                             :class="['top-number-item','top-number-normal']">
                          <div class="number-text">{{ item }}</div>
                        </div>
                        <div v-else class="top-number-spec" :key="item+'else'+index">{{ item }}</div>
                      </template>
                    </template>
                    <div class="right-unit">元</div>
                  </div>
                  <p class="title"><span class="title-label">计费周期</span>{{ timeData[0] }} - {{ timeData[1] }}</p>
                </div>
                <div class="top-content-inner-right">
                  <svg-icon icon-class="totalFee" class-name="top-icon"/>
                </div>
              </div>
            </div>
            <div class="top-footer">
              <p class="title">节能策略</p>
              <p class="top-footer-text">
                1.请尽可能避峰用谷(比如:尖峰时刻设备送检，低谷时刻生产运行)，规范使用空调、照明灯用电设备设施，减少非生产、非必须用电，降低电度电费费用
              </p>
              <p class="top-footer-text">
                2.请根据企业生产用电情况及时调整申报需量，选择合理的计费方式，最大限度的节省基本电费
              </p>
              <p class="top-footer-text">
                3.关注总进线功率因数变化数据不要小于功率因素考核标准，避免力调电费罚款
              </p>
            </div>
          </template>
        </title-card>
      </div>
      <div class="overview_top_right" ref="totalFeeTrend">
        <title-card :titles="'总电费趋势'" class="top-title" :amplify="false" @onDownload="onDownloadChart"/>
        <solid-bar-chart get-item-style-type v-if="hasData" :grid="grid" :dataZooms="true" :totalLineLabelRotate="1"
                         :showLabel="false" :showLabelHover="false" :chart-data="chartData" :colors="barColors"
                         class="charts1" :symbolSize="5"/>
        <div v-else class="nodata">暂无数据</div>
      </div>
    </div>
    <div class="overview_bot">
      <overview-electric-table :time-data="timeData" :filter-data="filterData"></overview-electric-table>
    </div>
  </div>
</template>
<script>
import TitleCard from "view/energyStatistics/components/energyCard.vue"
import {screenshotDomToPng} from "utils/exports"
import SolidBarChart from "components/charts/stackSolidBarChart.vue"
import {mapGetters, mapMutations} from "vuex"
import {isNull} from "lodash"
import OverviewElectricTable from "view/costManagement/components/overviewElectricTable.vue"
import api from "api"
import http from "http"

const TOTAL_COLOR_MAP = {
  base: {
    name: "基本电费",
    nameLegend: "基本电费",
    colorList: ["rgba(0,216,195,0.2)", "rgba(0,216,195,0.5)", "#00D8C3"],
    color: "#00D8C3"
  },
  degree: {
    name: "电度电费",
    nameLegend: "电度电费",
    colorList: ["rgba(51, 187, 255, .2)", "rgba(51, 187, 255, .5)", "#33BBFF"],
    color: "#33BBFF"
  },
  power: {
    name: "力调电费",
    nameLegend: "力调电费",
    colorList: ["rgba(153, 153, 255, .2)", "rgba(153, 153, 255, .5)", "rgba(153, 153, 255, 1)"],
    color: "rgba(153, 153, 255, 1)"
  }
}
export default {
  name: "OverviewElectric",
  components: {OverviewElectricTable, SolidBarChart, TitleCard},
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    }
  },
  data() {
    return {
      numberList: [],
      hasData: false,
      barColors: [],
      chartData: {
        xList: [],
        yList: []
      },
      grid: {
        bottom: "14%",
        left: "3%",
        right: 10,
        containLabel: true
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStations", "getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"])
  },
  mounted() {
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    onDownload() {
      // let text = this.filterData.type == 0 ? "年" : this.filterData.type == 1 ? "月" : ""
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + " - " + this.timeData?.[1] + " "
      let title = times + this.getStationInfo.projectName + "电费总览分析图表"
      screenshotDomToPng(this.$refs.topTotalFee, title, {scale: 1.5})
    },
    onDownloadChart() {
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + " - " + this.timeData?.[1] + " "
      let title = times + this.getStationInfo.projectName + "电费总览分析图表"
      screenshotDomToPng(this.$refs.totalFeeTrend, title, {scale: 1.5})
    },
    toThousand(num = 0) {
      // 正则转换小数数字加, 分隔符
      return num.toString().replace(/\d+/, function (n) {
        return n.replace(/(\d)(?=(?:\d{3})+$)/g, "$1,")
      })
    },
    getTotalFee() {
      this.cancelRequest(api.getOverViewTotalCharge.url)
      let params = {
        projectId: this.getStationCode,
        startTime: this.filterData.startTimeStr,
        endTime: this.filterData.endTimeStr
      }
      http(api.getOverViewTotalCharge, params).then((res) => {
        console.log(res)
        this.numberList = this.toThousand(parseFloat(res))
      })
    },
    drawData() {
      this.cancelRequest(api.getOverViewTotalChargeTrend.url)
      let params = {
        projectId: this.getStationCode,
        startTime: this.filterData.startTimeStr,
        endTime: this.filterData.endTimeStr
      }
      http(api.getOverViewTotalChargeTrend, params).then(res => {
        console.log(res)
        const yList = []
        const legends = []
        const barColorsList = []
        const yaxisData = res.yaxis
        const result = []
        yaxisData.forEach(item => {
          yList.push(item.data)
          legends.push(TOTAL_COLOR_MAP[item.type].nameLegend)
          barColorsList.push(TOTAL_COLOR_MAP[item.type].colorList)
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
          "totalName": "总电费",
          "unit": "元",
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
      }).catch(() => {
        this.hasData = false
      })
    }

  },
  watch: {
    getTheme() {
      console.log("触发了")
      this.drawData()
    },
    filterData: {
      deep: true,
      immediate: true,
      handler(val) {
        console.log(val)
        this.numberList = []
        this.chartData = {}
        this.hasData = false
        if (val.startTimeStr && val.endTimeStr) {
          this.getTotalFee()
          this.drawData()
        }
      }
    }
  }
}
</script>


<style scoped lang="less">
.overview {
  width: calc(100% - 32px);
  height: calc(100% - 88px);
  margin: 0 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  overflow-y: scroll;
  border-radius: 8px;

  &::-webkit-scrollbar {
    display: none;
  }

  .overview_top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    .overview_top_left,
    .overview_top_right {
      width: calc(50% - 8px);
      height: 325px;
      background: var(--background1stLvContainer);
      border-radius: 8px;
      border: 1px solid var(--border);
      padding: 16px;
    }

    .overview_top_left {
      overflow: hidden;
      position: relative;
    }
  }

  .overview_bot {
    flex: 1;
    width: 100%;
    background: var(--background1stLvContainer);
    border-radius: 8px;
    border: 1px solid var(--border);
  }
}

.overview-top-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 461px;
  height: 189px;
  background: #2AD7C3;
  opacity: 0.1;
  filter: blur(50px);
}

.top-content {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: space-between;
  border-radius: 8px;
  overflow: hidden;
  margin: 16px 0 14px;

  &-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--themeColorActive) 0%, var(--themeColor) 100%);
    z-index: 1
  }

  .top-content-inner {
    width: 100%;
    height: 100%;
    z-index: 2;
    padding: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    &-left {
      .top-number-list {
        display: flex;
        align-items: center;
        color: var(--fontColorTitle);
        font-weight: bold;
        font-size: 32px;
        line-height: 32px;
        margin-bottom: 16px;

        .top-number-item {
          margin-right: 8px;

          &:has(+ .top-number-spec) {
            margin-right: 2px;
          }
        }

        .top-number-spec {
          margin-right: 2px;
          font-size: 28px;
        }

        .top-number-normal {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
          border: 1px solid rgba(230, 237, 240, 0.4);
          padding: 8px 7px;
        }


        .right-unit {
          font-size: 20px;
          font-weight: bold;
        }
      }

      .title {
        font-weight: 400;
        font-size: 16px;
        line-height: 16px;
        text-align: left;
        color: var(--fontColorTitle);

        &-label {
          color: var(--fontColorRegular);
          margin-right: 8px;
        }
      }
    }

    &-right {
      .top-icon {
        width: 60px;
        height: 60px;
      }
    }
  }

}

.top-footer {
  .title {
    font-weight: bold;
    font-size: 16px;
    line-height: 16px;
    color: var(--fontColorTitle);
    margin-bottom: 6px;
  }
}

.top-footer-text {
  font-size: 14px;
  color: var(--fontColorSecondary);
  line-height: 24px;
}

.top-title {
  margin-bottom: 0;
}

.charts1 {
  width: 100%;
  height: 270px;
}

.nodata {
  width: 100%;
  line-height: 270px;
  text-align: center;
  color: var(--fontColorDisabled);
  font-size: 12px;
}
</style>
