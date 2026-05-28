<template>
  <div class="boxHl equipmentBox">
    <div class="box-content">
      <div class="loop-header" v-if="isLoop" :class="{'has-child': domain?.cateDomainTreeVoList?.length}">
        <svg-icon icon-class="tree6" class-name="loop-icon"/>
        <iw-tooltip :content="domain.domainName" placement="top">
          <span class="domain-name">{{ domain.domainName }}</span>
        </iw-tooltip>
      </div>
      <breaker-tree v-if="equipments?.length" class="breaker-tree" @onBreakerOpenClose="handleOpenClose"
                    :data="equipments" :class="{'no-child-tree': !this.isEquipmentsHasChild}"/>
    </div>
    <open-closedmodal :from-page-type="fromPageType" v-if="isShowOpenClosedModal" :breaker-obj2="currentDomain"
                      :showF="true"/>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {isLoop} from "utils/breakers"
import {SUPPORT_MONITOR_DOMAINS, SUPPORT_OPEN_CLOSE_DOMAINS} from "utils/constants"
import OpenClosedmodal from "view/common/equipment/openClosedmodal.vue"
import {mapGetters} from "vuex"
import IwTooltip from "components/iw/iwTooltip.vue"
import BreakerTree from "view/tree/common/breakerTree.vue"
import {find} from "lodash"
import {TrackEvent} from "utils/eventTrack"

export default {
  components: {
    OpenClosedmodal,
    IwTooltip,
    BreakerTree
  },
  props: {
    domain: {}
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isLoop() {
      return isLoop(this.domain?.domainType)
    },
    equipments() {
      return this.isLoop ? (this.domain.cateDomainTreeVoList || []) : [this.domain]
    },
    isEquipmentsHasChild() {
      return !!find(this.equipments, domain => !!domain?.cateDomainTreeVoList?.length)
    },
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Topology"]["eventKey"]
    }
  },
  data() {
    return {
      openCloseMap: {
        0: {class: "open", name: "分闸", icon: "on-off-green"},
        1: {class: "close", name: "合闸", icon: "on-off-red"},
        3: {class: "open", name: "全分", icon: "on-off-green"},
        4: {class: "close", name: "常合", icon: "on-off-red"},
        5: {class: "close", name: "备合", icon: "on-off-red"},
        6: {class: "close", name: "S1合", icon: "on-off-red"},
        7: {class: "close", name: "S2合", icon: "on-off-red"},
        8: {class: "close", name: "S2合", icon: "on-off-red"}
      },
      isShowOpenClosedModal: false,
      currentDomain: {},
      domains: {}
    }
  },
  methods: {
    getclass(domain) {
      const loadTypeClassMap = {
        "01": "red",
        "02": "bule",
        "03": "green"
      }
      return loadTypeClassMap[domain?.loadType?.key] || ""
    },
    handleDoubleClick(domain) {
      if (this.isSupportRealtimeMonitor(domain)) {
        this.$router.push({
          path: "/monitor/ele/monitoring",
          query: {domainCode: domain?.domainCode}
        })
      }
    },
    isSupportRealtimeMonitor(domain) {
      return SUPPORT_MONITOR_DOMAINS.includes(domain.domainType)
    },
    fatherClosed(a) {
      this.isShowOpenClosedModal = false
      this.$emit("fatherClose")
      this.domains.breakerState.runningFlag = a ? "1" : "0"
    },
    getEquipmentStateIcon(domain) {
      const faultFlag = domain?.breakerState?.faultFlag
      const warningFlag = domain?.breakerState?.warningFlag
      return faultFlag == "1" ? "treeIconF3" : warningFlag == "1" ? "treeIconF2" : ""
    },
    isSupportOpenAndClose(domain) {
      return SUPPORT_OPEN_CLOSE_DOMAINS.includes(domain.domainType)
    },
    handleOpenClose(domain) {
      this.domains = domain
      if (domain?.breakerState?.linkFlag != 1) {
        this.$message({
          type: "error",
          message: "离线状态请勿操作"
        })
        return
      }
      this.$prompt("控制密码", "远程" + (domain?.breakerState?.runningFlag == 1 ? "分闸" : "合闸"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputType: "password",
        inputPlaceholder: "请输入控制密码",
        inputValidator: (pwd) => {
          return pwd ? true : "密码不能为空"
        }
      }).then(({value}) => {
        this.passWordConfirm(value, domain)
      }).catch(() => {
      })
    },
    //控制密码校验
    passWordConfirm(value, domain) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        this.currentDomain = {
          ...domain,
          code: domain.domainCode,
          type: domain.domainType,
          stationCode: this.getStationCode
        }
        this.isShowOpenClosedModal = true
      })
    }
  }
}
</script>
<style scoped lang="less">
.boxHl {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 320px;
  min-height: 80px;
  margin: 0 1em;
}

.box-content {
  align-items: center;
  width: 100%;
  min-height: 100%;
  border-radius: 4px;
  background: #fff;
  z-index: 10;
  margin-bottom: 16px;
  padding: 8px 16px;
  position: relative;
  text-align: left;
  border: 3px solid var(--border);
  color: var(--fontColorRegular);
  overflow: hidden;

  .loop-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    color: var(--fontColorRegular);
    line-height: 16px;
    overflow: hidden;
    margin-top: 8px;
    margin-bottom: 8px;

    &.has-child {
      padding-bottom: 16px;
      border-bottom: 1px solid var(--topologyBorder);
    }

    .loop-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    .iw-tooltip {
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
    }

    .domain-name {
      font-size: 16px;
      line-height: 16px;
      font-weight: bold;
      margin-left: 8px;
    }
  }

  //.breaker-tree & + .breaker-tree {
  //  margin-top: 16px;
  //}

  .breaker-tree.no-child-tree {
    margin-left: -10px;
  }

  .ranges {
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .name-wrapper {
      width: 100%;
      display: flex;
      align-items: center;
      overflow: hidden;
      justify-content: space-between;

      .lefts {
        display: flex;
        overflow: hidden;
      }

      .outDiv {
        float: unset;
        position: unset;
        flex-shrink: 0;
      }
    }
  }

  .domainName {
    margin-left: 0 !important;

    &.D06 {
      margin-left: 16px !important;
      color: var(--fontColorTitle);

      & + .ranges:has(.space-between-name) {
        margin-top: 16px;
      }
    }
  }
}

.dark-theme {
  .box-content {
    background: #282c38;
  }
}

.open {
  color: var(--decideButton);
  border: 1px solid var(--decideButton);
}

.gray {
  color: var(--fontColorDisabled) !important;
}

.equipmentName {
  font-weight: normal;
  cursor: pointer;
  font-size: 14px;
  line-height: 24px;
}

.domainName {
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 16px;
  margin-left: 16px;

  .tit-icon {
    width: 16px;
    height: 16px;
    margin-right: 8px;
  }

  .domainNames {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
  }

  span {
    display: inline-block;
    //width: calc(100% - 20px);
  }
}

.tit-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

.sensors {
  width: 100%;
  line-height: 20px;
  font-weight: normal !important;
  cursor: pointer;
  font-size: 1rem !important;
  margin-left: 60px;
  padding-bottom: 10px;

  > div {
    font-weight: normal;
  }
}

.sensors2 {
  color: #999;
  font-weight: normal;
  font-size: 1rem;
  cursor: pointer;

  > div {
    font-weight: normal;
  }
}

.flexIcon {
  display: flex;
  width: 100%;

  span {
    display: inline-block;
  }

  .flexIconName {
    margin-right: 2px;
    font-size: 14px;
  }

  .domainNames {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
  }

  .outDiv {
    width: 16px !important;
    float: left;
  }

  .breakerAbsent {
    margin-left: 20px;
  }
}

.outDiv {
  display: inline-block;
  position: relative;
  top: 2px;
  width: 20px;
  height: 20px;

  .blingbling {
    -webkit-animation: scaleout 1.5s infinite ease-in-out;
    animation: scaleout 1.5s infinite ease-in-out;
    width: 14px;
    height: 14px;
  }

  @-webkit-keyframes scaleout {
    0% {
      -webkit-transform: scale(1);
    }

    100% {
      -webkit-transform: scale(1.1);
      opacity: 0;
    }
  }

  @keyframes scaleout {
    0% {
      transform: scale(1);
      -webkit-transform: scale(1);
    }

    100% {
      transform: scale(1.1);
      -webkit-transform: scale(1.1);
      opacity: 0;
    }
  }
}

.name-wrapper {
  display: flex !important;
}

.openclose {
  width: 45px;
  font-weight: normal;
  padding: 5px 9px;
  border-radius: 4px;
  font-size: 12px;
  color: #fe545b;
  line-height: 12px;
  display: flex !important;
  align-items: center;
  margin-left: 10px;

  .openClose-icon {
    width: 12px;
    height: 12px;
    margin-right: 4px;
  }
}

.open {
  color: var(--decideButton);
  border: 1px solid var(--decideButton);
}

.green {
  color: var(--earlyWarnColor);
}

.close {
  border: 1px solid var(--error);
  color: var(--error);
}

.bule {
  color: rgba(55, 134, 255, 1);
}

.postionLoash {
  display: inline-block;
  width: 39px;
  height: 18px;
  line-height: 18px;
  box-sizing: content-box;
  text-align: center;
  border-radius: 4px;
  border: 3px solid var(--topologyBorder);
  font-size: 14px;
  color: var(--fontColorSecondary);
  margin-left: 4px;
  flex-shrink: 0;
}

.space-between-name {
  // justify-content: space-between;

  & + .space-between-name {
    margin-top: 16px;
  }

  .flexIconName {
    word-break: break-all;
  }

  .name-wrapper {
    // width: 100%;
    display: flex;
    align-items: center;
    overflow: hidden;
    justify-content: space-between;

    .lefts {
      display: flex;
      overflow: hidden;
    }

    .outDiv {
      float: unset;
      position: unset;
      flex-shrink: 0;
    }
  }

  .openclose {
    height: fit-content;
    flex-shrink: 0;
  }
}
</style>
