<template>
  <card-layout title="碳排放（总）">
    <!-- <span slot="card-title" class="total">{{total}}</span> -->
    <dropdown slot="card-title" :options="dateTypes" :selected="activeValue" @change="changeDateType"/>
    <lines v-if="chartData.xlist && chartData.xlist.length" :color-list="colorList" :datas="chartData" leftng="4%"
           smooth :unit="unit" :custom-option="customOption"/>
    <div v-else class="nodata">暂无数据</div>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayout"
import api from "api"
import http from "http"
import bus from "../../../components/common/bus"
import Lines from "./line"
import Dropdown from "./dropdown"

export default {
  name: "totalCarbonEmission",
  components: {
    CardLayout,
    Lines,
    Dropdown
  },
  data() {
    return {
      total: "",
      chartData: {},
      colorList: ["#253892"],
      customOption: {
        legend: {
          left: 0
        },
        grid: {
          left: 20,
          top: 35,
          bottom: 5
        }
      },
      dateTypes: [
        {value: "3", name: "今日"},
        {value: "4", name: "近一周"},
        {value: "2", name: "近一月"},
        {value: "5", name: "本季度"},
        {value: "1", name: "近一年"}
      ],
      activeValue: "2",
      unit: ""
    }
  },
  mounted() {
    this.loadData()
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  methods: {
    changeDateType(year) {
      this.activeValue = year
      this.loadData()
    },
    loadData() {
      http(api.getPhotovoltaicErTotalNew, {type: this.activeValue, phcType: 1}).then(res => {
        this.total = res.ymap.totalNonPhc[0]
        this.chartData = {xlist: res.xlist, ymap: {"碳排放量": res.ymap.nonPhotovoltaicList}}
        this.unit = res?.ymap?.nonPhotovoltaicListEnUnit?.[0] || ""
      }).catch(() => {
        this.total = null
        this.chartData = {}
        this.unit = ""
      })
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
