<template>
  <div class="trendAnalysis_box">
    <div class="statisticsBar_title">
      <div class="statisticsBar_title_left">
        <span>用电趋势</span>
        <div class="title_left_data">
          <span class="title">{{ this.time }}&nbsp;&nbsp;</span>
          <span class="data">{{ this.timeData }}&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span v-if="totalMom" class="data">
            <img :src="calcIcon()" />
            <span class="mom">
              <span :class="{ up: totalMom > 0, down: totalMom <= 0 }">{{ totalMom }}%</span>
            </span>
          </span>
        </div>
        <div class="title_left_data">
          <span class="title">{{ this.lastTime }}&nbsp;&nbsp;</span>
          <span class="data">{{ this.lastTimeData }}</span>
        </div>
        <div></div>
      </div>
      <el-button
        icon="el-icon-download"
        @click="exportToPNG"
        class="eleBtnClass"
      ></el-button>
    </div>
    <div class="statisticsBar_chart">
      <div class="statisticsBar" ref="statisticsBar" v-show="chartData?.ymap"></div>
      <div class="nodata" v-show="noData">暂无数据</div>
      <div class="loading" v-show="loading">加载中...</div>
    </div>
  </div>
</template>
<script>
import {
  getCommonAxisX,
  getCommonAxisY,
  getDataZoom,
  defaultLegendsOption,
  getCommonTooltip
} from "../../../components/charts/chart"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import eleUp from "@/assets/white/new/ele_en_up.png"
import eleDown from "@/assets/white/new/ele_en_down.png"
export default {
  data(){
    return {
      dateTypes: [
        {id: "day", label: "日"},
        {id: "month", label: "月"},
        {id: "year", label: "年"}
      ],
      activeDate: "day",
      chartData: {},
      requestTimer: null,
      time: "",
      timeData: "",
      lastTime: "",
      lastTimeData: "",
      totalMom: 0,
      loading: false,
      noData: false
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"])
  },
  props: {
    treeNodeData: Object,
    searchParams: Object
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    treeNodeData: {
      handler() {
        if (this.treeNodeData && this.searchParams) {
          this.debounceGetDatas()
        }
      },
      immediate: false, // 避免初始触发
      deep: true
    },
    searchParams: {
      handler(newVal, oldVal) {
        if (newVal && (!oldVal ||
            newVal.dateType !== oldVal.dateType ||
            newVal.dateTime !== oldVal.dateTime)) {
          this.debounceGetDatas()
        }
      },
      deep: true,
      immediate: false
    }
  },
  created(){
  },
  methods: {
    getPreviousPeriod(date, type) {
      // 创建日期对象
      let currentDate
      if (type === "day") {
        currentDate = new Date(date)
      } else if (type === "month") {
        // 对于月份格式 YYYY-MM，需要补充为 YYYY-MM-01
        currentDate = new Date(`${date}-01`)
      } else if (type === "year") {
        // 对于年份格式 YYYY，需要补充为 YYYY-01-01
        currentDate = new Date(`${date}-01-01`)
      }

      // 计算前一周期
      if (type === "day") {
        currentDate.setDate(currentDate.getDate() - 1)
        return currentDate.toISOString().split("T")[0] // 返回 YYYY-MM-DD 格式
      } else if (type === "month") {
        currentDate.setMonth(currentDate.getMonth() - 1)
        const year = currentDate.getFullYear()
        const month = String(currentDate.getMonth() + 1).padStart(2, "0")
        return `${year}-${month}`
      } else if (type === "year") {
        currentDate.setFullYear(currentDate.getFullYear() - 1)
        return String(currentDate.getFullYear())
      }

      return ""
    },
    formatDateTime(dateType, dateTime) {
      if (dateType === "year") {
        return dateTime + "-01-01"
      } else if (dateType === "month") {
        return dateTime + "-01"
      } else {
        return dateTime
      }
    },
    debounceGetDatas() {

      if (!this.treeNodeData.domainCode) return



      clearTimeout(this.requestTimer)
      this.requestTimer = setTimeout(() => {
        this.getDatas()
      }, 400) // 100ms防抖延迟
    },
    clickDate(item){
      this.activeDate = item.id
      this.getDatas()
    },
    getDatas(){
      if (this.isLoading) return;

      this.chartData = {}
      this.loading = true
      this.noData = false
      let params = {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        dateType: this.searchParams.dateType,
        dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime)
      }
      http(api.queryEnergyTrend, params).then((res)=>{
        const lineData = {
          dateList: res.dateList ?? [],
          ratioData: res.mom ?? [],
          ymap: [
            {
              name: res.time ?? "", // 本月 上月 昨日 今日
              data: res.energyValues ?? []
            },
            {
              name: res.lastTime ?? "",
              data: res.lastEnergyValues ?? []
            }
          ]
        }

        this.totalMom = res.totalMom ?? 0
        this.time = (res.time ?? "--") + ":"
        this.timeData = (res.currentTotalEnergyValue ?? "--") + (res.unit ?? "kW·h")
        this.lastTime = (res.lastTime ?? "--") + ":"
        this.lastTimeData = (res.lastTotalEnergyValue ?? "--") + (res.unit ?? "kW·h")

        this.chartData = lineData

        this.drawChart()
        this.loading = false
        this.noData = !this.chartData.ymap.length

      }).catch(() => {
        this.loading = false
        this.noData = false
      }).finally(() => {
        this.isLoading = false;
      })
    },
    drawChart() {
      const colors = [
        [{offset: 0.2, color: "#00D8C3"}, {offset: 0.8, color: "#00D8C3"}],
        [{offset: 0.2, color: "#3399FF"}, {offset: 0.8, color: "#3399FF"}]
      ]
      const legend = this.chartData.ymap.map(i => i.name)

      const series = this.chartData.ymap.map((item, index) => ({
        name: item.name,
        type: "bar",
        barWidth: 12,
        barGap: "30%",   // 两组柱子的间距
        data: item.data,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: colors[index]
          }
        }
      }))

      const option = {
        legend: {
          ...defaultLegendsOption(),
          left: "center",
          data: legend
        },
        grid: {
          left: "2%",
          right: "2%",
          bottom: "1%",
          top: "18%",
          containLabel: true
        },
        tooltip: {
          ...getCommonTooltip("kW·h"),
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: (params) => {
            const dataIndex = params[0].dataIndex
            const date = this.chartData.dateList[dataIndex]
            let tooltipContent = `${date}<br/>`

            //按 ymap 顺序重排 params
            const sortedParams = this.chartData.ymap.map(ymapItem =>
                params.find(p => p.seriesName === ymapItem.name)
            ).filter(Boolean)

            const ratioValue = this.chartData.ratioData[dataIndex]
            const iconPath = ratioValue > 0 ? eleUp : (ratioValue === 0 ? "" : eleDown)

            sortedParams.forEach((item, index) => {
              if (index === 0) {
                tooltipContent += `${item.marker} ${item.seriesName}: ${item.value} kW·h`

                if (ratioValue !== null) {
                  let colorStyle = ''
                  if (ratioValue > 0) colorStyle = 'color:red;'
                  else if (ratioValue < 0) colorStyle = 'color:#00D8C3;'

                  tooltipContent += `<span style="margin-left:10px;${colorStyle}">
                    <img src="${iconPath}" /> ${ratioValue}%
                  </span>`
                }

                tooltipContent += '<br/>'
              } else {
                tooltipContent += `${item.marker} ${item.seriesName}: ${item.value} kW·h<br/>`
              }
            })

            return tooltipContent
          }
        },
        xAxis: {
          type: "category",
          data: this.chartData.dateList,
          axisTick: {show: false}
        },
        yAxis: getCommonAxisY("kW·h", [0, 8, 0, -25], false, "right", false),
        // dataZoom: getDataZoom(),
        series
      }

      this.$nextTick(() => {
        this.chart = this.$echarts.init(this.$refs.statisticsBar)
        this.chart.setOption(option)
      })
    },

    exportToPNG () {
      const isDarkTheme = this.getTheme === "dark"
      const backgroundColor = isDarkTheme ? "#000" : "#fff"
      const pngName = this.getStationInfo?.projectName
          + "_" + this.searchParams?.dateTime
          + "_" + "用电趋势.png"

      if (!this.chart) {
        return 
      }

      const url = this.chart.getDataURL({
        type: "png",
        pixelRatio: 2,
        backgroundColor: backgroundColor
      })

      const a = document.createElement("a")
      a.href = url
      a.download = pngName
      a.click()
    },
    calcIcon() {
      if (this.totalMom > 0) {
        return eleUp
      } else {
        return eleDown
      }
    }

  }
}
</script>
<style lang="less" scoped>
.trendAnalysis_box {
  width: 100%;
  height: 100%;
  //background: var(--background1stLvContainer);
  //background: var(--eleWhiteStyl);
  border-radius: 8px;
  // padding: 16px;
  .statisticsBar_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    .statisticsBar_title_left { 
      display: flex;
      justify-content: flex-start;
      align-items: center;
      font-family: PingFangSC, PingFang SC;
      font-weight: 600;
      font-size: 20px;
      color: var(--fontColorTitle) !important;
      line-height: 20px;
      text-align: left;
      font-style: normal;
      .title_left_data {
        margin-left: 24px;
        .title {
          font-weight: 400;
          font-size: 16px;
          line-height: 16px;
          color: var(--backgroundotherTransparent40) !important;
        }
        .data {
          font-weight: 500;
          font-size: 16px;
          line-height: 16px;
        }
        .mom {
          font-weight: 300;
          font-size: 14px;
          .up {
            color: red !important;
          }

          .down {
            color: #00D8C3 !important;
          }
        }
      }
    }
    span {
      color: var(--fontColorTitle) !important;
      font-size: 18px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
    }
    .date-types {
      display: flex;
      align-items: center;
      width: 120px;
      height: 34px;
      background: var(--timeSwitchBg);
      border-radius: 17px;
      border: 1px solid var(--border);

      .type {
        width: 40px;
        height: 32px;
        line-height: 32px;
        text-align: center;
        border-radius: 17px;
        color: #C9CDD4;
        cursor: pointer;
        font-size: 14px;
        color: var(--fontColorRegular);
        font-weight: 400;
        box-sizing: border-box;

        &:hover {
          background: var(--themeColor);
          color: #FFFFFF !important;
          box-shadow: inset 0px -1px 8px 0px rgba(255,255,255,0.25);
        }
    
        &.active {
          background: var(--themeColor);
          color: #FFFFFF !important;
          box-shadow: inset 0px -1px 8px 0px rgba(255,255,255,0.25);
        }
      }
    }
  }
  .statisticsBar {
    width: 100% !important;
    height: 90% !important;
  }
  .nodata{
    text-align: center;
    line-height: 200px;
  }
  .statisticsBar_chart{
    padding-top: 10px;
    width: 100%;
    height: calc(100% - 43px);
    border-radius: 16px;
    //border: 1px solid var(--border);
  }
}
.loading {
  text-align: center;
  line-height: 200px;
}
.eleBtnClass {
  width: 40px!important;
  height: 40px!important;
  background: rgba(255,255,255,0.1)!important;
  border-radius: 8px!important;
  border: var(--btnBorder)!important;
}
</style>
