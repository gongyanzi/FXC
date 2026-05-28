<template>
  <card-layout title="能耗排行">
    <dropdown slot="card-title" :options="dateTypes" :selected="filter.type" @change="changeDateType"/>
    <div class="sites-top-power">
      <div class="above-chart">
<!--        <div class="energy-types">-->
<!--          <span v-for="type in energyTypes" :key="type.energyId"-->
<!--                :class="{'is-active': filter.energyType === type.value}" class="energy-type"-->
<!--                @click="filter.energyType = type.value">{{ type.name }}</span>-->
<!--        </div>-->
        <energyChoose class="energy-types" :energyTypes="energyTypes" :energyType.sync="filter.energyType"></energyChoose>
        <span v-if="hasData" class="chart-unit">单位：{{ unit }}</span>
      </div>

      <rank-bar-chart v-if="hasData" class="bar-chart" :data="chartData" :unit="unit" :name="name"/>

      <div v-else class="nodata">暂无数据</div>
    </div>
  </card-layout>
</template>

<script>
import Dropdown from "./dropdown"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
// import api from "api"
// import http from "http"
import RankBarChart from "view/center/common/rankBarChart.vue"
import {ENERGY_NAME} from "utils/constants"
import energyChoose from "view/center/common/energyChoose.vue"

export default {
  name: "siteTopPower",
  components: {
    energyChoose,
    Dropdown,
    CardLayout,
    RankBarChart
  },
  props: {
    energyTypes: Array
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
      filter: {
        type: "2",
        energyType: ""
      },
      unit: ""
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  computed: {
    hasData() {
      return !!this.chartData?.data?.length
    },
    name() {
      return `用${ENERGY_NAME[this.filter.energyType]}量`
    }
  },
  watch: {
    filter: {
      handler() {
        this.loadData()
      },
      deep: true,
      immediate: true
    },
    energyTypes: {
      immediate: true,
      handler() {
        this.filter.energyType = this.energyTypes?.[0]?.value
      }
    }
  },
  methods: {
    changeDateType(type) {
      this.filter.type = type
    },
    loadData() {
      // if (this.filter.energyType) {
      //   http(api.queryUseEnergySubBreakerCenter, this.filter)
      //     .then(res => {
      //       this.chartData = {data: res?.numList, projects: res?.projectList}
      //       this.unit = res?.enUnit
      //     })
      // } else {
      //   this.chartData = {}
      //   this.unit = ""
      // }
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

  .chart-unit {
    color: rgba(216, 240, 255, 0.8);
    font-size: 12px;
    line-height: 17px;
    align-self: end;
    margin-right: 8px;
  }
}

.energy-types {
  margin-bottom: 10px;
  margin-left: 0 !important;
}
</style>
