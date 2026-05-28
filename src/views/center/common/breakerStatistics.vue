<template>
  <card-layout title="设备统计">
    <div class="breaker-statistics">
      <ring v-if="chartData?.length" :datas="chartData"/>
      <span v-else class="nodata">暂无数据</span>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import ring from "./ring2"

export default {
  name: "breakerStatistics",
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
    this.loadData()
  },
  components: {
    ring,
    CardLayout
  },
  data() {
    return {
      chartData: []
    }
  },
  methods: {
    loadData() {
      http(api.getBreakerGroupStat).then(res => this.chartData = res || [])
    }
  }
}
</script>

<style lang="less" scoped>
.breaker-statistics {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}
</style>
