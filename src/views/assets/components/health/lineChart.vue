<template>
  <div class="echart" style="height:100%;width:100%">
    <div ref="myChart" class="bg" :style="{ width: '100%', height: '100%' }"></div>
  </div>
</template>

<script>
import {forEach, map} from "lodash"
import {getCommonAxisX, getCommonAxisY2, getCommonTooltip, getGradientLineSeries2, other} from "../../utils/chartHealth"

export default {

  data() {
    return {
      myChart: null
    }
  },
  mounted() {
    this.naysss()
  },
  components: {},
  props: {
    chartDate: {
      type: Object
    },
    colors: {
      type: Array
    },
    grid: {
      type: Object,
      default: () => {
      }
    },
    axisOffset: {
      type: Number
    }
  },
  methods: {
    naysss() {
      const units = map(this.chartDate.legends, "unit")
      const tooltip = getCommonTooltip(units)
      let xAxis = {}
      const others = other("30", "circle")
      const grid = {...others.grid, ...this.grid}
      const yAxis = []
      let DIS = {}
      xAxis = getCommonAxisX(this.chartDate.xList)
      forEach(this.chartDate.legends, (v, index) => {
        const offset = Math.max(index - 1, 0) * this.axisOffset
        yAxis.push({...getCommonAxisY2(v, index), offset})
        DIS[v.unit] = index
      })
      // this.ylist = Object.keys(res.ymap).sort();
      const series = []
      forEach(this.chartDate.yList, (v, index) => {

        series.push(getGradientLineSeries2(v.type, v.list, this.colors[index], DIS[v.unit]))
      })
      let option = {
        ...others,
        grid,
        tooltip,
        xAxis,
        yAxis,
        series
      }
      this.drawLine(option)
    },
    drawLine(option) {
      // this.dataNO = true;
      // this.$forceUpdate();
      // 基于准备好的dom，初始化echarts实例
      this.myChart = this.$echarts.init(this.$refs.myChart)
      // 绘制图表
      this.myChart.setOption(option, true)
    }
  }
}
</script>
<style lang="less" scoped>
.tittop {
  display: flex;
  color: #fff;
  justify-content: space-between;
  width: 90%;
  margin: 10px auto 0 auto;
}

.coll {
  color: #27f5ff !important;
}
</style>
