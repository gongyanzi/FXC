<template>
  <div class="trans-top-panel-bottom">
    <div class="temperature-data content-bg card">
      <div class="status-data-wrapper">
        <div class="data-group">
          <div class="data-group-header">
            <span>设备温度</span>
            <!--          <i class="el-icon-more"/>-->
          </div>
          <!-- <div>{{ dataItems.temperature }}</div> -->
          <div class="data-group-wrapper temp">
            <template v-for="(item, index) in dataItems.temperature">
              <div :key="item.label" class="data-item">
                <span v-if="index > 0" class="item-line"></span>
                <img :src="$loadImg(item.icon)" />
                <div class="value-wrapper">
                  <p
                    class="value"
                    :style="{ color: item.color ? item.color : '' }"
                  >
                    {{ getTopValue(item.label) }}
                    <span class="threshold"></span>
                  </p>
                  <p class="label">{{ item.label }}</p>
                </div>
              </div>
            </template>
          </div>
        </div>
        <!-- env-trans-normal env-trans-alarm -->
        <div class="data-group">
          <div class="data-group-header martop">
            <span>温度报警信息</span>
          </div>
          <div class="data-group-wrapper" style="padding: 0;">
            <div
              v-for="item in dataItems.alarms"
              :key="item.label"
              class="data-item data-item-bottom"
              :class="getValue(item.path) == '报警' ? 'data-item-bottom-warn' : ''"
            >
              <template v-if="item.type !== 'placeholder'">
                <div class="data-item-left">
                  <svg-icon
                    :icon-class="getValue(item.path) == '报警' ? 'highTemperatureAlarm' : 'highTemperatureNormal'"
                    class-name="img-icon">
                  </svg-icon>
                  <p class="label">{{ item.label }}</p>
                </div>
                <span class="item-line"></span>
                <div class="value-wrapper">
                  <p
                    class="alermValue"
                    :class="{
                      'alermValue-warn': getValue(item.path) == '报警',
                    }"
                  >
                    {{ getValue(item.path) }}
                  </p>
                  
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {filter, get} from "lodash"
import {mapGetters} from "vuex"
// import LiquidLevelStatus from "./liquidLevelStatus";

export default {
  name: "transformerTopPanelBottom",
  inject: ["domain"],
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    // isOil(){
    //   if(!this.temperatureData){
    //     return false
    //   }else{
    //     return  Object.keys(this.temperatureData).length == 3 ? false : true
    //   }
    // },
    dataItems() {
      const temperature = this.isOil
        ? [
          {
            label: "油温",
            icon: "/icon/env-trans-temp.svg",
            key: "phaseC",
            path: "temperature"
          }
        ]
        : [
          {
            label: "A相绕组温度",
            icon: "/icon/env-trans-temp.svg",
            key: "phaseA",
            path: "temperatureA",
            color: "rgb(242, 162, 48)"
          },
          {
            label: "B相绕组温度",
            icon: "/icon/env-trans-temp.svg",
            key: "phaseB",
            path: "temperatureB",
            color: "rgb(0, 216, 195)"
          },
          {
            label: "C相绕组温度",
            icon: "/icon/env-trans-temp.svg",
            key: "phaseC",
            path: "temperatureC",
            color: "rgb(217, 43, 56)"
          }
        ]
      return {
        temperature,
        alarms: [
          {
            label: "超温跳闸",
            icon: "env-trans-temp-open",
            key: "highTempAlarm",
            path: "gatewayJump"
          },
          {
            label: "超温报警",
            icon: "env-trans-beyond",
            key: "overTempTrip",
            path: "superTemperature"
          },
          {
            label: "装置报警",
            icon: "env-trans-beyond",
            key: "openTrip",
            path: "highTemperature"
          }
        ]
      }
    }
  },
  props: {
    data: {},
    temperatureData: {},
    isOil: {
      type: Boolean
    }
  },
  methods: {
    getValue(path) {
      return this.$formatUiValue(get(this.data, path))
    },
    getTopValue(name) {
      return this.$formatUiValue(
        this.temperatureData
          ? get(filter(this.temperatureData, ["name", name])[0], "valueWithUnit")
          : null
      )
    },
    isValue(path) {
      return get(this.data, path)
    }
  }
}
</script>

<style lang="less" scoped>
.trans-top-panel-bottom {
  height: 100%;
  display: flex;
  flex: 1;
  overflow: hidden;
}

.load-rate-panel {
  flex: 0.8 0;
  margin-right: 10px;
}

.liquid-level-status {
  flex: 0.5 0;
  margin-right: 10px;
}

.temperature-data {
  flex: 2;
  display: flex;
  padding: 16px 20px;

  .status-data-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    // justify-content: space-between;
    .data-group + .data-group {
      margin-top: 10px;
    }
  }

  .single-line {
    display: flex;
    flex-direction: column;
    // justify-content: space-between;
    padding-right: 20px;
    border-right: 1px solid var(--border);
    align-items: center;

    span {
      color: #7b8fa5;
    }

    img {
      object-fit: contain;
      height: 190px;
      width: 92px;
    }
  }
}

.data-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  &.martop {
    margin-top: 10px;
  }

  span {
    font-size: 14px;
    line-height: 20px;
    font-weight: bold;
    color: var(--fontColorTitle);
  }

  i {
    color: #979797;
  }
}

.data-group-wrapper {
  display: flex;
  justify-content: space-between;
  padding: 10px 0px;

  .data-item {
    display: flex;
    align-items: flex-end;
    // flex: 1;

    .item-line {
      width: 1px;
      height: 40px;
      background: var(--border);
      margin: 0 2.4rem 0 0rem;
    }

    .img-icon {
      width: 40px;

      height: 40px;
      object-fit: contain;
      margin-right: 8px;
      color: var(--decideButton);
      &.warn {
        color: #f2a230;
      }
    }

    img {
      width: 40px;

      height: 40px;
      object-fit: contain;
      margin-right: 8px;
    }

    .value-wrapper {
      .label {
        color: var(--fontColorSecondary);
        font-size: 14px;
      }

      .value {
        color: var(--fontColorTitle);
        font-size: 16px;
        font-weight: bold;

        .threshold {
          color: var(--fontColorSecondary);
          font-weight: 400;
          font-size: 14px;
        }
      }

      .alermValue {
        color: var(--fontColorTitle);
        font-size: 16px;
        font-weight: bold;

        &-warn {
          color: #f2a230;
        }
      }
    }
  }

  .data-item-bottom{
    width: calc(33% - 10px);
    height: 62px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    background-color: var(--earlyWarnColorPer);
    border: 1px solid var(--earlyWarnColor);

    .data-item-left{
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 0 16px;
      
      .img-icon{
        width: 24px;
        height: 24px;
        margin-bottom: 4px;
      }
    }
    .item-line{
      background-color: var(--earlyWarnColor);
    }
    .value-wrapper{
      p{
        font-size: 32px !important;
        font-weight: 100 !important;
        color: var(--earlyWarnColor) !important;
      }
    }
  }
  .data-item-bottom-warn{
    background-color: var(--warnAlpha10Per);
    border: 1px solid var(--warn);

    .item-line{
      background-color: var(--warn);
    }
    .value-wrapper{
      p{
        color: var(--warn) !important;
      }
    }
  }
}

.card {
  border-radius: 10px;
}
</style>
