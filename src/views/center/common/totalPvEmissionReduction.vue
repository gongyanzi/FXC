<template>
  <card-layout title="光伏减排总量">
    <span slot="card-title" class="total">{{ total }}{{ totalPhcCnUnit }}</span>
    <triangle-bar-chart v-if="chartData.xList && chartData.xList.length" :chart-data="chartData" :colors="colors"
                        :unit="unit"/>
    <div v-else class="nodata">暂无数据</div>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayout"
import api from "api"
import http from "http"
import bus from "../../../components/common/bus"
import TriangleBarChart from "./triangleBarChart"

export default {
  name: "totalPvEmissionReduction",
  components: {
    CardLayout,
    TriangleBarChart
  },
  data() {
    return {
      total: "",
      chartData: {},
      colors: [[
        this.getColorStop("rgba(0, 144, 255, 1)", "rgba(0, 144, 255, 0.06)"),
        this.getColorStop("rgba(0, 255, 233, 1)", "rgba(0, 255, 207, 0.07)")
      ]],
      totalPhcCnUnit: "",
      unit: ""
    }
  },
  mounted() {
    this.loadData()
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  methods: {
    loadData() {
      http(api.getPhotovoltaicErTotalNew, {type: 1, phcType: 2}).then(res => {
        this.totalPhcCnUnit = res.ymap.totalPhcCnUnit[0]
        this.unit = res.ymap.reduceListEnUnit[0]
        this.total = res.ymap.totalPhc[0]//sum(map(res.ymap.reduceList, (item)=>parseFloat(item))).toFixed(2)
        this.chartData = {xList: res.xlist, yMap: {"光伏减排量": res.ymap.reduceList}}
      }).catch(() => {
        this.total = null
        this.chartData = {}
      })
    },
    getColorStop(startColor, endColor) {
      return {
        type: "linear",
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          {
            offset: 0,
            color: startColor
          },
          {
            offset: 0.8,
            color: startColor
          },
          {
            offset: 1,
            color: endColor
          }
        ]
      }
    }
  }
}
</script>

<style lang="less" scoped>
.total {
  text-align: left;
  height: 2rem;
  line-height: 2rem;
  font-size: 1.4rem;
  color: #fff;
  font-weight: bold;
  vertical-align: middle;
  text-shadow: 0 0 5px #50E3C2;
  letter-spacing: 2px;
  flex: 1;
}
</style>
