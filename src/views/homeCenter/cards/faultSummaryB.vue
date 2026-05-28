<template>
  <card-layout title="告警统计" @changeDateType="handleDateChange" @collapse="changeCollapse">
    <div class="fault-summary">
      <div class="chart-wrapper">
        <div class="chart" ref="chart" />
        <div class="total">
          <span class="value">{{ total || "0" }}</span>次
        </div>
      </div>
      <div class="chart-right">
        <div class="handled-unhandled">
          <div class="handled">
            <img src="../../../assets/dark/center/fault-summary-2.png" />
            <div class="value-wrapper">
              <span class="value">{{ summary.handled ?? "--" }}</span>
              <span class="label">已维护</span>
            </div>
          </div>
          <div class="unhandled">
            <img src="../../../assets/dark/center/fault-summary-3.png" />
            <div class="value-wrapper">
              <span class="value">{{ summary.unhandled ?? "--" }}</span>
              <span class="label">未维护</span>
            </div>
          </div>
        </div>
        <div class="legends">
          <div class="legend" v-for="(legend, i) in ratios" :key="i" @click="handleLegendClick(legend)"
            :class="{ disabled: disabledLegends[legend.name] }">
            <div class="label">
              <span class="spot" :style="{ background: colors[0][i] }" />
              {{ legend.name }}
            </div>
            <div class="value-wrapper"><span class="value">{{ legend.value ?? "--" }}</span>次</div>
          </div>
        </div>
      </div>
    </div>
  </card-layout>
</template>
<script>
import CardLayout from "./cardLayout.vue"
import bus from "components/common/bus"
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"
import {getCommonTooltip} from "components/charts/chart"
import {hexToRgba} from "utils"
import {isEqual} from "lodash"
import CardScript from "view/homeCenter/cards/cardScript"

export default {
  name: "faultSummaryB",
  components: {
    CardLayout
  },
  mixins: [CardScript],
  data() {
    return {
      type: "",
      colors: [
        ["rgba(247, 186, 30, 1)", "rgba(245, 63, 63, 1)", "#C3CED9"],
        ["rgb(110,84,17)", "rgb(126,32,32)", "rgba(255,255,255,0.2)"]
      ],
      summary: {},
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
      lastRawData: {},
      total: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("fireStore", ["alarmStatics"]),
    hasData() {
      return this.ratios.length
    }
  },
  mounted() {
    bus.$on("refreshHomeCenterCardPer30Sec", this.loadData)
    bus.$on("reportFalseAlarmSuccess", this.loadData)
  },
  beforeDestroy() {
    bus.$off("refreshHomeCenterCardPer30Sec", this.loadData)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    ...mapMutations("fireStore", ["setAlarmStatics"]),
    drawChart() {
      let data = []
      if(this.disabledLegends["异常用电"] && this.disabledLegends["电气故障"]){
        data = [{
          name: "",
          value: 0
        },
        {
          name: "",
          value: 0
        },
        {
          name: "",
          value: 1
        }]
      }else{
        this.ratios.forEach(item=>{
          if(this.disabledLegends[item.name]){
            let obj = {
              name: item.name,
              value: 0
            }
            data.push(obj)
          }else{
            let obj = {
              name: item.name,
              value: item.value
            }
            data.push(obj)
          }
        })
      }

      if (!data.length) {
        return
      }
      const option = {
        legend: {show: false},
        tooltip: getCommonTooltip("次", "item", "rgba(255, 255, 255, 0.7)",
          "rgba(255, 255, 255, 0.7)", "#303440", "#1E1F25"),
        series: [
          {
            name: "innerBorder",
            type: "pie",
            hoverAnimation: false,
            legendHoverLink: false,
            radius: ["58%", "78%"],
            label: {show: false},
            labelLine: {show: false},
            tooltip: {show: false},
            data: data.map((value, i) => ({
              ...value,
              itemStyle: {
                shadowColor: hexToRgba(this.colors[0][i], 0.3),
                shadowBlur: 20,
                color: this.colors[1][i]
              }
            })),
            emphasis: {disabled: true}
          },
          {
            name: "",
            type: "pie",
            radius: ["65%", "78%"],
            color: this.colors[0],
            label: {show: false},
            labelLine: {show: false},
            data: data.map((item, i) => ({
              ...item,
              itemStyle: {
                color: this.colors[0][i]
              }
            }))
          }
        ]
      }
      this.$nextTick(() => {
        this.chart = this.$echarts.init(this.$refs.chart)
        this.chart.setOption(option)
      })
    },
    handleLegendClick(legend) {
      this.$set(this.disabledLegends, legend.name, !this.disabledLegends[legend.name])
      this.drawChart()
    },
    loadData() {
      if (this.collapse) {
        return
      }
      this.cancelRequest(api.alarmCount.url)
      http(api.alarmCount, {projectId: this.getStationCode, type: this.type})
        .then(res => {
          this.lastRawData = res || {}
          const {notMaintainCount: unhandledAlarmCount, maintainCount: handledAlarmCount} = this.lastRawData
          this.setAlarmStatics({...this.alarmStatics, unhandledAlarmCount, handledAlarmCount})
        })
    },
    handleDateChange(type) {
      this.type = type
      this.loadData()
    }
  },
  watch: {
    lastRawData(newV, oldV) {
      if (!isEqual(newV, oldV)) {

        let total =  [
          {
            "name": "异常用电",
            "value": this.lastRawData?.powerAbnormalCount
          },
          {
            "name": "电气故障",
            "value": this.lastRawData?.electricalFailureCount
          }
        ]

        this.summary = {
          total: this.lastRawData?.electricalFailureCount + this.lastRawData?.maliciousLoadCount +
              this.lastRawData?.powerAbnormalCount + this.lastRawData?.chargingAbnormalCount,
          handled: this.lastRawData?.maintainCount, unhandled: this.lastRawData?.notMaintainCount
        }
        this.disabledLegends = {}
        this.ratios = total || []
        this.total = this.lastRawData?.total || ""
        this.drawChart()
      }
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
    background: url("../../../assets/dark/center/fault-summary-1.png");
    margin: auto;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: -40px;
    font-size: 14px;
    color: #FFFFFF;
    pointer-events: none;
    line-height: 20px;

    .value {
      font-size: 32px;
      font-weight: bold;
      color: #FFFFFF;
      margin-right: 4px;
    }
  }

  .chart {
    height: 100%;
    width: 100%;
  }

  .chart-right {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;

    .handled-unhandled {
      display: flex;
      justify-content: space-between;

      &>div {
        display: flex;
        align-items: center;

        &.handled {
          .value {
            color: #2EF1B4;
          }
        }

        &.unhandled {
          .value {
            color: #E9BC29;
          }
        }

        img {
          width: 32px;
          object-fit: contain;
          margin-right: 8px;
        }

        .value-wrapper {
          display: flex;
          flex-direction: column;
          text-align: strat;

          .label {
            font-size: 14px;
            color: #C9CDD4;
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
  // display: flex;
  // flex-wrap: wrap;

  .legend {
    width: 100%;
    flex-shrink: 0;
    font-size: 16px;
    color: #C9CDD4;
    line-height: 20px;
    cursor: pointer;
    margin-top: 20px;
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
        color: #FFFFFF;
        line-height: 24px;
        margin-right: 4px;
      }
    }
  }
}

.legend:first-of-type {
  padding-bottom: 8px;
}

.nodata {
  margin: auto;
  font-size: 14px;
  color: #C9CDD4;
}
</style>
