<template>
    <div class="chartLine">
        <div id="envChart" ref="chart" class="chart" v-show="isChart"></div>
        <div class="nodate" v-show="!isChart">暂无数据</div>
    </div>
   
</template>

<script>
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getLineSeries,
  getToolTipMarkPointNew
} from "../../../../components/charts/chart"
import {mapGetters} from "vuex"
import {flatten, map, isEmpty} from "lodash"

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
        ["rgba(184, 35, 245,0)", "#52EBD1"],
        ["rgba(0, 128, 255, 0)", "#98B8D9"],
        ["rgba(245, 166, 35,0)", "#D9B500"],
        ["rgba(184, 35, 245,0)", "#B2BFFF"],
        ["rgba(184, 35, 245,0)", "#2BD680"]
      ],
      isChart: false
    }
  },
  props: {
    chartList: Object
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getcollapse"])
  },
  watch: {
    getTheme() {
      this.drawChart(this.chartList)
    },
    getcollapse(){
      setTimeout(() => {
        this.$echarts.init(this.$refs.chart).resize()
      }, 500)
    },
    chartList: {
      deep: true,
      handler(){
        this.isChart = false
        this.drawChart(this.chartList)
      }
    }
  },
  methods: {
    drawChart(res) {
      if(!isEmpty(res?.ylist)){
        const option = {
          xAxis: getCommonAxisX(res.xlist || [], true, true),
          yAxis: getCommonAxisY(""),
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
            ...getCommonTooltip(""),
            confine: true,
            enterable: true, //允许鼠标进入提示框浮层中，默认为false
            extraCssText: "max-width:340px;max-height:83%;overflow:auto" //出现滚动条
            
          },
          series: this.getSeries(res)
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
    getSeries(res) {
      let chartYlist = []
      map(res.ylist, (item, index) => {
        res.configVoList.forEach(items=>{
          if(items.groupName == index){
            let obj = {
              name: index,
              data: item,
              unit: items.unit
            }
            chartYlist.push(obj)
          }
        })
      })
      return flatten(map(chartYlist, (item, index) => {
        const data = chartYlist[index].data
        let a = data?.map(data => ({value: data, tooltipValue: (data ?? "--") + (item.unit ?? "")}))
        return this.getSeriesDataLine(item.name, a, this.colorsLine[index], index, item.unit)
      }))
    },
    getSeriesDataLine(name, data, color, index, unit) {
      const seriesDataLine = {
        ...getLineSeries(name, data, color[1], "circle", "", 6),
        itemStyle: {
          borderWidth: 1,
          color: color[1]
        },
        markPoint: getToolTipMarkPointNew(color[1],  [75, 30], [0, "-80%"], unit),
        smooth: true,
        z: index
      }
      return [
        seriesDataLine
      ]
    }

  }
}
</script>

<style lang="less" scoped>
.nodate{
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 250px;
}
.chart{
    width: 100%;
    height: 100%;
}
</style>
