<template>
  <base-card-layout :time-stamp="timestamp" :title="title" is-medium-voltage>
    <template slot="content">
      <div class="DLQ-status-wrapper">
        <div class="DLQ-status">
          <div class="item-icon-box open">
            <svg-icon icon-class="status-open-close" class-name="item-icon-open"></svg-icon>
          </div>
          <div>
            <div class="value">{{ statusData.gatewayOpenNum }}</div>
            <div class="label">断路器分闸</div>
          </div>
        </div>
        <div class="DLQ-status">
          <div class="item-icon-box close">
            <svg-icon iconClass="status-open-close" className="item-icon-close"></svg-icon>
          </div>
          <img :src="$loadImg('/new/breaker-status-close.png')">
          <div>
            <div class="value">{{ statusData.gatewayCloseNum }}</div>
            <div class="label">断路器合闸</div>
          </div>
        </div>
      </div>
      <div class="gateway-status-wrapper">
        <div class="gateway-list scrollWarrp" :class="{'gateway-list-spec':statusData.pdgList.length>4}">
          <div v-for="(gateway, index) in statusData.pdgList" :key="index"
               @click="selectedGatewayIndex = index"
               class="gateway"
               :class="{online: gateway.status === 1, offline: gateway.status === 0, 'is-active': index === selectedGatewayIndex}">
            <span class="name">{{ gateway.domainName }}</span>
            <!--            <span class="status">{{ statusMap[gateway.status + ''].text }}</span>-->
            <span class="gateway-text">
              <template v-if="gateway.faultNum">
                <img v-if="gateway.faultNum" :src="$loadImg('/icon/breaker-fault.svg')" alt="">
                <span>{{ gateway.faultNum }}</span>
                <span v-if="gateway.offlineNum" class="line-span"></span>
              </template>
              <template v-if="gateway.offlineNum">
                <img :src="$loadImg('/icon/breaker-offline.svg')" alt="">
                <span>{{ gateway.offlineNum }}</span>
              </template>
            </span>
            <!-- <img :src="$loadImg(statusMap[gateway.status + ''].icon)"> -->

            <div :class="{'active-border-right':index===selectedGatewayIndex}"></div>
          </div>
        </div>
        <!-- <div class="gateway-center-list" :class="{'active-border-right':index===selectedGatewayIndex}">
          <div class="gateway-center-list-item" :class="{'gateway-center-list-item-active':selectedGatewayIndex==item-1}" v-for="item in 5" :key="item"></div>
        </div> -->
        <div class="gateway-kids-list scrollWarrp" v-if="gatewayChildren?.length"
             :class="{'no-border-top-left-radius': selectedGatewayIndex === 0,
             'no-border-bottom-left-radius': selectedGatewayIndex === statusData.pdgList.length -1}">
          <div v-for="(item, i) in gatewayChildren" :key="i" class="breaker">
            <span class="name" :class="{'offline':item.link==0||!item.link}">{{ item.breakerName }}</span>
            <span class="item-status">
              <!-- <img class="icon" v-if="item.link==1&&item.faultNum==0&&item.warningNum==0"
                   :src="$loadImg('/icon/status-2.svg')" alt=""> -->
              <img class="icon" v-if="item.faultNum>0" :src="$loadImg('/icon/breaker-fault.svg')" alt="">
              <img class="icon" v-if="!item.faultNum&&item.warningNum>0" 
                :src="$loadImg('/global/warnIcon.svg')" alt="">
              <span class="line" v-if="item.faultNum||item.warningNum"></span>
              <img v-if="item.link==1" :src="$loadImg('/icon/breaker-online.svg')" class="icon" alt="">
              <img v-if="item.link==0" :src="$loadImg('/icon/breaker-offline.svg')" class="icon" alt="">
              <!-- <span class="online-status">{{ item.link == 0 ? '离线' : item.link == 1 ? '在线' : "" }}</span> -->
            </span>
            <!-- <i class="status"
               :class="{online: item.status === 1, offline: item.status === 0}"/> -->
          </div>
        </div>
        <div class="gateway-kids-list scrollWarrp gateway-kids-list-spec" v-if="!gatewayChildren">暂无数据</div>
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {get} from "lodash"
import {mapGetters} from "vuex"
import bus from "../../../../components/common/bus"
import BaseCardLayout from "./baseCardLayout"

export default {
  name: "breakerStatus",
  components: {
    BaseCardLayout
  },
  props: {
    title: {
      type: String
    }
  },
  inject: ["domain"],
  data() {
    return {
      timestamp: new Date().getTime(),
      statusData: {
        pdgList: []
      },
      selectedGatewayIndex: 0,
      statusMap: {
        1: {text: "正常", icon: "/new/gateway-online.png"},
        0: {text: "离线", icon: "/new/getaway-offline.png"}
      }
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.getBreakerStatus()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    refresh() {
      this.getBreakerStatus()
    },
    getBreakerStatus() {
      if (this.domain) {
        http(api.getPDFMonitorDeviceStatus, {domainCode: this.domain.code}).then((res) => {
          this.statusData = res
        })
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    gatewayChildren() {
      return get(this.statusData, `pdgList[${this.selectedGatewayIndex}].devices`, [])
    }
  }
}
</script>

<style lang="less" scoped>

.DLQ-status-wrapper {
  padding: 10px 0;
  display: flex;
  border: 1px solid var(--border);
  margin: 16px 0 15px;
  border-radius: 4px;

  .DLQ-status {
    display: flex;
    align-items: center;
    flex: 1;
    padding: 0px 10px 0 16px;

    .item-icon-box {
      padding: 10px 12px;
      border-radius: 8px;
      margin-right: 16px;

      .item-icon-close {
        width: 20px;
        height: 20px;
        color: rgba(217, 43, 56, 1);
      }

      .item-icon-open {
        width: 20px;
        height: 20px;
        color: rgba(0, 216, 195, 1);
      }

      &.open {
        background: rgba(0, 238, 227, .15);
      }

      &.close {
        background: rgba(238, 86, 105, .15);
      }
    }

    & + .DLQ-status {
      padding-left: 20px;
      border-left: 1px solid var(--border);
    }


    .label {
      font-size: 14px;
      color: var(--fontColorTitle);
    }

    .value {
      font-size: 20px;
      font-weight: bold;
      flex: 1;
      text-align: left;
    }
  }
}

.gateway-status-wrapper {
  display: flex;
  overflow: hidden;
  position: relative;
  display: flex;

  .active-border-right {
    position: absolute;
    right: 0px;
    top: 0;
    width: 2px;
    height: 100%;
    background: var(--background1stLvContainer);
    z-index: 20;
  }

  .gateway-list {
    flex: 1;
    position: relative;
    right: -1px;

    &-spec {
      overflow-y: auto;
    }

    &::-webkit-scrollbar {
      width: 0;
    }

    .gateway {
      display: flex;
      padding: 10px;
      border-radius: 8px;
      align-items: center;
      z-index: 1;
      position: relative;
      z-index: 1;
      font-size: 16px;
      color: var(--fontColorTitle);
      cursor: pointer;

      & + .gateway {
        // padding-top: 20px;
        margin-top: 4px;
      }

      &.is-border {
        border-right: 1px solid var(--border);
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }

      &.is-active {
        margin-right: 0;
        // padding-right: 30px;
        border-color: transparent;
        border-radius: 8px 0 0 8px;
        border: 1px solid var(--border);
        border-right: none;
        width: 100.5%;
        z-index: 2;
      }

      .gateway-text {
        display: flex;
        align-items: center;

        img {
          margin-right: 5px;
        }

        .line-span {
          width: 1px;
          height: 16px;
          background: var(--border);
          margin: 0 10px;
        }
      }

      img {
        height: 16px;
        object-fit: contain;
      }
    }

    .name {
      flex-grow: 1;
      color: var(--fontColorTitle);
    }

    .status {
      font-size: 16px;
      font-weight: bold;
      margin-right: 10px;
    }
  }

  .broken .status {
    color: #F33F29;
  }

  .offline .status {
    color: #7F8489;
  }

  .gateway-center-list {
    width: 1px;
    margin: 4px 0;
    height: calc(100% - 8px);

    &-item {
      background: var(--border);
      height: 20%;

      &-active {
        background: #fff;
      }
    }
  }

  .gateway-kids-list {
    flex: 1;
    border-radius: 4px;
    padding-top: 0px;
    overflow: auto;
    border: 1px solid var(--border);
    // border-left: none;
    z-index: 1;
    font-size: 16px;

    &-spec {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: var(--fontColorRegular);
    }

    &.no-border-top-left-radius {
      border-top-left-radius: 0;
    }

    &.no-border-bottom-left-radius {
      border-bottom-left-radius: 0;
    }

    .breaker {
      padding: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;


      .name {
        color: var(--themeColor);

        &.offline {
          color: var(--fontColorDisabled);
        }
      }

      .item-status {
        display: flex;
        align-items: center;
        font-size: 14px;
        color: var(--fontColorRegular);

        .icon {
          width: 14px;
          height: 14px;
        }

        .line {
          width: 1px;
          height: 14px;
          background: var(--border);
          margin: 0 8px;
        }

        .online-status {
          min-width: 30px;
        }
      }

      .status {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #38CCBA;

        &.broken {
          background: #F33F29;
        }

        &.offline {
          background: #7F8489;
        }
      }
    }
  }
}
</style>
