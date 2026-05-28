<template>
  <div class="center-map-tooltip" :class="[status]">
    <!-- <div class="header-bg"/> -->
    <span class="station-name" @click.stop="handleStationNameClick">
        {{ station.projectName }}
    </span>
    <div style="display: flex; align-items: flex-end;">
      <img :src="$loadImg('/center/location.svg')" class="mark"/>
      <span class="station-address">{{ station.address || '  ' }}</span>
    </div>
    <div style="display: flex; align-items: flex-end;">
      <img :src="$loadImg('/center/phone.svg')" class="mark"/>
      <span class="station-contactor">
        <span>{{ station.userList?.[0]?.nickName || '--' }}</span>
        <span>{{ station.userList?.[0]?.phone || '--' }}</span>
      </span>
    </div>

    <div class="station_projectBox">
      <img v-if="station.projectPic" :src="$imageUrls + station.projectPic" alt="暂无图片" class="station_projectPic">
      <img v-else :src="$loadImg('/center/exampleLocation.svg')" alt="暂无图片" class="station_projectPic">
    </div>


    <div class="status-overall" :class="[status]">
      <div v-for="item in statusOverall" :key="item.id" class="overall-item">
        <span :class="[item.id]" class="value">{{ $formatUiValue(item.value) }}</span>
        <span class="label">{{ item.label }}</span>
      </div>
    </div>

    <!-- <div class="group-title">
      <span>资产概况</span>
    </div>
    <div class="assets-info">
      <div v-for="(asset, i) in assets" :key="i" class="asset-item">
        <el-progress :class="[asset.id]" :color="asset.color" :format="(per) => formatProgressText(asset)"
                     :percentage="asset.percentage" :stroke-width="4" :width="38" type="circle"/>
        <span class="label">{{ asset.label }}</span>
      </div>
    </div> -->
  </div>
</template>

<script>
import routerMenu from "../js/routerMenu"
// import {Progress} from "element-ui"

export default {
  name: "mapTooltip",
  props: {
    station: {}
  },
  components: {
    // elProgress: Progress
  },
  mixins: [routerMenu],
  computed: {
    status() {
      return this.station.faultRecordNum ? "fault" : (this.station.warningRecordNum ? "warning" : "")
    },
    statusOverall() {
      return [
        {id: "fault", label: "故障", value: this.station.faultRecordNum},
        {id: "warn", label: "告警", value: this.station.warningRecordNum},
        {id: "order", label: "工单", value: this.station.oamWorkRecordNum}
      ]
    },
    assets() {
      let newVar = [
        {
          id: "online",
          label: "在线",
          value: this.station.onLineNum,
          percentage: this.getStatePercentage(this.station.onLineNum),
          color: "rgba(0, 255, 213, 1)"
        },
        {
          id: "fault",
          label: "故障",
          value: this.station.faultNum,
          percentage: this.getStatePercentage(this.station.faultNum),
          color: "rgba(249, 62, 58, 1)"
        },
        {
          id: "warn",
          label: "告警",
          value: this.station.warningNum,
          percentage: this.getStatePercentage(this.station.warningNum),
          color: "rgba(249, 234, 50, 1)"
        },

        {
          id: "offline",

          label: "离线",
          value: this.station.offLineNum,
          percentage: this.getStatePercentage(this.station.offLineNum),
          color: "rgba(160, 160, 160, 1)"
        }
      ]
      return newVar
    }
  },
  data() {
    return {
      energyTypeMap: {
        electricity: "电（kW·h）",
        water: "水（t）",
        gas: "气（m³）",
        synthesize: "综合用能（kgce）"
      }
    }
  },
  methods: {
    handleStationNameClick() {
      this.goProjectHome(this.station)
    },
    getStatePercentage(value) {
      const total = this.station.onLineNum + this.station.offLineNum
      return (total && value) ? Math.round(value / total * 100) : 0
    },
    formatProgressText(item) {
      return String(this.$formatUiValue(item.value))
    }
  }
}
</script>

<style lang="less" scoped>
.center-map-tooltip {
  background-image: url('../../../assets/white/center/map-project-tooltip-bg-green.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  color: #fff;
  display: flex;
  flex-direction: column;
  width: 374px;
  height: 342px;
  text-align: left;
  position: relative;
  box-sizing: border-box;
  padding: 22px 18px 0;

  &.fault {
    background-image: url('../../../assets/white/center/map-project-tooltip-bg-red.png');
  }

  &.warning {
    background-image: url('../../../assets/white/center/map-project-tooltip-bg-yellow.png');
  }

  .header-bg {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    height: 51px;
    background: linear-gradient(262deg, rgba(2, 240, 230, 0) 0%, rgba(1, 221, 200, .44) 100%);
    opacity: .44;
  }

  .station-name {
    font-size: 18px;
    font-weight: 600;
    color: #FFFFFF;
    line-height: 25px;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mark {
    width: 16px;
    height: 16px;
    margin-right: 5px;
  }

  .station-address {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .station-address, .station-contactor {
    font-size: 12px;
    font-weight: 400;
    color: #D8F0FF;
    line-height: 16px;
    margin-top: 8px;
    width: 100%;
  }

  .station-contactor {
    span:first-of-type {
      margin-right: 8px;
    }
  }
}

.station_projectBox {
  width: 338px;
  height: 118px;
  border-radius: 8px;
  margin-top: 10px;

  .station_projectPic {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
}

.status-overall {
  display: flex;
  padding: 16px 32px 0;
  margin-top: 12px;
  justify-content: space-between;
  background-image: url('../../../assets/white/center/map-project-overall-bg-green.svg');
  background-repeat: no-repeat;
  background-size: 100%, 100%;
  overflow: hidden;
  height: 84px;

  &.fault {
    background-image: url('../../../assets/white/center/map-project-overall-bg-red.svg');
  }

  &.warning {
    background-image: url('../../../assets/white/center/map-project-overall-bg-yellow.svg');
  }

  .overall-item {
    display: flex;
    flex-direction: column;
    //flex: 1;
    text-align: center;

    .label {
      font-size: 14px;
      font-weight: 400;
      color: #CDCDCD;
      line-height: 20px;
    }

    .value {
      font-size: 28px;
      font-weight: bold;
      line-height: 34px;
      margin-bottom: 7px;

      &.fault {
        color: #EC2836;
      }

      &.warn {
        color: #FBA11C;
      }

      &.order {
        color: #02C6FA;
      }
    }
  }
}

.group-title {
  display: flex;
  align-items: center;
  margin: 12px 0 20px 5px;

  span {
    font-size: 14px;
    font-weight: 600;
    color: #FFFFFF;
    line-height: 20px;
  }
}

.assets-info {
  display: flex;
  justify-content: space-between;

  .asset-item {
    display: flex;
    flex-direction: column;
    align-items: center;

    /deep/ .el-progress-circle {
      transform: scale(-1, 1);
    }

    /deep/ .el-progress__text {
      color: #F5FCFF !important;
      font-style: italic;
      font-size: 12px !important;
    }

    .normal, .online {
      /deep/ .el-progress-circle__track {
        stroke: rgba(0, 255, 213, .4) !important;
      }
    }

    .fault /deep/ .el-progress-circle__track {
      stroke: rgba(249, 62, 58, .4) !important;
    }

    .offline /deep/ .el-progress-circle__track {
      stroke: rgba(160, 160, 160, .4) !important;
    }

    .warn /deep/ .el-progress-circle__track {
      stroke: rgba(249, 234, 50, .4) !important;
    }

    .label {
      font-size: 12px;
      font-weight: 400;
      color: #D8F0FF;
      line-height: 17px;
      margin-top: 12px;
    }
  }
}

.energy-table {
  text-align: left;
  font-size: 14px;
  font-weight: 500;
  color: #FFFFFF;
  line-height: 33px;
  margin-top: -6px;
  margin-bottom: 20px;

  .el-row:nth-of-type(even) {
    background: rgba(0, 255, 230, 0.06);
    border-radius: 4px;
  }
}

.margin-horizontal-20 {
  margin-left: 20px;
  margin-right: 20px;
}
</style>
