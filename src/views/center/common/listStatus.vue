<template>
  <card-layout title="设备状态">
    <div class="more" slot="card-title" @click="showMore = true">
      更多<i class="el-icon-caret-right"/>
    </div>
    <div class="breaker-status scrollCenter">
      <ul v-if="breakerStatus.length">
        <li v-for="status in breakerStatus" :key="status.projectId" @click="handleClickItem(status)">
          <div class="breaker-status-item">
            <div :class="[status.faultNum && 'fault', status.warningNum && 'warning', 'online',
          'station-name', status.offLineNum && 'offline']">
            <span>
              {{ status.projectName }}
            </span>
            </div>
            <div class="status-wrapper">
              <div class="status-item">
                <span class="label">故障</span>
                <span class="value">{{ $formatUiValue(status.faultNum) }}</span>
              </div>
              <div class="status-item">
                <span class="label">预警</span>
                <span class="value">{{ $formatUiValue(status.warningNum) }}</span>
              </div>
              <div class="status-item">
                <span class="label">离线</span>
                <span class="value">{{ $formatUiValue(status.offLineNum) }}</span>
              </div>
              <div class="status-item">
                <span class="label">在线</span>
                <span class="value">{{ $formatUiValue(status.onLineNum) }}</span>
              </div>
            </div>
          </div>
        </li>
      </ul>
      <div v-else class="nodata">暂无数据</div>
      <breaker-status-modal :station-codes="stationCodeList" :visible="showMore" @close="showMore = false"/>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {map, slice} from "lodash"
import BreakerStatusModal from "./breakerStatusModal"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import routerMenu from "view/center/js/routerMenu"

export default {
  mixins: [routerMenu],
  components: {
    BreakerStatusModal,
    CardLayout
  },
  data() {
    return {
      breakerStatus: [],
      showMore: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    stationCodeList() {
      return map(this.getStations, "stationCode")
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer5Min", this.loadData)
    this.loadData()
  },
  methods: {
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    loadData() {
      if (this.stationCodeList.length) {
        http(api.queryBreakerStatusByCustomId, {pageSize: 5, pageNum: 1})
          .then(res => this.breakerStatus = slice(res.records, 0, 5))
      } else {
        this.breakerStatus = []
      }
    },
    handleClickItem(status) {
      this.goJump(status, {path: "/monitor/ele/structure", query: {showTree: true}})
    }
  },
  watch: {
    stationCodeList() {
      this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
.breaker-status {
  width: 98%;
  overflow: auto;
  margin-left: 3%;
  display: flex;
  flex-direction: column;
  height: 90%;
  line-height: 4rem;

  ul {
    list-style: none;

    li {
      cursor: pointer;
    }
  }

  .nodata {
    height: 100%;
    display: flex;
    align-items: center;
    text-align: center;
    justify-content: space-around;
    color: rgba(255, 255, 255, 0.8);
  }

  .breaker-status-item {
    width: 100%;
    display: flex;
    flex-direction: column;

    .station-name {
      color: #FFFFFF;
      border-radius: 4px;
      padding: 5px 7px;
      text-align: start;
      display: flex;
      flex-direction: column;

      span {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        line-height: 14px;
        font-size: 14px;
      }

      &.online {
        background: linear-gradient(90deg, rgba(0, 255, 231, 0.34) 0%, rgba(0, 255, 231, 0) 60%);
      }

      &.offline {
        background: linear-gradient(90deg, rgba(191, 191, 191, 0.34) 0%, rgba(206, 206, 206, 0) 60%);
      }

      &.warning {
        background: linear-gradient(90deg, rgba(255, 232, 92, 0.34) 0%, rgba(255, 210, 46, 0) 60%);
      }

      &.fault {
        background: linear-gradient(90deg, rgba(254, 51, 51, 0.34) 0%, rgba(254, 145, 145, 0) 60%);
      }
    }

    .status-wrapper {
      display: flex;
      width: 100%;
      flex-wrap: nowrap;
      justify-content: space-between;

      .status-item {
        flex: 1 0;
        text-align: start;

        .label {
          font-size: 14px;
          color: rgba(216, 240, 255, 0.6);
          line-height: 16px;
          margin-right: 10px;
        }

        .value {
          font-size: 14px;
          color: #FFFFFF;
          line-height: 16px;
        }
      }
    }
  }
}

.more {
  font-size: 12px;
  color: #FFFFFF;
  cursor: pointer;
  text-shadow: 0 0 5px #50e3c2;

  i {
    margin-left: 4px;
  }
}
</style>
