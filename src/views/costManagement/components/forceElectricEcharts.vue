<template>
  <div class="forceElectricEcharts">
    <div class="forceElectricEcharts_title">
      <p class="title">力调电费</p>
      <div class="buttons">
        <span @click="openElectricTable">功率因数调整电费表</span>
        <el-button @click="downloads">
          <svg-icon icon-class="export2" class-name="operIcon" />
        </el-button>
      </div>
    </div>
    <div class="tips" v-if="Number(forceElectricObj?.leftChart?.powerPrice) > 0">
      <svg-icon icon-class="basicElectricleafs" class-name="leafIcon" />
      <div class="tips_text">
        <span class="tips_text2">
          当前罚款较多，总罚款
          <span class="tips_text3">{{ forceElectricObj.leftChart.powerPrice }}</span>
          元，通过合理的无功补偿，可以提高功率因素，避免罚款。
        </span>
      </div>
    </div>
    <div class="forceElectricEcharts_content" ref="charts2">
      <div class="content_left" v-if="forceElectricObj.showed" >
        <div v-if="forceElectricObj == null || forceElectricObj.leftChart == null || !(forceElectricObj.showed)" 
          class="nodata">暂无数据</div>
        <forcePie v-else :forceElectricObj="forceElectricObj"></forcePie>
      </div>
      <div class="content_right" :style="{width:forceElectricObj.showed?'80%':'100%'}">
        <forceBar :forceElectricObj="forceElectricObj" :forceBarWidth="forceElectricObj.showed ? '80%' : '100%'">
        </forceBar>
      </div>
    </div>
    <powerFactor :visible.sync="isPowerFactor" :forceElectricObj="forceElectricObj"></powerFactor>
  </div>
</template>

<script>
// import http from "http"
// import api from "api"
import {mapGetters} from "vuex"
import forcePie from "./forcePie.vue"
import forceBar from "./forceBar.vue"
import powerFactor from "./powerFactor.vue"
import {screenshotDomToPng} from "utils/exports"
export default {
  name: "forceElectricEcharts",
  props: {
    timeData: String,
    forceElectricObj: Object
  },
  components: {
    forcePie,
    forceBar,
    powerFactor
  },
  data() {
    return {
      isPowerFactor: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    downloads() {
      let title = this.timeData + this.getStationInfo.projectName + "力调电费数据图表"
      screenshotDomToPng(this.$refs.charts2, title, {scale: 1.5})
    },
    openElectricTable() {
      this.isPowerFactor = true
    },
    handleCancel() {
      this.isPowerFactor = false
    }
  }
}
</script>

<style scoped lang="less">
.forceElectricEcharts {
  width: 100%;
  // height: 367px;
  // height: 100%;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  padding: 10px 16px;

  .forceElectricEcharts_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    .title {
      font-weight: bold;
      font-size: 18px;
      color: var(--fontColorTitle);
    }

    .buttons {
      display: flex;
      align-items: center;

      span {
        font-weight: 400;
        font-size: 14px;
        color: var(--themeColor);
        margin-right: 32px;
        cursor: pointer;
      }

      .el-button {
        width: 32px;
        height: 32px;
        padding: 0;
      }

      .operIcon {
        width: 16px;
        height: 16px;
      }
    }
  }

  .tips {
    width: 100%;
    height: 40px;
    background: rgba(242, 162, 48, 0.1);
    border-radius: 8px;
    border: 1px solid #F2A230;
    padding: 8px 24px;
    line-height: 40px;
    display: flex;
    align-items: center;
    margin-bottom: 10px;

    .leafIcon {
      width: 32px;
      height: 32px;
    }

    .tips_text {
      font-family: PingFangSC, PingFang SC;
      color: #F2A230;

      .tips_text1 {
        font-size: 16px;
        font-weight: 500;
      }

      .tips_text2 {
        font-size: 14px;
        font-weight: 400;

        .tips_text3 {
          font-size: 18px;
          font-weight: 600;
        }
      }
    }
  }

  .forceElectricEcharts_content {
    // height: calc(100% - 100px);
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--background1stLvContainer);
    margin-bottom: 20px;

    .content_left {
      width: 20%;
      height: 100%;

      .nodata {
        text-align: center;
        color: var(--fontColorSecondary);
        font-size: 16px;
        margin: 0 auto;
        line-height: 230px;
      }
    }

    .content_right {
      width: 80%;
      height: 100%;
    }
  }
}
</style>
