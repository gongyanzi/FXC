<template>
  <card-layout title="异常用电统计" @changeDateType="handleDateChange" @collapse="changeCollapse">
    <div class="comprehensive-card">
      <div class="sort" @click="handleSort">排序<img :src="$loadImg(sortIcon)" :class="[sort]" /></div>
      <stack-solid-bar-chart v-if="hasData" class="chart" :colors="colors" :chart-data="chartData"
        :custom-option="customOption" no-shadow />
      <span class="nodata" v-else>暂无数据</span>
    </div>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayout"
import {isEqual, map, orderBy, unzip} from "lodash"
import bus from "../../../components/common/bus"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import StackSolidBarChart from "../chart/stackSolidBarChart.vue"
import CardScript from "./cardScript"

export default {
  name: "comprehensive",
  components: {
    CardLayout,
    StackSolidBarChart
  },
  props: {
    visible: Boolean
  },
  mixins: [CardScript],
  data() {
    return {
      type: "",
      colors: [
        ["#2EF1B4", "#3cf8bd", "#23be8e"],
        ["#F4E430", "#f5e647", "#d2c10b"],
        ["#f84d48", "#f5645f", "#d2433f"],
        ["#2693FF", "#369afd", "#1e72c5"],
        ["#B3D9FF", "#b8d8f8", "#6a90b6"],
        ["#6D6DD9", "#8484ec", "#4c4c9d"],
        ["#B8E24B", "#d1f575", "#8ba93a"],
        ["#FF912B", "#f3a862", "#b96b23"],
        ["#E419CA", "#f840e0", "#a41792"],
        ["#2FEA55", "#67f183", "#21a43c"],
        ["#04CCF3", "#3eceea", "#098ca6"],
        ["#294EFF", "#4b6afc", "#1b33a4"],
        ["#722ED1", "#995bef", "#461b81"],
        ["#E865DF", "#e17dda", "#9a3f93"],
        ["#CFB071", "#ecd4a2", "#a48b59"]
      ],
      resData: {},
      sort: "desc",
      chartData: {}
    }
  },
  mounted() {
    bus.$on("refreshHomeCenterCardPer5Min", this.loadData)
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    sortIcon() {
      return `/center/sort-${this.sort}.svg`
    },
    hasData() {
      return this.chartData?.xList?.length
    },
    customOption() {
      return {
        dataZoom: this.dataZoom,
        grid: {
          top: 35,
          bottom: this.dataZoom ? 18 : 0,
          left: 20,
          right: 10,
          containLabel: true
        },
        yAxis: {
          minInterval: 1,
          splitLine: {
            show: true,
            lineStyle: {
              type: [1, 3],
              dashOffset: 1,
              color: "#3F4D5F"
            }
          }
        },
        legend: {
          right: "",
          left: "center",
          icon: "circle",
          padding: [5, 150, 5, 5],
          type: "scroll",
          pageIconSize: 10,
          itemWidth: 5,
          itemHeight: 5,
          pageTextStyle: {
            color: "#C9CDD4"
          }
        },
        xAxis: {
          splitLine: {show: false},
          axisLabel: {
            color: document.documentElement.style.getPropertyValue("--chartLegend"),
            interval: 0,
            hideOverlap: true,
            overflow: "truncate"
          }
        }
      }
    },
    dataZoom() {
      const pageSize = 8
      if (pageSize && this.chartData?.xList?.length > pageSize) {
        const end = (pageSize / this.chartData.xList.length) * 100
        return [
          {
            type: "slider",
            start: 0,
            end,
            height: 6,
            left: 10,
            right: 4,
            bottom: 6,
            moveHandleStyle: {opacity: 0.5}
          },
          {type: "inside", start: 0, end}
        ]
      }
      return undefined
    }
  },
  methods: {
    handleChartData() {
      const xList = [], total = [], yList = []
      const data = orderBy(this.resData, ["totalNum"], [this.sort])
      const legends = map(data[0]?.detail, "name")
      data.map(domain => {
        xList.push(domain?.domainName)
        yList.push(map(domain?.detail, "value"))
        total.push(domain?.totalNum)
      })
      this.chartData = {
        xList,
        yList: unzip(yList),
        legends,
        total,
        unit: "次"
      }
    },
    handleSort() {
      this.sort = this.sort === "desc" ? "asc" : "desc"
    },
    loadData() {
      if (!this.visible || this.collapse) {
        return
      }
      http(api.electricalAbnormalList, {projectId: this.getStationCode, type: this.type})
        .then(res => {
          this.resData = res || []
        })
       
    },
    handleDateChange(type) {
      this.type = type
      this.loadData()
    }
  },
  watch: {
    resData(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.handleChartData()
      }
    }
  }
}
</script>

<style scoped lang="less">
.comprehensive-card {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;

  .chart {
    width: 100%;
    height: 100%;
  }
}

.nodata {
  margin: auto;
  font-size: 14px;
  color: #C9CDD4;
}

.sort {
  position: absolute;
  right: 0;
  top: 0;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #FFFFFF;
  line-height: 14px;
  display: flex;
  flex-direction: row;
  align-items: center;
  z-index: 99999;

  img {
    width: 14px;
    object-fit: contain;
    margin-left: 4px;
  }
}
</style>
