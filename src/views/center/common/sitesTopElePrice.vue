<template>
  <card-layout title="费用排行榜">
    <dropdown slot="card-title" :options="dateTypes" :selected="filter.dateType" @change="changeDateType"/>
    <div class="sites-top-ele-card">
      <!--      <div class="energy-types">-->
      <!--        <span v-for="type in energyTypes" :key="type.value"-->
      <!--              :class="{'is-active': filter.energyType === type.value}" class="energy-type"-->
      <!--              @click="filter.energyType = type.value">{{ type.name }}</span>-->
      <!--      </div>-->
      <solid-bar-chart isCenter v-if="hasData" :chart-data="chartData" :colors="colors" :draw-shadow="false" :grid="grid"
                       :tooltip="tooltip" :x-axis="xAxis" :y-axis="yAxis" class="bar-chart"
                       show-label bar-label-color="rgba(216,240,255,0.8)"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </card-layout>
</template>

<script>
import SolidBarChart from "../../../components/charts/solidBarChart"
import {get, map} from "lodash"
import Dropdown from "./dropdown"
import bus from "../../../components/common/bus"
import {getCenterAxisX, getCenterAxisY, getCenterTooltip} from "../js/chart"
import CardLayout from "./cardLayout"
import {mockPriceRank} from "../js/mockData"

const ODD_COLORS = ["rgba(207, 231, 47, 1)", "rgba(207, 231, 47, 0)", "rgba(207, 231, 47, 0.62)", "rgba(207, 231, 47, 0)", "rgba(207, 231, 47, 1)"]
const EVEN_COLORS = ["rgba(0, 255, 231, 1)", "rgba(0, 255, 231, 0)", "rgba(0, 255, 231, 0.62)", "rgba(0, 255, 231, 0)", "rgba(8, 255, 255, 1)"]

export default {
  name: "sitesTopElectric",
  components: {
    SolidBarChart,
    Dropdown,
    CardLayout
  },
  props: {
    energyTypes: Array
  },
  data() {
    return {
      chartData: {},
      yAxis: {},
      dateTypes: [
        // {value: '03', name: '近一年'},
        {value: "02", name: "近一月"}
        // {value: '01', name: '今日'},
      ],
      filter: {
        dateType: "02",
        energyType: "01"
      },
      grid: {
        top: 30,
        bottom: 5,
        left: 5,
        right: 10,
        containLabel: true
      },
      hasData: false
    }
  },
  mounted() {
    this.initAxisY()
    this.loadData()
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  watch: {
    filter: {
      handler() {
        this.loadData()
      },
      deep: true
    }
  },
  computed: {
    colors() {
      return [map(get(this.chartData, "yList[0]"), (value, i) => (i + 1) % 2 === 0 ? EVEN_COLORS : ODD_COLORS)]
    },
    xAxis() {
      const xAxis = getCenterAxisX(this.chartData.xList, false)
      xAxis.axisLabel.width = 55
      xAxis.axisLabel.overflow = "truncate"
      xAxis.axisLabel.ellipsis = "..."
      xAxis.axisLabel.hideOverlap = false
      xAxis.axisLabel.interval = 0
      return xAxis
    },
    tooltip() {
      return getCenterTooltip(this.chartData.unit)
    }
  },
  methods: {
    changeDateType(dateType) {
      this.filter.dateType = dateType
    },
    initAxisY() {
      this.yAxis = getCenterAxisY("元")
    },
    loadData() {
      // this.hasData=false
      // http(api.getStationPrice, this.filter).then(res => {
      const {xlist, ylist} = mockPriceRank
      this.hasData = !!ylist && !!ylist.length
      this.chartData = {
        xList: xlist,
        yList: [ylist || []],
        legends: ["电费"],
        unit: "元"
      }
      // }).catch(() => this.hasData = false)
    }
  }
}
</script>

<style lang="less" scoped>
.sites-top-ele-card {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  .bar-chart {
    width: 100%;
    height: 100%;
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

.card-header-filters {
  position: absolute;
  right: 30px;
  top: 0;
  margin-top: 4%;
}
</style>
