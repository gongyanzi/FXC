<template>
  <card-layout title="光伏发电量排行">
    <dropdown slot="card-title" :options="dateTypes" :selected="dateType" @change="changeDateType"/>
    <div class="sites-top-power">
      <div class="above-chart">

        <span v-if="hasData" class="chart-unit">单位：{{ unit }}</span>
      </div>

      <rank-bar-chart v-if="hasData && chartData.data" class="bar-chart" :data="chartData" name="光伏发电量" :unit="unit"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import RankBarChart from "view/center/common/rankBarChart.vue"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import Dropdown from "./dropdown"

export default {
  name: "phcEleRank",
  components: {
    Dropdown,
    CardLayout,
    RankBarChart
  },
  data() {
    return {
      chartData: {},
      dateTypes: [
        {value: "3", name: "今日"},
        {value: "4", name: "近一周"},
        {value: "2", name: "近一月"},
        {value: "5", name: "本季度"},
        {value: "1", name: "近一年"}
      ],
      dateType: "2",
      unit: ""
    }
  },
  mounted() {
    this.loadData()
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  computed: {
    hasData() {
      return !!this.chartData?.data?.length
    }
  },
  methods: {
    changeDateType(type) {
      this.dateType = type
      this.loadData()
    },
    loadData() {
      http(api.getEmissionReductionRanking, {phcType: 1, type: this.dateType}).then(res => {
        this.chartData = {data: res.numList, projects: res.projectList}
        this.unit = res.enUnit
      })
    }
  }
}
</script>

<style lang="less" scoped>
.sites-top-power {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;

  .card-header-filters {
    position: absolute;
    right: 30px;
    top: 0;
    margin-top: 4%;
  }

  .bar-chart {
    width: 100%;
    height: 100%;
    flex: 1;
  }

  .nodata {
    height: 100%;
    display: flex;
    align-items: center;
    text-align: center;
    justify-content: space-around;
    color: rgba(255, 255, 255, 0.8);
  }
}

.above-chart {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;

  .chart-unit {
    color: rgba(216, 240, 255, 0.8);
    font-size: 12px;
    line-height: 17px;
    align-self: end;
    margin: 0 8px 0 auto;
  }
}
</style>
