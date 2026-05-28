<template>
  <div class="cabinet-top-panel-new-container">
    <div class="cabinet-top-message">
      <div class="cabinet-top-message-left">
        <p class="name">
          NDM5E-11
        </p>
        <p class="name-desc">
          <span class="name-des">
            总称：NDB5E系列小型断路器
          </span>
          <span class="divider"></span>
          <span>编号：NDB5E</span>
        </p>
      </div>
      <div class="cabinet-top-message-right">
        <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-location" class-name="btn-icon"></svg-icon>
        </div>
        <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-sjt" class-name="btn-icon"></svg-icon>
        </div>
        <div class="btn-divider"></div>
        <!-- <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-video" class-name="btn-icon"></svg-icon>
        </div> -->
        <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-singleline" class-name="btn-icon"></svg-icon>
        </div>
        <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-zcgl" class-name="btn-icon"></svg-icon>
        </div>
        <!-- <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-3d" class-name="btn-icon"></svg-icon>
        </div> -->
        <div class="btn-divider"></div>
        <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-sbbd" class-name="btn-icon"></svg-icon>
        </div>
        <!-- <div class="cabinet-btn">
          <svg-icon icon-class="cabinet-ymbj" class-name="btn-icon"></svg-icon>
        </div> -->
      </div>
    </div>
    <div class="cabinet-mid-card-list">
      <div class="cabinet-mid-card-item" v-for="item in cardList" :key="item.type">
        <div class="card-title">
          <p class="card-title-name">
            {{ item.name }}
          </p>
          <span class="card-title-btn" v-if="item.hasBind">
            <svg-icon icon-class="cabinet_menu" class-name="btn-icon"></svg-icon>
          </span>
        </div>
        <div class="card-content">
          <!-- <cabinetLoadRate v-if="item.type === 'load'" :key="item.type+'loadRate'" 
            :averageDailyLoad="pdfLoadInfo.averageDailyLoad" :refName="item.type+'loadRate'"
              :maximumDailyLoad="pdfLoadInfo.maximumDailyLoad" 
              :load-rate="pdfLoadInfo.loadRatio"></cabinetLoadRate> -->
          <cabinetLoadRate v-if="item.type === 'load'"></cabinetLoadRate>
          <div v-if="item.type === 'busBarTemperature'" class="bus-bar-content">
            <div class="bus-bar-item">
              <el-progress :format="formatPercentage" width="93" type="dashboard" :percentage="percentage"
                :color="colors"></el-progress>
              <div class="circleCenter">
                <div class="circle-content"><span class="circle a-item"></span></div>
                <span class="name">A项</span>
              </div>
            </div>
            <div class="bus-bar-item">
              <el-progress :format="formatPercentage" width="93" type="dashboard" :percentage="40"
                :color="colors"></el-progress>
              <div class="circleCenter">
                <div class="circle-content"><span class="circle b-item"></span></div>
                <span class="name">B项</span>
              </div>
            </div>
            <div class="bus-bar-item">
              <el-progress :format="formatPercentage" width="93" type="dashboard" :percentage="60"
                :color="colors"></el-progress>
              <div class="circleCenter">
                <div class="circle-content"><span class="circle c-item"></span></div>
                <span class="name">C项</span>
              </div>
            </div>
          </div>
          <div v-if="item.type === 'environment'" class="environment-card-content">
            <div class="environment-card-item" v-for="item in environmentList" :key="item.name">
              <svg-icon :icon-class="item.icon" :class-name="item.state === 2
                ? 'environment-icon warn-color' : item.state === 0 
                ? 'environment-icon disable-color' : 'environment-icon'"></svg-icon>
              <div class="environment-card-item-message">
                <p class="environment-card-item-message-title">{{ item.name }}</p>
                <p :class="['environment-card-item-message-desc', item.state === 2 ? 'warn-color' 
                  : item.state === 0 ? 'disable-color' : '']">{{ item.value }}</p>
              </div>
            </div>
          </div>
          <faultAlarmInfoNew v-if="item.type === 'message'" :domain="domain" class="message-card-content">
          </faultAlarmInfoNew>
        </div>
      </div>
    </div>
    <div class="cabinet-bot-card-list">
      <cabinetList></cabinetList>
    </div>
  </div>
</template>

<script>
import {Progress} from "element-ui"
import SvgIcon from "../../../../components/svg/svgIcon.vue"
import cabinetLoadRate from "./cabinetPie.vue"
import faultAlarmInfoNew from "./faultAlarmInfoNew"
import cabinetList from "./cabinetList.vue"
export default {
  name: "CabinetTopPanelNew",
  inject: ["domain"],
  components: {
    elProgress: Progress,
    SvgIcon,
    cabinetLoadRate,
    faultAlarmInfoNew,
    cabinetList
  },
  data() {
    return {
      percentage: 10,
      colors: [
        {color: "#f56c6c", percentage: 20},
        {color: "#e6a23c", percentage: 40},
        {color: "#5cb87a", percentage: 60},
        {color: "#1989fa", percentage: 80},
        {color: "#6f7ad3", percentage: 100}
      ],
      cardList: [
        {
          name: "负荷信息",
          type: "load",
          hasBind: true,
          showBindBtn: false
        },
        {
          name: "母排温度",
          type: "busBarTemperature",
          hasBind: true,
          showBindBtn: false
        },
        {
          name: "环境信息",
          type: "environment",
          hasBind: false,
          showBindBtn: false
        },
        {
          name: "事件信息",
          type: "message",
          hasBind: false,
          showBindBtn: false
        }

      ],
      pdfLoadInfo: {
        averageDailyLoad: 100,
        maximumDailyLoad: 200,
        loadRatio: 24
      },
      environmentList: [
        {icon: "env1", value: "32℃", name: "温度", state: 2},
        {icon: "env2", value: "32℃", name: "湿度", state: 1},
        {icon: "env3", value: "无烟", name: "烟雾", state: 1},
        {icon: "env4", value: "正常", name: "水浸", state: 1},
        {icon: "env5", value: "未绑定", name: "粉尘", state: 0},
        {icon: "env6", value: "正常", name: "门禁", state: 1}
      ],
      messageList: [
        {msg: "1#楼A区1层1#楼A区1层1#楼A区1层1#楼A区1层", value: "故障", state: 2},
        {msg: "1#楼A区1层", value: "故障", state: 2}
      ]
    }
  },
  mounted() {
  },
  methods: {
    formatPercentage(percentage) {
      return percentage + "℃"
    }
  }
}
</script>

<style lang="less" scoped>
.cabinet-top-panel-new-container {
  display: flex;
  flex-direction: column;
  width: 100%;

  .cabinet-top-message {
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--background1stLvContainer);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;

    &-left {
      font-size: 16px;
      font-weight: 400;
      color: var(--fontColorRegular);
      line-height: 16px;

      .name {
        font-size: 24px;
        font-weight: 500;
        color: var(--fontColorTitle);
        line-height: 24px;
        margin-right: 16px;
        margin-bottom: 8px;

        &.overflow {
          max-width: 20%;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }

        &-desc {
          display: flex;
          align-items: center;
        }
      }

      .divider {
        display: inline-block;
        background: var(--border);
        height: 16px;
        width: 1px;
        margin: 0 16px;
      }
    }

    &-right {
      display: flex;
      align-items: center;

      .cabinet-btn {
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        background: var(--backgroundWhole);
        border-radius: 4px;

        .btn-icon {
          width: 16px;
          height: 16px;
        }

        &+.cabinet-btn {
          margin-left: 8px;
        }
      }

      .btn-divider {
        height: 40px;
        width: 1px;
        margin: 0 16px;
        background: var(--border);
      }
    }
  }

  .cabinet-mid-card-list {
    width: 100%;
    display: flex;
    align-content: center;
    margin-top: 16px;

    .cabinet-mid-card-item {
      height: 184px;
      width: calc((100% - 48px) / 3);
      flex: 1;
      overflow: hidden;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: var(--background1stLvContainer);
      padding: 16px;
      display: flex;
      flex-direction: column;

      &+.cabinet-mid-card-item {
        margin-left: 16px;
      }

      .card-title {
        flex-shrink: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;

        &-name {
          font-weight: bold;
          font-size: 16px;
          color: var(--fontColorTitle);
          line-height: 16px;
          text-align: left;
        }

        &-btn {
          .btn-icon {
            width: 16px;
            height: 16px;
            cursor: pointer;
          }
        }
      }

      .card-content {
        flex-grow: 1;
        display: flex;
        height: 131px;
        width: 100%;
      }
    }
  }

  .cabinet-bot-card-list {
    width: 100%;
    flex: 1;
    margin-top: 16px;
    background: var(--background1stLvContainer);
    border-radius: 8px;
    padding: 16px;
  }
}

.bus-bar-content {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .bus-bar-item {
    flex: 1;
    position: relative;

    /deep/.el-progress__text {
      font-size: 18px !important;
      font-weight: bold;
    }

    .circleCenter {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, 50%);

      .circle-content {
        width: 24px;
        display: flex;
        justify-content: center;
      }

      .circle {
        width: 8px;
        height: 8px;
        border-radius: 50%;

        &.a-item {
          background: var(--warn);
        }

        &.b-item {
          background: var(--decideButton);
        }

        &.c-item {
          background: var(--error);
        }
      }

      .name {
        font-size: 14px;
        color: var(--fontColorSecondary);
        line-height: 15px;
      }
    }
  }
}

.environment-card-content {
  flex-grow: 1;
  display: flex;
  flex-wrap: wrap;
  padding-top: 20px;
  justify-content: space-between;

  .environment-card-item {
    width: calc((100% - 16px) / 3);
    height: fit-content;
    display: flex;

    .environment-icon {
      width: 32px;
      height: 32px;
      margin-right: 8px;
      color: var(--themeColor);

      &.warn-color {
        color: var(--error);
      }

      &.disable-color {
        color: var(--fontColorDisabled);
      }
    }

    &-message {
      font-size: 14px;
      color: var(--fontColorSecondary);
      line-height: 16px;

      &-desc {
        font-weight: bold;
        color: var(--fontColorTitle);
        margin-top: 4px;

        &.warn-color {
          color: var(--error);
        }

        &.disable-color {
          color: var(--fontColorDisabled);
        }
      }
    }

  }
}

.message-card-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  margin-top: 10px;

  .message-card-item {
    display: flex;
    align-items: center;

    .left-buttons {
      flex-shrink: 0;
    }

    .right-message {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
