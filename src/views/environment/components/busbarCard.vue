<template>
  <div :class="{'full-card-height': isFullCardHeight, 'has-error': data.status === 1}" class="two-col-card-wrapper">
    <div class="header">
      <span class="title">{{ data.refKey }}</span>
      <span class="time">{{ time }}</span>
    </div>
    <template v-if="isVibrateCard">
      <div class="vibrate-wrapper">
        <span class="status">{{ data.status ? '异常' : '正常' }}</span>
        <div class="vibrate-data">
          <img :src="$loadImg('/icon/environment-vibrate.svg')"/>
          <div class="data-wrapper">
            <p class="data-text">Z：{{ data.z }}</p>
            <p class="data-text">Y：{{ data.y }}</p>
            <p class="data-text">X：{{ data.x }}</p>
          </div>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="temp-wrapper">
        <div v-for="(item, i) in tempData" :key="i" class="temp-item">
          <img :src="$loadImg(item.icon)"/>
          <div class="right-content">
            <p class="label">{{ item.temperatureName }}</p>
            <span class="value">{{ item.temperatureValue }}
              <span class="unit">{{ item.temperatureUnit }}</span>
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import {CARD_IDS} from "../utils/layouts"
import {get, sortBy} from "lodash"

export default {
  name: "busbarCard",
  props: {
    data: {
      type: Object
    },
    time: {
      type: String
    },
    size: {
      type: Object
    }
  },
  data() {
    return {
      tempIcons: ["/icon/environment-phase-a.svg", "/icon/environment-phase-b.svg", "/icon/environment-phase-c.svg"],
      tempData: []
    }
  },
  mounted() {
    this.formatData()
  },
  computed: {
    isVibrateCard() {
      return this.data.id === CARD_IDS.BUSBAR_VIBRATE
    },
    isFullCardHeight() {
      return this.size.h === 8
    }
  },
  methods: {
    formatData() {
      if (!this.isVibrateCard) {
        this.formatTemperatureData()
      }
    },
    formatTemperatureData() {
      this.tempData = sortBy(this.data.temperatureList, "temperatureName").map((item, index) => ({
        ...item,
        icon: get(this.tempIcons, index)
      }))
    }
  }
}
</script>

<style lang="less" scoped>
.two-col-card-wrapper {
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 10px;

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .title {
      font-size: 21px;
      font-weight: bold;
    }

    .time {
      font-size: 16px;
      line-height: 21px;
    }
  }
}

.dark-theme {
  .time {
    color: var(--fontColorSecondary);
  }
}

.light-theme {
  .time {
    color: #72777B;
  }
}

.temp-wrapper {
  display: flex;
  padding-bottom: 10px;

  .temp-item {
    flex: 1;
    display: flex;
    padding: 10px;
    border-radius: 6px;
    border: 1px solid var(--border);

    & + .temp-item {
      margin-left: 15px;
    }

    img {
      width: 43px;
      object-fit: scale-down;
    }

    .right-content {
      margin-left: 10px;

      .label {
        font-size: 14px;
        color: #747A7F;
      }

      .value {
        font-size: 18px;
        font-weight: bold;
      }

      .unit {
        font-weight: bold;
        font-size: 12px;
      }
    }
  }
}

.vibrate-wrapper {
  flex: 1;
  display: flex;
  align-items: end;
  justify-content: space-between;

  .status {
    font-size: 28px;
    font-weight: bold;
    flex: 1;
    padding: 16px 0;
    text-align: center;
    border-radius: 6px;
    border: 1px solid var(--border);
  }

  .vibrate-data {
    margin: 0 20px;
    display: flex;
    flex: 1;
    justify-content: flex-end;

    .data-wrapper {
      margin-top: 16px;
    }

    img {
      width: 87px;
      margin-bottom: -10px;
      margin-right: 10px;
    }

    .data-text {
      font-size: 14px;
      color: rgba(116, 122, 127, 0.4);
      text-align: left;
    }
  }
}

.full-card-height {
  .vibrate-wrapper {
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;

    .status {
      flex: unset;
      padding: 16px 60px;
      margin-bottom: 20px;
    }

    .vibrate-data {
      flex: unset;
      margin-left: 0;

      img {
        margin-right: 40px;
        width: 152px;
      }

      .data-wrapper {
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .data-text {
        font-size: 18px;
        line-height: 26px;
      }
    }
  }

  .temp-wrapper {
    flex-direction: column;
    margin-top: 20px;
    flex: 1;
    padding-bottom: 0;

    .temp-item {
      align-items: center;
      padding: 0 22px;

      & + .temp-item {
        margin-top: 20px;
        margin-left: 0;
      }

      .right-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }
    }
  }
}
</style>
