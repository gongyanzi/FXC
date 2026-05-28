<template>
  <div class="liquid-level-status">
    <span class="card-title">液位状态</span>
    <div ref="chart" class="chart"/>
    <div class="status-wrapper">
      <i class="el-icon-success"/>
      <span class="status">正常</span>
    </div>
  </div>
</template>

<script>
export default {
  name: "liquidLevelStatus",
  props: {
    level: Number,
    status: String
  },
  data() {
    return {
      chart: undefined,
      color: {
        light: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            {offset: 0, color: "rgba(0, 238, 227, 0)"},
            {offset: 1, color: "rgba(0, 216, 195, 0.40)"}
          ]
        },
        deep: {
          type: "linear",
          x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            {offset: 0, color: "rgba(0, 216, 195, 0.50)"},
            {offset: 1, color: "rgba(0, 216, 195, 1)"}
          ]
        }
      }
    }
  },
  mounted() {
    this.chart = this.$echarts.init(this.$refs.chart)
    this.drawChart()
  },
  methods: {
    drawChart() {
      this.chart?.setOption(this.getOption())
    },
    getOption() {
      return {
        tooltip: {
          show: false
        },
        grid: {
          top: 20,
          left: "2%",
          right: "2%",
          bottom: 10
        },
        xAxis: {
          data: [""],
          offset: 15,
          show: false
        },
        yAxis: {
          min: 0,
          max: 100,
          show: false
        },
        series: [
          {
            type: "bar",
            itemStyle: {
              color: this.color.light
            },
            barWidth: "80",
            data: [45],
            z: 10
          },
          {
            type: "bar",
            barGap: "-100%",
            itemStyle: {
              color: this.color.light
            },
            barWidth: "80",
            data: [100],
            z: 5
          },
          this.getPictorialBal([100], [0, -8], "rgba(0, 216, 195, 0.50)", 12, "end"), // 顶部椭圆
          this.getPictorialBal([45], [0, -8], this.color.deep, 12, "end"), // 液面椭圆
          this.getPictorialBal([45], [0, 8], "#fff", 12), // 底部椭圆
          this.getPictorialBal([45], [0, 8], this.color.deep, 12) // 底部椭圆
        ]
      }
    },
    getPictorialBal(data, offset, color, z, position) {
      return {
        name: "",
        type: "pictorialBar",
        symbolSize: [80, 20],
        symbolOffset: offset,
        barWidth: "50%",
        symbolPosition: position,
        z,
        color,
        data
      }
    }
  },
  watch: {
    level() {
      this.drawChart()
    }
  }
}
</script>

<style lang="less" scoped>
.liquid-level-status {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-bottom: 20px;

  .card-title {
    font-size: 14px;
    line-height: 20px;
    font-weight: bold;
    margin: 20px 20px 0;
  }

  .chart {
    height: 100%;
    width: 100%;
  }

  .status-wrapper {
    flex-shrink: 0;
    margin: 10px auto 20px;
    padding: 5px;
    text-align: center;
    background: #EAF7F9;
    color: #38CCBA;
    width: fit-content;

    .status {
      margin-left: 10px;
    }
  }
}
</style>
