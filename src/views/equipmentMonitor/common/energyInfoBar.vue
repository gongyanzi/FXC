<template>
  <div class="electric-parameter-bar">
    <!-- <div class="date-types">
      <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
        @click="changeDate(item)">
        {{ item.label }}
      </span>
    </div> -->
    <div class="ele-fault-summary">
      <div ref="electricParameterBar" v-show="isChart" class="barChart" :style="{height: '100%'}"></div>
      <div class="nodate" v-show="!isChart">暂无数据</div>
    </div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import {
  getCommonAxisX,
  getCommonAxisY,
  getDataZoom,
  defaultLegendsOption,
  getCommonTooltip
} from "components/charts/chart"

export default {
  name: "electricParameterBar",
  props: {
    energyInfoBarData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      isChart: true,
      hasSelected: false,
      electricParameterBarChart: null,
      activeDate: "3",
      dateTypes: [
        {id: "3", label: "日"},
        {id: "2", label: "月"},
        {id: "1", label: "年"}
      ],
      barColors: [
        {
          color: "rgba(164, 184, 204,0.8)",
          highlight: "rgba(164, 184, 204,0.2)"
        },
        {
          color: "rgba(0,216,195,0.8)",
          highlight: "rgba(0,216,195,0.2)"
        },
        {          
          color: "rgba(41,204,41,0.8)",
          highlight: "rgba(41,204,41,0.2)"
        },
        {
          color: "rgba(255,153,51,0.8)",
          highlight: "rgba(255,153,51,0.2) "
        },
        {
          color: "rgba(51,153,255,0.8)",
          highlight: "rgba(51,153,255,0.2)"
        },
        {          
          color: "rgba(153,102,255,0.8)",
          highlight: "rgba(153,102,255,0.2)"
        },
        {
          color: "rgba(122, 163, 204, 0.8)",
          highlight: "rgba(122, 163, 204, 0.2)"
        },
        {
          color: "rgba(255, 51, 85, 0.8)",
          highlight: "rgba(255, 51, 85, 0.2)"
        },
        {          
          color: "rgba(255, 64, 244, 0.8)",
          highlight: "rgba(255, 64, 244, 0.2)"
        }
      ]
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"])
  },
  watch: {
    getTheme() {
      this.drawChart(this.energyInfoBarData)
    },
    getcollapse(){
      setTimeout(() => {
        this.$echarts.init(this.$refs.electricParameterBar).resize()
      }, 500)
    },
    energyInfoBarData: {
      handler(val){
        if((isEmpty(val?.xlist) || isEmpty(val?.energyBeforeList)) 
         && (isEmpty(val?.xlist) || isEmpty(val?.energyList))){
          this.isChart = false
        }else{
          this.isChart = true
          this.drawChart(val) 
        }
      },
      deep: true
    }
  },
  methods: {
    changeDate(item){
      this.activeDate = item.id
      this.$emit("changeDate", item.id)
    },
    drawChart(res) {
      let options = this.getOptions(res)
      this.electricParameterBarChart = this.$echarts.init(this.$refs.electricParameterBar)
      this.electricParameterBarChart.on("legendselectchanged", (params) => {
        this.hasSelected = Object.values(params.selected).some(status => status)
        this.updateChartOnLegendChange()
      })
      this.electricParameterBarChart.clear()
      this.electricParameterBarChart.setOption(options)
    },
    // 新增：在图例状态变化时更新图表
    updateChartOnLegendChange() {
      if (!this.electricParameterBarChart) {
        return 
      }
      // 更新y轴单位
      const newYAxis = getCommonAxisY(
        this.hasSelected ? this.energyInfoBarData.unit : "", 
        [0, 8, 0, -25], 
        true, 
        "right", 
        false
      )

      // 更新tooltip单位
      const newTooltip = getCommonTooltip(
        this.hasSelected ? this.energyInfoBarData.unit : ""
      )
      // 应用更新，使用merge模式避免完全重绘
      this.electricParameterBarChart.setOption({
        yAxis: newYAxis,
        tooltip: newTooltip
      })
    },
    getOptions(res) {
      let legend = []
      let series = []
      for(const key in res?.ylist){
        legend.push(res?.ylist[key].name)
      }
      res?.ylist?.forEach((item, index) => {
        series.push({
          name: item.name,
          type: "bar",
          label: {
            show: false
          },
          itemStyle: {
            borderRadius: [4, 4, 4, 4],
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: this.barColors[index].color // 0%处的颜色
                },
                {
                  offset: 1,
                  color: this.barColors[index].highlight // 100%处的颜色
                }
              ],
              global: false
            }
          },          
          barWidth: 10,
          // emphasis: {
          //   focus: "series"
          // },
          data: item.data
        })    
      })
      let option = {
        legend: {     
          ...defaultLegendsOption(),
          left: "center",
          itemHeight: 10,
          itemWidth: 10,
          textStyle: {
            lineHeight: 16,
            fontSize: 14,
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
          },
          selectedMode: true,
          data: legend
        },
        grid: {
          left: "2%",
          right: "2%",
          bottom: "15%",
          top: "15%",
          containLabel: true
        },
        dataZoom: getDataZoom(),
        xAxis: getCommonAxisX(res.xlist, false),
        yAxis: getCommonAxisY(res.unit, [0, 0, 0, 10], true, "center", false),
        tooltip: getCommonTooltip(res.unit),
        series: series
      }
      return option
    }
  }
}
</script>

<style scoped lang="less">
.electric-parameter-bar{
  width: 100%;
  height: 100%;
  position: relative;
}
.date-types {
  position: absolute;
  right: 0;
  top: -5px;
  z-index: 1;
  display: flex;
  align-items: center;
  width: 120px;
  height: 34px;
  background: var(--timeSwitchBg);
  border-radius: 17px;
  border: 1px solid var(--border);
  // margin-left: auto;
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
.ele-fault-summary {
  width: 100%;
  height: calc(100% - 10px);

  .barChart {
    width: 100%;
    height: 100%;
  }
}
.nodate{
  width: 100%;
  height: calc(100% - 10px);
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
