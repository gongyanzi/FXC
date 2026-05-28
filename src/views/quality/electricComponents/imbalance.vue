<template>
  <div class="rankLayout" ref="suibiandeqiming">
    <div class="titleBox">
      <div class="title">三相不平衡
        <div class="devInterValue"><span>频率偏差国际值≤±0.2</span></div>
      </div>
      <div class="titleRight">
        <el-radio-group v-if="chartData.xlist && chartData.xlist.length" v-model="meType">
          <el-radio-button :label="'1'">电流</el-radio-button>
          <el-radio-button :label="'2'">电压</el-radio-button>
        </el-radio-group>
        <el-button v-if="chartData.xlist && chartData.xlist.length" class="downloads" @click="downloads">
          <svg-icon icon-class="export2" class-name="operIcon"/>
        </el-button>
      </div>
    </div>
    <div class="rankChart">
      <three-phase-charts v-if="lcUcNum != null && laUaNum != null && lbUbNum != null" class="chartThreePhase"
        :lcUcNum="lcUcNum" :laUaNum="laUaNum" :lbUbNum="lbUbNum"/>
      <div class="chartThreePhase nodata">暂无数据</div>
      <div v-if="chartData.xlist && chartData.xlist.length > 0" id="line" class="chartLine"
        ref="chartLine">
      </div>
      <div v-else class="chartLine nodata">暂无数据</div>
    </div>
  </div>
</template>
<script>
import * as echarts from "echarts"
import {RadioButton, RadioGroup} from "element-ui"
import {screenshotDomToPng} from "utils/exports"
import {mapGetters} from "vuex"
import {getDataZoom} from "../../energyMag/js/chart"
import threePhaseCharts from "./threePhaseCharts.vue"

export default {
  props: {
    chartData: Object,
    waveType: Number,
    time: Array
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"])
  },
  data() {
    return {
      lcUcNum: null,
      laUaNum: null,
      lbUbNum: null,
      myChart: "",
      meType: "",
      barColors: [
        ["rgba(0,216,195,0.1)", "rgba(255,255,255,0)", "#00D8C3"],
        ["rgba(0,216,195,0.1)", "rgba(255,255,255,0)", "#33BBFF"],
        ["rgba(217, 43, 56, 0.1)", "rgba(217, 43, 56, 0)", "#FFBB33"]
      ]
    }
  },
  components: {
    elRadioGroup: RadioGroup,
    elRadioButton: RadioButton,
    threePhaseCharts
  },
  mounted() {
    this.meType = String(this.waveType)
    // if(this.chartData.xlist && this.chartData.xlist.length){
    //   this.$nextTick(() => {
    //     this.getLine()
    //   })
    // }
    this.$nextTick(() => {
      if(this.chartData.xlist && this.chartData.xlist.length > 0){
        this.getLine()
      }
    })
  },
  watch: {
    meType(newVal, oldVal){
      console.log(newVal)
      // if(oldVal != ""){
      //   this.$emit("filtersSearch", false, newVal)
      // }
      if(oldVal != "" && this.chartData.xlist && this.chartData.xlist.length > 0){
        this.$nextTick(() => {
          this.myChart.clear()
          this.getLine()
        })
      }
    },
    getTheme(){
      this.$nextTick(() => {
        this.myChart.clear()
        this.getLine()
      })
    }
  },
  methods: {
    downloads() {
      let title = `${this.time[0]}-${this.time[0]} ${this.getStationInfo.projectName}三相不平衡曲线.png`
      screenshotDomToPng(this.$refs.chartLine, title, {scale: 1.5})
    },
    getLine() {
      let chartDom = document.getElementById("line")
      this.myChart = echarts.init(chartDom)
      let option

      let series = []
      for(let i in this.chartData.ylist){
        series.push({
          name: i,
          data: this.chartData.ylist[i],
          type: "line",
          itemStyle: {
            color: this.barColors[i][2]
          },
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: this.barColors[i][0] // 0% 处的颜色
                },
                {
                  offset: 1,
                  color: this.barColors[i][1] // 100% 处的颜色
                }
              ],
              global: false // 缺省为 false
            }
          }
        })
      }
      option = {
        legend: {
          data: ["A相", "B相", "C相"],
          textStyle: {
            color: document.documentElement.style.getPropertyValue("--border")
          }
        },
        tooltip: {
          show: true
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: this.chartData.xlist,
          axisLine: {
            show: true,
            lineStyle: {
              color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
            }
          },
          axisLabel: {
            show: true,
            color: document.documentElement.style.getPropertyValue("--fontColorSecondary")
          }
        },
        yAxis: [{
          type: "value",
          name: "",
          position: "left",
          splitLine: {
            show: true,
            lineStyle: {
              color: document.documentElement.style.getPropertyValue("--border")
            }
          },
          axisLabel: {
            formatter: "{value} %"
          }
        }, {
          type: "value",
          name: "V",
          min: 0,
          max: 3,
          position: "right",
          nameTextStyle: {
            padding: [0, 0, 0, 25]
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: document.documentElement.style.getPropertyValue("--border")
            }
          }
        }],
        dataZoom: getDataZoom(),
        series: series,
        grid: {
          top: 50,
          bottom: 50,
          left: 10,
          right: 40,
          containLabel: true
        }
      }
      option && this.myChart.setOption(option)
    }
  }
}
</script>
<style lang="less" scoped>
.rankLayout {
  width: 100%;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  padding: 0 16px 16px;

  .titleBox {
    width: 100%;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .title {
      height: 50px;
      line-height: 50px;
      font-size: 18px;
      color: var(--fontColorTitle);
      font-weight: bold;
      display: flex;
      align-items: center;

      .devInterValue{
        display: flex;
        justify-content: flex-end;
        margin-left: 8px;

        span{
          height: 28px;
          padding: 0 12px;
          background-color: var(--errorAlpha10Per);
          border-radius: 4px;
          color: var(--error);
          line-height: 28px;
          text-align: center;
          font-size: 14px;
        }
      }
    }

    .titleRight {
      display: flex;
      align-items: center;

      /deep/ .el-radio-group{
        width: 98px;
        height: 34px;
        padding: 2px;
        box-sizing: border-box;
        border-radius: 6px;
        background-color: var(--infoBtnColor);
        display: flex;
        justify-content: space-between;
        
        .el-radio-button{
          width: 46px;
          height: 30px;

          .el-radio-button__inner{
            width: 46px;
            height: 30px;
            background-color: transparent;
            border: none;
            line-height: 30px;
            text-align: center;
            color: var(--fontColorTitle);
            padding: 0;
            box-shadow: none;
            border-radius: 6px;
          }
        }

        .is-active{
          .el-radio-button__inner{
            background-color: var(--background1stLvContainer);
            color: var(--fontColorTitle);
          }
        }
      }

      .downloads{
        width: 34px;
        height: 34px;
        padding: 0;
        margin-left: 16px;
        .operIcon {
          width: 16px;
          height: 16px;
        }
      }
    }
  }
}

.rankChart {
  width: 100%;
  height: 100%;
  display: flex;

  .chartThreePhase {
    width: 384px;
    height: calc(100% - 40px);
  }

  .chartLine {
    flex: 1;
    height: calc(100% - 40px);
  }

  .nodata {
    line-height: 265px;
    text-align: center;
    color: var(--fontColorDisabled);
    font-size: 12px;
  }
}
/deep/ .el-dialog__header {
  padding: 23px 20px;
}
</style>
