<template>
  <base-card-layout has-more :title="title" :title-center="false" :style="!showBorder ? { border: 'none' } : {}">
    <div class="card-content" slot="content">
      <div class="chart-wrapper" v-if="showChart" :class="{ 'only-chart': !items.length }">
        <div class="chart" ref="chart"/>
        <!-- <span class="health-state">健康：{{ healthyState }}</span> -->
      </div>
      <div class="items-wrapper">
        <div class="item" v-for="(item, i) in items" :key="i">
          <div class="progress-wrapper">
            <span class="label">
              <img :src="$loadImg(item.icon)" alt="">
              {{ item.label }}
            </span>
            <span class="">{{ item.value ? item.value + "%" : 0 + "%" }}</span>
          </div>
          <el-progress :show-text="false" :percentage="item.value || 0" :color="item.color"
                       :define-back-color="item.colorBg"/>
          <!-- <span class="times" v-if="hasTimes(item)">剩余：{{ item.times }}次</span> -->
        </div>
      </div>
    </div>
  </base-card-layout>
</template>

<script>
import {Progress} from "element-ui"
import {isEqual, round} from "lodash"
import {mapGetters} from "vuex"
import {isNumber} from "../../../../utils/rules"
import BaseCardLayout from "./baseCardLayout"

export default {
  name: "healthyStatus",
  components: {
    BaseCardLayout,
    elProgress: Progress
  },
  props: {
    healthyStatus: {
      type: Object
    },
    showBorder: {
      default() {
        return true
      }
    },
    title: {
      default() {
        return "健康状态"
      }
    }
  },
  data() {
    return {
      colors: ["0, 216, 195", "243, 222, 74", "225, 159, 83", "255, 62, 62", "205, 15, 15"],
      colorsItems: ["41, 204, 190", "29, 187, 238", "225, 116, 67"],
      liquidFillColors: [
        {color: "rgba(141, 219, 119, 1)", bgColor: "rgba(141, 219, 119, 0.2)"},
        {color: "rgba(243, 222, 74, 1)", bgColor: "rgba(243, 222, 74, 0.2)"},
        {color: "rgba(225, 159, 83, 1)", bgColor: "rgba(225, 159, 83, 0.2)"},
        {color: "rgba(255, 62, 62, 1)", bgColor: "rgba(255, 62, 62, 0.2)"},
        {color: "rgba(205, 15, 15, 1)", bgColor: "rgba(205, 15, 15, 0.2)"}
      ],
      scale: 0.5,
      chart: undefined,
      xMax: 300,
      yMax: 240
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    healthyState() {
      let text = ""
      const value = this.healthyStatus.healthIndicators
      if (value >= 0) {
        if (value < 5) {
          text = "较差"
        } else if (value >= 5 && value < 20) {
          text = "一般"
        } else if (value >= 20 && value < 40) {
          text = "良好"
        } else if (value >= 40) {
          text = "优秀"
        }
      }
      return text
    },
    showChart() {
      return isNumber(this.healthyStatus.healthIndicators)
    },
    liquidColor() {
      const index = this.getColorIndex(this.healthyStatus.healthIndicators)
      return {color: `rgba(${this.colors[index]}, 1)`, bgColor: `rgba(${this.colors[index]}, 0.2)`}
    },
    items() {
      const items = []
      isNumber(this.healthyStatus.mechanicalLife) && items.push({
        label: "机械寿命",
        icon: "/icon/jxsm.svg",
        value: round(Number(this.healthyStatus.mechanicalLife), 1),
        color: `rgba(${this.colorsItems[0]}, 1)`,
        colorBg: `rgba(${this.colorsItems[0]}, .2)`,
        times: this.healthyStatus.mechanicalLifeTimes
      })
      isNumber(this.healthyStatus.electricalLife) && items.push({
        label: "电气寿命",
        icon: "/icon/dqsm.svg",
        value: round(Number(this.healthyStatus.electricalLife), 1),
        color: `rgba(${this.colorsItems[1]}, 1)`,
        colorBg: `rgba(${this.colorsItems[1]}, .2)`,
        times: this.healthyStatus.electricalLifeTimes
      })
      isNumber(this.healthyStatus.contactWear) && items.push({
        label: "触头磨损",
        icon: "/icon/ctms.svg",
        value: round(Number(this.healthyStatus.contactWear), 1),
        color: `rgba(${this.colorsItems[2]}, 1)`,
        colorBg: `rgba(${this.colorsItems[2]}, .2)`,
        times: this.healthyStatus.contactWearTimes
      })
      return items
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.drawChart()
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    healthyStatus(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.drawChart()
      }
    }
  },
  methods: {
    hasTimes(item) {
      return item.label !== "触头磨损" && isNumber(item.times)
    },
    getColorIndex(status) {
      if (status > 40) {
        return 0
      } else if (status > 20) {
        return 1
      } else if (status > 5) {
        return 2
      }
      return 3
    },
    drawChart() {
      this.$nextTick(() => {
        this.chart = this.$echarts.init(this.$refs.chart)
        this.chart.setOption(this.getOptions(), {notMerge: true})
      })
    },
    getOptions() {
      return {
        grid: {
          left: 0,
          top: 0,
          right: 0,
          bottom: 0
        },
        tooltip: {
          trigger: "item",
          // appendToBody: true,
          appendToBody: false,
          confine: true,
          formatter: function (params) {
            const color = params.data[3]
            let tooltip = "<div style='text-align:left; position: relative;>"
            const data = params.data.length > 1 ? params.data[2] : round(params.data * 100, 4)
            tooltip += `<span style='display: inline-block; width: 5px; height:5px;margin-right:5px; border-radius: 5px;background-color:${color};'></span>${params.seriesName}：${data}%<br>`
            tooltip += "</div>"
            return tooltip
          }
        },
        xAxis: {show: false},
        yAxis: {show: false},
        series: this.getSeries()
      }
    },
    getLiquidItem() {
      const indicator = parseFloat(this.healthyStatus.healthIndicators)
      const {color, bgColor} = this.liquidColor
      const data = [round(indicator / 100, 4), round(indicator / 100, 4)]
      let text = this.healthyState
      return {
        name: "总健康度",
        type: "liquidFill",
        data,
        backgroundStyle: {borderWidth: 0, color: "transparent"},
        outline: {
          show: true,
          borderDistance: 1,
          itemStyle: {
            borderWidth: 3,
            borderColor: document.documentElement.style.getPropertyValue("--border"),
            shadowBlur: 0
          }
        },
        center: ["52%", "50%"],
        radius: "80%",
        color: [color, bgColor],
        itemStyle: {shadowBlur: 0},
        label: {
          fontSize: 16,
          color,
          normal: {
            show: true,
            position: ["50%", "50%"], //圈中文字的位置，If it is a string, {a} refers to series name, {b} to data name, and {c} to data value.
            formatter: function (param) {
              return round(param.value * 100, 4) + "%" + "\n"
                  + text
            },
            color: document.documentElement.style.getPropertyValue("--fontColorTitle"), //默认背景下的文字颜色
            insideColor: bgColor, //水波背景下的文字颜色
            fontSize: 16
          }
        }
      }
    },
    getSeries() {
      return [
        this.getLiquidItem()
      ]
    }
  }
}
</script>

<style scoped lang="less">
.card-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  // justify-content: center;

  .chart-wrapper {
    // height: 100%;
    // flex: 1;
    display: flex;
    flex-direction: row;
    justify-content: center;
    position: relative;
    // height: 8.5rem;
    height: 10rem;
    margin-bottom: 10px;

    &.only-chart {
      .chart {
        margin-left: -5px;
        width: 112px;
        height: 120px;
      }

      .health-state {
        left: 0;
        bottom: 0;
      }
    }

    .chart {
      width: 100%;
      // width: 112px;
      // height: 120px;
      // height: 10.5rem;
      height: 120px;
      flex: 1;
      margin-left: -5px;
    }

    .health-state {
      position: absolute;
      color: var(--fontColorRegular);
      font-weight: bold;
      font-size: 15px;
      bottom: 8%;
      width: 100%;
      text-align: center;
      left: -10%;
    }
  }

  .items-wrapper {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    // padding: 16px 0;
    padding: 0 8px;
    flex: 1;
    min-width: 175px;

    .item + .item {
      margin-top: 8px;
    }

    .item {
      background: var(--background1stLvContainer);
      border-radius: 4px;
    }

    .times {
      color: var(--fontColorSecondary);
      font-size: 13px;
      margin-top: 6px;
      display: block;
    }

    .progress-wrapper {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 16px;
      color: var(--fontColorTitle);
      padding: 0.81rem 0.72rem 0.63rem;

      .label {
        font-size: 14px;
        color: var(--fontColorRegular);
        margin-right: 10px;
        display: flex;
        align-items: center;
        color: var(--fontColorDisabled);

        img {
          width: 14px;
          height: 14px;
          margin-right: 8px;
        }
      }
    }

    .el-progress {
      width: 100%;

      /deep/ .el-progress-bar__outer {
        height: 2px !important;
        // width: 100px !important;
        // background: var(--border) !important;
      }

      /deep/ .el-progress__text {
        font-size: 14px !important;
        position: absolute;
        right: 0;
        color: var(--fontColorRegular);
        font-weight: bold;
      }
    }
  }
}
</style>
