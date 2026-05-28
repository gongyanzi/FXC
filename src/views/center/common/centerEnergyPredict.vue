<template>
  <card-layout title="能耗预测">
    <dropdown slot="card-title" :options="dateTypes" :selected="dateType" @change="changeDateType"/>
    <div class="energy-predict">
      <energyChoose class="energy-types" :energyTypes="energyTypesList" :energyType.sync="energyType"></energyChoose>
      <solid-bar-chart isCenter v-if="chartData?.xList?.length" :colors="colors" :chart-data="chartData"
                       class="bar-chart" :draw-shadow="false" show-legend legend-pos="left"
                       :tooltip="tooltip" :x-axis="axisX" :y-axis="axisY" :barWidth="barWidth" :barHight="barHight"
                       :custom-option="customOption"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayout"
import Dropdown from "view/center/common/dropdown.vue"
import http from "http"
import api from "api"
import bus from "components/common/bus"
import solidBarChart from "../../../components/charts/solidBarChart"
import {getCenterAxisX, getCenterAxisY, getCenterTooltip} from "../js/chart"
import energyChoose from "view/center/common/energyChoose.vue"

export default {
  name: "centerEnergyPredict",
  components: {
    energyChoose,
    solidBarChart,
    Dropdown,
    CardLayout
  },
  data() {
    return {
      chartData: {},
      colors: [
        ["rgba(0, 255, 231, 1)", "rgba(0, 255, 231, 0)", "rgba(0, 255, 231, 0.62)", "rgba(0, 255, 231, 0)", "rgba(8, 255, 255, 1)"],
        ["rgba(173, 194, 204, 0.8)", "rgba(173, 194, 204, 0)", "rgba(173, 194, 204, 0.6)", "rgba(173, 194, 204, 0)", "rgba(173, 194, 204, 1)"]
      ],
      dateTypes: [
        {value: "3", name: "今日", legends: ["昨日", "今日"]},
        {value: "4", name: "近一周", legends: ["上周", "本周"]}
        // {value: "2", name: "近一月", legends: ["上月", "本月"]},
        // {value: "1", name: "近一年", legends: ["去年", "今年"]}
      ],
      dateType: "4",
      energyType: "",
      customOption: {
        grid: {
          bottom: 2,
          top: 55,
          left: 3
        }
      },
      barWidth: 12,
      barHight: 10,
      unit: ""
    }
  },
  props: {
    energyTypes: Array
  },
  computed: {
    axisY() {
      return getCenterAxisY(this.unit)
    },
    axisX() {
      return getCenterAxisX(this.chartData.xList)
    },
    energyTypesList() {
      return [this.energyTypes[0]]
    },
    grid() {
      return {
        top: 50,
        bottom: 10,
        left: 10,
        right: 10,
        containLabel: true
      }
    },
    tooltip() {
      return {
        ...getCenterTooltip(this.unit),
        enterable: true
      }
    }
  },
  methods: {
    changeDateType(dateType) {
      if (dateType == 2) {
        this.barWidth = 5
        this.barHight = 5
      } else if (dateType == 3) {
        this.barWidth = 8
        this.barHight = 5
      } else {
        this.barWidth = 12
        this.barHight = 10
      }
      this.dateType = dateType
      this.loadData()
    },
    loadData() {
      http(api.getHomeCenterEnergyForecast, {
        type: this.dateType,
        energyType: this.energyType
      }).then(res => {
        this.unit = res.enUnit
        this.chartData = {
          xList: res?.xlist || [],
          yList: [res?.ymap?.["实际值"] || [], res?.ymap?.["预测值"] || []],
          legends: ["实际值", "预测值"],
          unit: res?.enUnit
        }
      })
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  watch: {
    energyTypes: {
      immediate: true,
      handler() {
        this.energyType = this.energyTypes?.[0]?.value
      }
    },
    energyType: {
      immediate: true,
      handler() {
        if (this.energyType) {
          this.loadData()
        } else {
          this.chartData = {}
        }
      }
    }
  }
}
</script>

<style scoped lang="less">
.bar-chart {
  width: 100%;
  height: 100%;
}

.energy-predict {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.energy-types {
  position: absolute;
  right: 16px;
  z-index: 999;
}
</style>
