<template>
  <div class="chartLine">
    <div class="tab-container">
      <div
        v-for="(item, index) in electricParameterTab"
        :key="index"
        class="tab-item"
        :class="{ 'active': currentIndex === index }"
        @click="handleTabClick(item,index)"
      >
        {{ item }}
        <div class="line"></div>
      </div>
    </div>
    <div v-show="isChart" id="electricParameter" ref="electricParameterLine" class="electricParameterLine"></div>
    <div class="nodate" v-show="!isChart">暂无数据</div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getLineSeries,
  getToolTipMarkPointNew
} from "components/charts/chart"
export default {
  name: "electricParameterLine",
  data(){
    return {
      myChart: undefined,
      isChart: true,
      currentIndex: 0, // 默认选中第一个
      colorsLine: [
        ["rgba(103, 219, 255,0)", "#F2A230"],
        ["rgba(0, 216, 195,0)", "#00D8C3"],
        ["rgba(184, 35, 245,0)", "#D92B38"],
        ["rgba(209, 230, 15,0)", "#D1E60F"],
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
      ]
    }
  },
  props: {
    electricParameterTab: Array,
    electricParameterLineData: {
      type: Object, 
      default: () => {}
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getcollapse"])
  },
  watch: {
    getTheme() {
      this.drawChart(this.electricParameterLineData)
    },
    getcollapse(){
      setTimeout(() => {
        this.$echarts.init(this.$refs.electricParameterLine).resize()
      }, 500)
    },
    electricParameterLineData: {
      handler(val){
        if(isEmpty(val?.xlist)){
          this.isChart = false
        }else{
          this.isChart = true
          this.drawChart(val) 
        }
      },
      deep: true
    }
  },
  mounted() {
  },
  methods: {
    handleTabClick(item, index) {
      this.$emit("tabClick", item)
      this.currentIndex = index
    },
    drawChart(res) {
      let options = this.getOptions(res)
      this.$nextTick(() => {
        this.$echarts.init(this.$refs.electricParameterLine).clear()
        this.$echarts.init(this.$refs.electricParameterLine).setOption(options)
      })
    },
    getOptions(res) {
      return {
        xAxis: getCommonAxisX(res.xlist || [], true, true),
        yAxis: getCommonAxisY(res.unit),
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
    },
    getSeries(res) {
      return Object.entries(res.ylist).map(([key, value], index) => {
        const data = value?.map(item => ({
          value: item,
          tooltipValue: (item ?? "--") + res.unit
        }))
        return this.getSeriesDataLine(key, data, this.colorsLine[index], index, res.unit)
      }).flat() // 返回处理后的系列数据（getSeriesDataLine 返回数组，这里直接展开）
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
  width: 100%;
  height: calc(100% - 40px);
  display: flex;
  justify-content: center;
  align-items: center;
}
.chartLine{
  width: 100%;
  height: 100%;
}
.electricParameterLine{
  width: 100%;
  height: calc(100% - 40px);
}
.tab-container {
  display: flex;
  // gap: 10px;
  margin-bottom: 16px;
}

.tab-item {
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  transition: color 0.3s ease;
  color: var(--fontColorSecondary);
  display: flex;
  align-items: center;
}

.tab-item.active {
  color: var(--fontColorTitle);
}
.line{
  width: 1px;
  height: 16px;
  background: var(--border);
  margin: 0 16px;
}
.tab-item:last-child .line {
  display: none;
}
</style>
