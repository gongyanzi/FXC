<template>
  <div class="changeChart">
    <div class="titleOper">
      <el-button :class="actChart == item.id ? 'operIcon show' : 'operIcon'" v-for="item in operData" :key="item.id"
        @click="changeChart(item)">
        <svg-icon :icon-class="actChart == item.id ? item.iconAct : item.icon" class-name="operIcons" />
      </el-button>
      <el-button class="btn" @click="onDownload">
        <svg-icon icon-class="export2" class-name="download" />
      </el-button>
    </div>
    <!-- <el-table v-if="tabelShow"  class="chartTable" :data="tableList" id="hidden-table" ref="table"
      style="width: 100%">
      <el-table-column v-for="item in chartData.xList" :key="item" :prop="item" :label="item" min-width="120px">
      </el-table-column>
    </el-table> -->
    <div ref="charts1" class="chart"></div>

  </div>
</template>
<script>
import {screenshotDomToPng} from "utils/exports"
import {getCommonAxisX, getCommonAxisY, getCommonTooltip, getDataZoom} from "../../../components/charts/chart"
// import {Table, TableColumn} from "element-ui"
export default {
  data() {
    return {
      tabelShow: false,
      actChart: "1",
      operData: [
        {
          icon: "chartTable",
          iconAct: "chartTableAct",
          id: "1"
        },
        {
          icon: "chartLine",
          iconAct: "chartLineAct",
          id: "2"
        }
        // {
        //   icon: "chartBar",
        //   iconAct: "chartBarAct",
        //   id: "3"
        // }
      ]
    }
  },
  components: {
    // elTable: Table,
    // elTableColumn: TableColumn
  },
  props: {
    chartData: {},
    tableList: [],
    chartName: {},
    unit: {type: String}
  },
  mounted() {
    this.drawChart()
  },
  methods: {
    // 下载
    onDownload() {
      let title = "数据报表（" + this.chartName + "）"
      screenshotDomToPng(this.$refs.charts1, title, {scale: 1.5})
      
    },
    changeChart(row) {
      this.actChart = row.id
      if (row.id == "1") {
        // 柱状
        this.tabelShow = false
        this.drawChart()
      } else if (row.id == "2") {
        // 柱状
        this.tabelShow = false
        this.drawChartLine()
      } else {
        this.tabelShow = true
        // this.drawChart()
      }
    },
    drawChart() {
      this.$nextTick(() => {
        const option = {
          backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
          tooltip: getCommonTooltip(this.unit),
          grid: {
            top: "8%",
            right: "5%",
            left: "5%",
            bottom: "12%",
            containLabel: true
          },
          xAxis: getCommonAxisX(this.chartData.xList, true),
          yAxis: getCommonAxisY(this.unit),
          dataZoom: getDataZoom(),
          series: [
            {
              name: "用电量",
              type: "bar",
              data: this.chartData.yList,
              barWidth: "24px",
              itemStyle: {
                normal: {
                  label: {
                    show: true,
                    rotate: 45
                  },
                  color: this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                    offset: 0,
                    color: document.documentElement.style.getPropertyValue("--themeColorAlpha10Per") // 0% 处的颜色
                  }, {
                    offset: 1,
                    color: document.documentElement.style.getPropertyValue("--themeColor")  // 100% 处的颜色
                  }], false),
                  shadowColor: document.documentElement.style.getPropertyValue("--themeColorAlpha10Per"),
                  shadowBlur: 4
                }
              },
              label: {
                normal: {
                  position: "top",
                  textStyle: {
                    color: document.documentElement.style.getPropertyValue("--fontColorSecondary"),
                    fontSize: 14,
                    rotate: 120
                  }
                }
              }
            }]
        }
        this.$echarts.init(this.$refs.charts1).setOption(option)
      })
    },
    drawChartLine() {
      this.$nextTick(() => {
        const option = {
          backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
          tooltip: getCommonTooltip(this.unit),
          grid: {
            top: "8%",
            right: "5%",
            left: "5%",
            bottom: "12%",
            containLabel: true
          },
          dataZoom: getDataZoom(),
          xAxis: getCommonAxisX(this.chartData.xList, true),
          yAxis: getCommonAxisY(this.unit),
          color: document.documentElement.style.getPropertyValue("--themeColor"),
          series: [
            {
              name: "用电量",
              data: this.chartData.yList,
              type: "line",
              smooth: true,
              z: 100,
              symbolSize: 0.1,
              label: {
                show: true,
                position: "top"
              },
              itemStyle: { //面积图颜色设置
                normal: {
                  color: "#00D8C3",
                  lineStyle: {
                    color: {
                      type: "linear",
                      x: 0,
                      y: 1,
                      x2: 1,
                      y2: 1,
                      colorStops: [
                        {
                          offset: 1,
                          color: "rgba(0, 216, 195, 0.01)" // 100% 处的颜色
                        },
                        {
                          offset: 0.5,
                          color: "#00D8C3" // 0% 处的颜色
                        },
                        {
                          offset: 0,
                          color: "rgba(0, 216, 195, 0.01)" // 100% 处的颜色
                        }
                      ],
                      globalCoord: true // 缺省为 false
                    },
                    width: 2
                  },
                  areaStyle: {
                    opacity: 0.3,
                    color: {
                      type: "linear",
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [
                        {
                          offset: 0,
                          color: "#00D8C3" // 0% 处的颜色
                        },
                        {
                          offset: 0.5,
                          color: "rgba(0, 216, 195, 0.01)" // 100% 处的颜色
                        },
                        {
                          offset: 1,
                          color: "rgba(0,0,0,0)" // 100% 处的颜色
                        }
                      ],
                      globalCoord: true // 缺省为 false
                    }
                  }
                }
              }
            }
          ]
        }
        this.$echarts.init(this.$refs.charts1).setOption(option)
      })
    }
  }
}
</script>
<style lang="less" scoped>
#hidden-table {
  display: inline-block;
}

.changeChart {
  padding: 16px;

  .titleOper {
    display: flex;
    justify-content: flex-end;

    .operIcon, .btn {
      width: 40px;
      height: 40px;
      border-radius: 4px;
      margin-right: 8px;
      cursor: pointer;
      background: var(--backgroundWhole);
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;

      .operIcons {
        width: 16px;
        height: 16px;
      }
    }
    .btn{
      background: none;
    }
    .show {
      background: var(--themeColor) !important;
    }

    .download {
      width: 13px;
      height: 13px;
    }
  }

  .chart {
    width: 100%;
    height: 500px;
  }

  .chartTable {
    margin-top: 30px;
    width: 100%;
    margin-bottom: 360px;
  }
}
</style>
