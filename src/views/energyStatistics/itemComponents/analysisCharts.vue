<template>
  <div class="changeChart">
    <div class="titleOper">
      <template v-if="showTab">
        <div
          :class="actChart == item.id ? 'operIcon show' : 'operIcon'"
          v-for="item in operData"
          :key="item.id"
          @click="changeChart(item)"
        >
          <svg-icon
            :icon-class="actChart == item.id ? item.iconAct : item.icon"
            class-name="operIcons"
          />
        </div>
      </template>
      <el-button class="btn" @click="onDownload">
        <svg-icon icon-class="export2" class-name="download" />
      </el-button>
    </div>
    <div v-show="hasData" id="myCharts" ref="myChart" class="chart"></div>
    <div v-show="!hasData" class="noData">
      暂无数据
    </div>
    <!-- <template v-else>
      <slot name="specChart"/>
    </template> -->
  </div>
</template>
<script>
import {mapGetters} from "vuex"
import {screenshotDomToPng} from "utils/exports"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getGradientLineSeries,
  getSeries,
  other
} from "../../energyMag/js/chart"

const colorsBarStart = ["rgba(0,128,255,0.4)", "rgba(0, 216, 195, 0.4)"]
const colorsBarEnd = ["#3786FF", "#00D8C3"]
const colorsLine = ["rgba(140, 64, 255, .4)", "#8C40FF"]
export default {
  data() {
    return {
      actChart: "1",
      operData: [
        {
          icon: "chartTable",
          iconAct: "chartTableAct",
          id: "1"
        },
        {
          icon: "chartLine",
          iconAct: "chartLineAct",
          id: "2"
        }
      ],
      ylist: [],
      option: {},
      myChart: null
    }
  },
  props: {
    chartData: {},
    showTab: {
      type: Boolean,
      default: true
    },
    defaultChart: {
      type: Boolean,
      default: true
    },
    apis: {
      type: String,
      default: "timeSharing"
    },
    name: {
      type: String
    },
    unit: {
      type: String
    },
    hasData: {
      type: Boolean,
      default: false
    }
  },
  mounted() {
    // this.drawChart()
    // this.chartOption(this.chartData)
  },
  destroyed() {
    this.actChart = "1"
  },
  watch: {
    chartData: {
      immediate: true,
      handler() {
        console.log("改变了")
        // console.log(this.chartData)
        this.chartOption(this.chartData)
      }
    },
    getcollapse() {
      setTimeout(() => {
        this.$echarts.init(this.$refs.myChart).resize()
      }, 500)
    },
    getTheme() {
      this.$nextTick(this.chartOption(this.chartData))
    }
  },
  computed: {
    ...mapGetters("login", ["getcollapse"]),
    ...mapGetters("theme", ["getTheme"])
  },
  methods: {
    drawChart() {
      if (this.$refs.myChart) {
        // 基于准备好的dom，初始化echarts实例
        this.$nextTick(()=>{
          if(this.$refs.myChart.clientWidth > 0){
            this.myChart = this.$echarts.init(this.$refs.myChart)
            // 绘制图表
            this.myChart.setOption(this.option, true)
          }else{
            let timer = null
            timer = setInterval(()=>{
              if(this.$refs.myChart?.clientWidth > 0){
                clearInterval(timer)
                this.myChart = this.$echarts.init(this.$refs.myChart)
                // 绘制图表
                this.myChart.setOption(this.option, true)
              }
            }, 100)
          }
        })
      }
    },
    chartOption(res) {
      this.option = {}
      const tooltip = getCommonTooltip(this.unit)
      let isTimeSharing = this.apis == "timeSharing"
      let xAxis = {}
      const others = isTimeSharing ? other("30", false) : other("30")
      others.legend.right = "center"
      others.legend.itemHeight = 14
      others.legend.itemWidth = 14
      others.legend.icon = undefined
      others.legend.itemGap = 10
      others.legend.textStyle.fontSize = 13
      const yAxis = []
      if (this.apis === "ringRatio") {
        xAxis = getCommonAxisX(res.xlist)
      } else {
        xAxis = getCommonAxisX(res.xlist)
      }
      if (this.apis === "timeSharing" || this.apis === "ringRatio") {
        yAxis.push(getCommonAxisY(this.unit))
      } else {
        yAxis.push(getCommonAxisY(this.unit))
        const yAxisOption = getCommonAxisY("%")
        yAxisOption.max = null
        yAxisOption.nameTextStyle.padding = [0, 0, 0, 25]
        yAxis.push(yAxisOption)
        //others.legend.data
        const legendData = []
        Object.keys(res.ymap).forEach((item, index)=>{
          if(item == "同比"){
            legendData.push({
              name: item, itemStyle: {color: "rgba(0,0,0,0)", borderColor: "rgba(0,0,0,0)"}
            })
          }else{
            console.log(index)
            legendData.push({name: item, itemStyle: {color: colorsBarEnd[index], borderColor: colorsBarEnd[index]}})
          }
        })
        others.legend.data = legendData
      }
      yAxis[0].nameTextStyle.padding = [0, 0, 0, -15]
      this.ylist = Object.keys(res.ymap).sort()
      const series = []
      this.ylist.forEach((v, index) => {
        if (v === "同比") {
          const lineSeries1 = getGradientLineSeries(
            v,
            res.ymap[v],
            colorsLine[0],
            colorsLine[1],
            colorsLine[0]
          )
          lineSeries1.itemStyle.normal.areaStyle = undefined
          lineSeries1.yAxisIndex = 1
          lineSeries1.smooth = true
          lineSeries1.symbol = "circle"
          lineSeries1.symbolSize = 6
          series.push(lineSeries1)
        } else if (v !== "环比") {
          // const colorLine = document.documentElement.style.getPropertyValue("--themeColor")
          // console.log(getGradientLineSeries(res.ymap[v], colorMain, colorMain, 1))
          const lineSeries = getGradientLineSeries(
            "用电量",
            res.ymap[v],
            "rgba(0, 216, 195, 0.1)",
            "#00D8C3",
            "rgba(0, 216, 195, 0.1)"
          )
          lineSeries.name = "用电量"
          lineSeries.showSymbol = true
          let label = {
            show: true,
            position: "top"
          }
          const lineSeriesData = {...lineSeries, label}
          const barSeries = getSeries(
            isTimeSharing ? "用电量" : v,
            res.ymap[v],
            "bar",
            isTimeSharing
              ? this.getColorGradient(index + 1)
              : this.getColorGradient(index)
          )
          isTimeSharing ? barSeries : (barSeries.label.rotate = 0)
          series.push(this.actChart == "1" ? barSeries : lineSeriesData)
        }
      })
      this.option = {
        ...others,
        tooltip,
        xAxis,
        yAxis,
        dataZoom: getDataZoom(),
        grid: this.grid || {
          top: 70,
          bottom: 30,
          left: 25,
          right: 0,
          containLabel: true
        },
        series
      }
      // console.log(this.option)
      this.$nextTick(() => {
        this.drawChart()
      })
    },
    getColorGradient(index) {
      return {
        type: "linear",
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          {offset: 0, color: colorsBarStart[index]},
          {offset: 1, color: colorsBarEnd[index]}
        ],
        globalCoord: true
      }
    },
    // 下载
    onDownload() {
      let title = this.name + ".png"
      screenshotDomToPng(this.$refs.myChart, title, {scale: 1.5})
    },
    changeChart(row) {
      this.actChart = row.id
      this.chartOption(this.chartData)
    }
  }
}
</script>
<style lang="less" scoped>
.changeChart {
  .titleOper {
    display: flex;
    justify-content: flex-end;

    .operIcon {
      width: 30px;
      height: 30px;
      border-radius: 4px;
      margin-right: 8px;
      cursor: pointer;
      background: var(--backgroundWhole);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--border);

      .operIcons {
        width: 16px;
        height: 16px;
        // margin-left: 12px;
        // margin-top: 12px;
      }
    }

    .show {
      background: var(--themeColor) !important;
    }

    .download {
      width: 13px;
      height: 13px;
      // margin-right: 4px;
    }
  }

  .chart {
    width: 100%;
    height: 400px;
    background: var(--background1stLvContainer);
  }
}
.btn {
      width: 30px;
      height: 30px;
      border-radius: 4px;
      margin-right: 8px;
      cursor: pointer;
      // background: var(--backgroundWhole);
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;

      .operIcons {
        width: 16px;
        height: 16px;
      }
    }
  .noData{
    width: 100%;
    height: 400px;
    display: flex;
    flex: 1;
    justify-content: center;
    align-items: center;
    color: var(--fontColorDisabled);
  }
</style>
