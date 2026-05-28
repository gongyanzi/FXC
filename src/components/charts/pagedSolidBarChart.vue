<template>
  <div class="paged-solid-bar-chart">
    <template v-if="hasData">
      <solid-bar-chart :chart-data="pagedChartData" :grid="grid" :bar-width="barWidth" :colors="colors"
                       :tooltip="tooltip" :y-axis="yAxis" :x-axis="xAxis" :draw-shadow="drawShadow"
                       :show-legend="showLegend" :legend-pos="legendPos" class="chart" :show-label="showLabel"/>
      <chart-pagination v-if="totalPage>1" :total-page="totalPage" :page-size="pageSize" :current="current"
                        :autoplay="autoplay" @changeCurrent="changeCurrentPage" class="pagination"/>
    </template>

    <span v-else class="nodata">暂无数据</span>
  </div>
</template>

<script>
import ChartPagination from "./chartPagination"
import SolidBarChart from "./solidBarChart"
import {map, slice} from "lodash"

export default {
  name: "pagedSolidBarChart",
  components: {
    ChartPagination,
    SolidBarChart
  },
  props: {
    pageSize: Number,
    autoplay: Boolean,
    chartData: {}, //  {xList: [], yList:[[60,140,160]], legends: [], unit: ''}
    // 颜色渐变：顶部单色，左侧面: 从上到下 leftStart->mid， 右侧面：mid -> rightEnd
    colors: Array, // [[leftStart, leftEnd, rightStart, rightEnd, top]],
    drawShadow: {
      type: Boolean,
      default: true
    },
    showLabel: Boolean,
    xAxis: {},
    yAxis: {},
    showLegend: Boolean,
    legendPos: String,
    grid: {
      type: Object,
      default: () => ({
        top: 50,
        bottom: 10,
        left: 20,
        right: 10,
        containLabel: true
      })
    },
    tooltip: {},
    barWidth: {
      type: Number,
      default: 22
    }
  },
  computed: {
    hasData() {
      return this.chartData && this.chartData.xList && this.chartData.xList.length
    },
    totalPage() {
      if (this.hasData && this.pageSize) {
        return Math.ceil(this.chartData.xList.length / this.pageSize)
      }
      return 1
    },
    pagedChartData() {
      if (this.totalPage > 1) {
        const start = (this.current - 1) * this.pageSize
        const end = start + this.pageSize
        const xList = slice(this.chartData.xList, start, end)
        const yList = map(this.chartData.yList, list => slice(list, start, end))
        return {...this.chartData, xList, yList}
      }
      return this.chartData
    }
  },
  data() {
    return {
      current: 1
    }
  },
  methods: {
    changeCurrentPage(index) {
      this.current = index
    }
  }
}
</script>

<style scoped lang="less">
.paged-solid-bar-chart {
  display: flex;
  flex-direction: column;

  .chart {
    width: 100%;
    height: 200px;
    flex: 1;
  }

  .pagination {
    width: 100%;
    flex-shrink: 0;
    margin: 0;
  }
}

.nodata {
  height: 100%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: var(--fontColorDisabled);
  font-size: 12px;
  line-height: 300px;
}
</style>
