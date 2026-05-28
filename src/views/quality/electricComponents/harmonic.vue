<template>
  <div class="rankLayout">
    <div class="titleBox">
      <div class="title">
        谐波
        <!-- <div class="devInterValue"><span>频率偏差国际值≤±0.2</span></div> -->
      </div>
      <div class="titleRight">
        <!-- <el-radio v-model="type" label="1">偏差</el-radio>
        <el-radio v-model="type" label="2">有效值</el-radio> -->
        <el-button v-if="chartData.xcoordinate && chartData.xcoordinate.length" class="downloads" @click="downloads">
          <svg-icon icon-class="export2" class-name="operIcon"/>
        </el-button>
      </div>
    </div>
    <div class="rankChart">
      <detailChart class="charts" :data="chartData" @getChartRef="getChartRef" />
    </div>
  </div>
</template>

<script>
// import {radio} from "element-ui"
import {screenshotDomToPng} from "utils/exports"
import {mapGetters} from "vuex"
import detailChart from "./detailChart.vue"

export default {
  props: {
    chartData: Object,
    time: String
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"])
  },
  data() {
    return {
      type: "1"
    }
  },
  components: {
    // elRadio: radio,
    detailChart
  },
  methods: {
    getChartRef(harmonicChart){
      this.harmonicChart = harmonicChart
    },
    // 下载
    downloads() {
      let title = `${this.time}} ${this.getStationInfo.projectName}谐波曲线.png`
      screenshotDomToPng(this.harmonicChart, title, {scale: 1.5})
    }
  }
}
</script>
<style lang="less" scoped>
.rankLayout {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  padding: 0 16px 16px;
  display: flex;
  flex-direction: column;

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

      .downloads{
        width: 40px;
        height: 40px;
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
  flex: 1;
  display: flex;
  flex-direction: column;

  .charts {
    width: 100%;
    height: 100%;
  }
}

/deep/ .el-dialog__header {
  padding: 23px 20px;
}
</style>
