<template>
  <card-layout title="报警次数统计">
    <div class="fault-summary">
      <div class="chart-wrapper">
        <div class="chart" ref="chart" />
        <div class="total">
          <span class="total_text">{{ this.lastRawData?.count || "0" }}</span>
          <p>报警总数(次)</p>
        </div>
      </div>
      <div class="chart-right">
        <div class="handled-unhandled">
          <div class="handled">
            <div class="value-wrapper">
              <span class="value">{{ this.lastRawData?.release ?? "--" }}</span>
              <span class="label">已解除</span>
            </div>
          </div>
          <div class="unhandled">
            <div class="value-wrapper">
              <span class="value">{{ this.lastRawData?.notRelease ?? "--" }}</span>
              <span class="label">未解除</span>
            </div>
          </div>
        </div>
        <div class="legends">
          <div class="legend" v-for="(legend, i) in ratios" :key="i" @click="handleLegendClick(legend)"
            :class="{ disabled: disabledLegends[legend.name] }">
            <div class="label">
              <span class="spot" :style="{ background: faultColors[i].color }" />
              {{ legend.name }}
            </div>
            <div class="value-wrapper"><span class="value">{{ legend.value ?? "--" }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </card-layout>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import cardLayout from "./cardLayout.vue"
export default {
  name: "alarmFrequency",
  components: {
    cardLayout
  },
  data() {
    return {
      faultColors: [
        {          
          color: "#FF3343",
          highlight: "#FFADB4"
        },
        {
          color: "#FF9933",
          highlight: "#FEE3AC"
        },
        {
          color: "#00D8C3",
          highlight: "#99EFE7"
        }
       
      ],
      ratios: [],
      customOptions: {
        grid3D: {
          width: 150,
          height: 160,
          top: "middle",
          left: "center",
          viewControl: {distance: 290, alpha: 40}
        }
      },
      chart: {},
      disabledLegends: {},
      lastRawData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("fireStore", ["alarmStatics"]),
    ...mapGetters("theme", ["getTheme"])
  },
  watch: {
    getTheme() {
      this.drawChart()
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    ...mapMutations("fireStore", ["setAlarmStatics"]),
    handleLegendClick(legend) {
      this.$set(this.disabledLegends, legend.name, !this.disabledLegends[legend.name])
      this.drawChart()
    },
    loadData() {
      this.cancelRequest(api.alarmCount.url)
      http(api.alarmEventRecord, {projectId: this.getStationCode})
        .then(res => {
          this.lastRawData = res || {}
          this.disabledLegends = {}
          this.drawChart()
        })
    },
    drawChart() {
      let data = []
      this.ratios = [
        {
          name: "故障跳闸(次)",
          value: this.lastRawData?.electricalFault || 0
        },
        {
          name: "违规用电(次)",
          value: this.lastRawData?.breachElectric || 0
        },
        {
          name: "电气预警(次)",
          value: this.lastRawData?.electricalOverLimit || 0
        }
      ] || []
      this.ratios.forEach(item=>{
        if(this.disabledLegends[item.name]){
          data.push({
            name: item.name,
            value: 0
          })
        }else{
          data.push({
            name: item.name,
            value: item.value
          })
        }
      })
      if (!data.length) {
        return
      }
      // 提取通用样式生成函数（减少重复代码）
      const generateRingStyle = (colors, index, isInner = false) => {
        const gradient = new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {offset: 0, color: colors[index].color},
          {offset: 1, color: colors[index].highlight}
        ], false)
  
        return {
          normal: {
            borderWidth: 5,
            color: gradient,
            shadowColor: colors[index].highlight,
            shadowBlur: 4,
            ...(isInner && {opacity: 0.1})  // 仅内环添加透明度
          }
        }
      }
      // 单次循环同时生成内外环数据（性能优化）
      const [outerRing, innerRing] = data.reduce(
        ([outer, inner], item, index) => {
          outer.push({
            value: item.value,
            name: item.name,
            itemStyle: generateRingStyle(this.faultColors, index)
          })
          inner.push({
            value: item.value,
            name: item.name,
            itemStyle: generateRingStyle(this.faultColors, index, true)
          })
          return [outer, inner]
        },
        [[], []]
      )
      const option = {
        legend: {show: false},
        tooltip: {show: false},
        series: [
          {
            type: "pie",
            padAngle: 3,
            radius: ["60%", "80%"],
            label: {
              show: false
            },
            data: innerRing
          },
          {
            type: "pie",
            padAngle: 3,
            radius: ["80%", "98%"],
            label: {
              show: false
            },
            data: outerRing
          }
        ]
      }
      this.$nextTick(() => {
        this.chart = this.$echarts.init(this.$refs.chart)
        this.chart.setOption(option)
      })
    }
  }
}
</script>
<style scoped lang="less">
.fault-summary {
  display: flex;
  flex-direction: row;
  overflow: hidden;
  height: 100%;
  width: 100%;
  justify-content: space-between;

  .chart-wrapper {
    height: 100%;
    width: 50%;
    flex-shrink: 0;
    position: relative;
  }

  .total {
    width: 140px;
    height: 69px;
    text-align: center;
    margin: auto;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: -22px;
    font-size: 14px;
    color: #FFFFFF;
    pointer-events: none;
    line-height: 20px;

    .total_text {
      font-family: DOUYINSANSBOLD, DOUYINSANSBOLD;
      font-weight: normal;
      font-size: 24px;
      color: var(--fontColorTitle);
      margin-right: 4px;
    }
    p{
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: var(--fontColorTitle);
    }
  }

  .chart {
    height: 100%;
    width: 100%;
  }

  .chart-right {
    width: 48%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;

    .handled-unhandled {
      display: flex;
      justify-content: space-between;

      &>div {
        display: flex;
        align-items: center;

        &.handled {
          .value {
            color: var(--themeColor);
          }
        }

        &.unhandled {
          .value {
            color: #FF3344;
          }
        }

        .value-wrapper {
          display: flex;
          flex-direction: column;
          text-align: strat;

          .label {
            font-size: 14px;
            color: var(--fontColorSecondary);
            line-height: 14px;
          }

          .value {
            font-size: 23px;
            font-weight: bold;
            line-height: 24px;
            margin-bottom: 4px;
          }
        }
      }
    }
  }
}


.legends {
  .legend {
    width: 100%;
    flex-shrink: 0;
    font-size: 16px;
    color: var(--fontColorRegular);
    line-height: 20px;
    cursor: pointer;
    display: flex;

    &.disabled {
      color: #acabab !important;font-size: 14px;

      .value {
        color: #acabab !important;
      }

      .spot {
        background: #acabab !important;
      }
    }

    .label {
      display: flex;
      align-items: center;
      font-size: 14px;

      .spot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-right: 7px;
      }
    }

    .value-wrapper {
      margin-left: 16px;
      text-align: center;
      line-height: 25px;
      font-size: 14px;
      // margin-top: 4px;

      .value {
        font-size: 18px;
        font-weight: bold;
        color: var(--fontColorTitle);
        line-height: 24px;
        margin-right: 4px;
      }
    }
  }
}

.nodata {
  margin: auto;
  font-size: 14px;
  color: #C9CDD4;
}
</style>
