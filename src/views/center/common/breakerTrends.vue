<template>
  <card-layout title="设备趋势">
    <dropdown slot="card-title" :options="dateTypes" :selected="type" @change="changeDateType"/>
    <div class="breaker-trends">
      <lines v-if="chartData?.xlist?.length" :color-list="colorList" :datas="chartData" leftng="12%" :unit='unit'
             @clickChart="handleChartClick" smooth :custom-option="customOption" ref="chart" @legendChanged="legendChanged"/>
      <span v-else class="nodata">暂无数据</span>
      <breaker-trends-modal :default-date="selectedDate" :options="dateTypes" :selected="type" :visible="showModal"
                            @close="showModal = false"/>
    </div>
  </card-layout>
</template>

<script>
import Lines from "./line"
import BreakerTrendsModal from "./breakerTrendsModal"
import {get} from "lodash"
import api from "api"
import http from "http"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import {getDateByMonthDate} from "../../../utils/date"
import Dropdown from "view/center/common/dropdown.vue"

export default {
  name: "breakerTrends",
  components: {
    Dropdown,
    Lines,
    BreakerTrendsModal,
    CardLayout
  },
  data() {
    return {
      colorList: ["#FFBB33", "#EE4A56"],
      showModal: false,
      selectedDate: "",
      chartData: {},
      customOption: {
        legend: {
          right: "center"
        },
        grid: {
          top: 35
        },
        yAxis: {minInterval: 1}
      },
      dateTypes: [
        {value: "3", name: "今日"},
        {value: "4", name: "近一周"},
        {value: "2", name: "近一月"},
        {value: "5", name: "本季度"},
        {value: "1", name: "近一年"}
      ],
      type: "2",
      unit: "台"
    }
  },
  watch: {
    type() {
      // this.loadData()
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer5Min", this.loadData)
    this.loadData()
  },
  methods: {
    legendChanged(params){
      const keys = Object.values(params)
      let result = keys.some((item)=>{
        return item == true
      })
      if (result) {
        this.unit = "台"
      }else{
        this.unit = ""
      }
    },
    handleChartClick(seriesIndex, dataIndex) {
      const monthDate = get(this.chartData, `xlist[${dataIndex}]`)
      this.selectedDate = getDateByMonthDate(monthDate)
      this.$refs.chart.hideTip()
      this.showModal = true
    },
    changeDateType(command) {
      this.type = command
      this.loadData()
    },
    loadData() {
      http(api.ProjectHomeDeviceTrendNew, {type: this.type}).then(res => {
        this.$set(this.chartData, "ymap", res.ymap)
        this.$set(this.chartData, "xlist", res.xlist)

      })
    }

  }
}
</script>

<style lang="less" scoped>
.breaker-trends {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}
</style>
