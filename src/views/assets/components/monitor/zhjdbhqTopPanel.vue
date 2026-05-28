<template>

  <div class="breaker-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper">
        <div class="asset-pic-wrapper content-bg card transformer">
          <img :src="pic" class="asset-pic card content-bg"
               @error="handleDomainPicError"/>
          <span v-if="!pic" class="no-img-text">暂无图片</span>
          <div v-if="isOnline && (this.isBreakerOpen || this.isBreakerClose)"
               :class="{ 'is-open': isBreakerOpen }" class="img-mask card">
            <div class="operation-btn btn-disable" @click="changePicMode(0)">
              <img :src="$loadImg(operationIcon)"/>
              <span :class="[isBreakerOpen ? 'open' : 'close']">{{
                  isBreakerOpen ? "分闸" : "合闸"
                }}</span>
            </div>
          </div>
          <div class="onlineTyle" :class="isOnline ? '' : 'disable'"
               v-if="isShowOnline">
            <span class="point"></span>
            <span class="text">{{ isOnline ? "在线" : "离线" }}</span>
          </div>
        </div>
        <div class="asset-des-wrapper">
          <control-switching :onLineState="isOnline" @changeControl="changePicMode(1)" :baseInfo="baseInfo"
                             :operationInfo="operationInfo" class="zb-control" :domain="domain"></control-switching>
        </div>
      </div>
      <div class="right-wrapper">
        <div class="right-top">
          <div class="top-title bot-line">
            <iw-tooltip :content="baseInfo.domainName" placement="top-start">
              <span class="name overflow">{{ baseInfo.domainName }}</span>
            </iw-tooltip>
            <span class="name-des">
              {{ " 总称：" + baseInfo.breakerLargeTypeName }}
            </span>
            <span class="divider"></span>
            <span>型号： {{ baseInfo.model }}</span>
          </div>
          <div class="top-line content-bg card">
            <div class="tag-box">
              <template v-for="(tag, index) in topRowItems">
                <span :key="index" :class="{ 'pointer-cursor': tag.label === '故障' || tag.label === '告警' }"
                      class="tag" @click="clickTag(tag.label)">
                  <span v-if="index > 0" class="item-line"></span>
                  <div class="item-icon-box" :style="{ '--bgColor': tag.color || 'rgba(0, 128, 255, .1)' }">
                    <img :src="$loadImg(tag.icon)" class="item-icon"/>
                  </div>
                  <div class="tag-right">
                    <el-tooltip effect="dark" :content="tag.label" placement="bottom" :key="tag.valuePath">
                      <span class="value">{{ getValue(tag.valuePath) }}{{ tag.unit }}</span>
                    </el-tooltip>
                  </div>
                </span>
              </template>
            </div>
          </div>
        </div>
        <div class="bottom-line-wrapper">
          <div class="switch-card content-bg card">
            <el-tabs v-model="activeTab">
              <el-tab-pane v-for="tab in tabs" :key="tab.name" :label="tab.label" :name="tab.name"/>
            </el-tabs>
            <!--综保 保护信息 -->
            <protect-info v-if="activeTab === 'protectionParameters'"
                          :activeTabContent="activeTabContent"></protect-info>
            <running-info-top v-else-if="activeTab === 'statusInfo' || activeTab ==='protectRemoteSignal'"
                              type="isPT" :activeTabContent="activeTabContent"></running-info-top>
          </div>
        </div>
      </div>
      <openClosedmodal :from-page-type="fromPageType" v-if="openClosed" :breakerObj2="domain"
                       :showF="true"></openClosedmodal>
    </div>
  </div>
</template>

<script>
import api from "api"
import {TabPane, Tabs, Tooltip} from "element-ui"
import http from "http"
import {find, get, isEmpty, isNull, remove, replace} from "lodash"
import {mapGetters} from "vuex"
import {EQUIPMENT_TYPE} from "../../../../utils/constants"
import {PWD_REGEX} from "../../../../utils/rules"
import {BREAKER_BOARD_TABS, BREAKER_TOP_ROW_ITEMS_MAP} from "../../utils/monitor"
import bus from "../../../../components/common/bus"
import openClosedmodal from "../../../common/equipment/openClosedmodal"
import controlSwitching from "./controlSwitching"
import RunningInfoTop from "./runningInfoTop"
import ProtectInfo from "./protectInfo.vue"
import IwTooltip from "../../../../components/iw/iwTooltip"
import {TrackEvent} from "utils/eventTrack"

const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "zhjdbhqTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    elTooltip: Tooltip,
    elTabs: Tabs,
    elTabPane: TabPane,
    openClosedmodal,
    RunningInfoTop,
    controlSwitching,
    ProtectInfo,
    IwTooltip
  },
  data() {
    return {
      loading: false,
      isBreakerOpen: false,
      isBreakerClose: false,
      operationIconMap: {
        grey: "/icon/on-off-red.svg",
        blue: "/icon/on-off-blue.svg",
        turquoise: "/icon/on-off-turquoise.svg",
        disable: "/icon/on-off-grey.svg"
      },
      controlType: {
        open: "0",
        close: "1"
      },
      transformerRightBotData: {},
      temperatureData: {},
      topPanelData: {},
      topEnvData: {},
      realTimeData: {},
      activeTab: "statusInfo",
      tabContent: {...defaultTabContent},
      openClosed: false,
      tabs: [],
      mockData: 0,
      baseInfo: {
        pic: "",
        openPic: "",
        closePic: "",
        utilizationRate: 0
      },
      linkOnlineInfo: {},
      warningPage: [],
      deviceHealthStatus: {},
      showMVLoadRate: false,
      showEnv: false,
      amcStatusOpen: false,
      amcStatusClose: false,
      operationInfo: "",
      showPassword: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    operationIcon() {
      return this.isBreakerOpen || this.amcStatusOpen ? this.operationIconMap.turquoise :
        this.linkOnlineInfo.runningFlag == 2 ? this.operationIconMap.disable : this.operationIconMap.grey
    },
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Monitor"]["eventKey"]
    },
    topRowItems() {
      const rowList = (BREAKER_TOP_ROW_ITEMS_MAP[this.domain.type] || BREAKER_TOP_ROW_ITEMS_MAP["default"])
      const arr = [...rowList]
      this.topPanelData.temperatureShow == 0 && this.topPanelData.humidityShow == 0 ? remove(arr, (n) => {
        return n.valuePath == "temperature" || n.valuePath == "humidity"
      }) : this.topPanelData.temperatureShow == 0 ? remove(arr, (n) => {
        return n.valuePath == "temperature"
      }) : this.topPanelData.humidityShow == 0 ? remove(arr, (n) => {
        return n.valuePath == "humidity"
      }) : arr
      return arr
    },
    pic() {
      const {pic, openPic, closePic} = this.baseInfo
      const picName = this.isBreakerOpen ? openPic || pic : closePic || pic
      return picName ? this.$imageUrls + picName : ""
    },
    isShowOnline() {
      return !isNull(this.linkOnlineInfo.linkFlag)
    },
    isOnline() {
      return !!this.linkOnlineInfo.linkFlag
    },
    activeBasicItems() {
      return (get(this.topPanelData, "basicProfileList") || []).map(item => ({
        label: item.refName,
        refValue: this.$formatUiValue(item.paramValue),
        unit: item.refUnit,
        icon: `/icon/${item.showIcon}.svg`
      }))
    },
    activeTabContent() {
      const content = [...(this.tabContent[this.activeTab] || [])]
      if (this.activeTab === BREAKER_BOARD_TABS.basic.name) {
        content.push(...this.activeBasicItems)
      }
      return content
    },
    isPSTZB() {
      return this.domain.type == EQUIPMENT_TYPE.ZHJDBHQ.type
    }
  },
  mounted() {
    bus.$on("refreshRealTime", () => {
      this.loadOtherData()
    })
    this.loadData()
  },
  beforeDestroy() {
    bus.$off("refreshBpqRealTime")
    bus.$off("refreshRealTime")
  },
  methods: {
    refresh() {
      this.loadTopPanelData()
    },
    changePicMode(type) {
      if (this.isPSTZB && type == 0) {
        return
      }
      if (!this.linkOnlineInfo.linkFlag) {
        this.$message({
          type: "error",
          message: "设备离线不能操作"
        })
        return
      }
      const name = this.isBreakerOpen ? "合闸" : "分闸"
      this.$prompt("控制密码", "远程" + name, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputPlaceholder: "请输入控制密码",
        inputType: "password",
        inputErrorMessage: "密码格式不正确，8至30位数字、大小写英文、特殊字符四选三",
        inputPattern: PWD_REGEX
      }).then(({value}) => {
        this.passWordConfirm(value, "now", name, this.isBreakerOpen ? this.controlType.close : this.controlType.open)
      })
    },
    passWordConfirm(value) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        this.$message({
          type: "success",
          message: "密码正确"
        })
        this.openClosed = true
      })
    },
    handleDomainPicError(e) {
      const pic = replace(e.target.src, this.$imageUrls, "")
      const breakerPic = get(this.topPanelData, "domainBreaker.pic")
      if (breakerPic && pic !== breakerPic) {
        e.target.src = this.$imageUrls + breakerPic
      } else {
        e.target.src = this.$loadImg("/new/no-img.svg")
        e.target.onerror = null
      }
    },
    getValue(path) {
      return this.$formatUiValue(get(this.topPanelData, path))
    },
    clickTag(label) {
      if (label === "故障" || label === "告警") {
        const activeName = label === "故障" ? 0 : 1
        this.$router.push({
          path: "/faultMag",
          query: {activeName, domainCode: this.domain.code}
        })
      }
    },
    loadTopPanelData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryOneLineAndLockStatusSingle, obj).then(res => {
        // runningFlag 1 合闸 0 分闸
        this.linkOnlineInfo = res
        // linkFlag 是否在线  1是  0否
        this.updateIsOnline(this.isOnline)
      }).finally(() => {
        let obj = {sn: this.domain.breakerCode}
        http(api.queryPSDLockStatusSingle, obj).then(res => {
          if (res.length) {
            // value 1 合闸 0 分闸
            if (this.isMiddlePowerCircuit) {
              this.linkOnlineInfo.runningFlag = res[0].value
              this.isBreakerOpen = res[0].value == 0
              this.isBreakerClose = res[0].value == 1
            }
            this.isBreakerOpen = res[0].value == 0
            this.isBreakerClose = res[0].value == 1
            this.AMCImgSrc = res[0]?.value == 1 ? this.operationIconMap.grey : this.operationIconMap.turquoise
          } else {
            if (this.isMiddlePowerCircuit) {
              this.$nextTick(() => {
                this.isBreakerOpen = false
                this.isBreakerClose = false
              })
            }
          }
        })
        http(api.queryDistantState, obj).then(res => {
          this.operationInfo = res
        })
      })

    },
    loadOtherData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
      this.loadBaseData()
      this.loadDiagnosisData()
    },
    loadBaseData() {
      http(api.queryBreakerBasicInfoSingle, {domainCode: this.domain.code}).then(res => {
        this.baseInfo = res
      })
    },
    loadDiagnosisData() {
      // 直流屏请求运行信息
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerDiagnosticAndOperationalInfo, obj).then(res => {
        this.tabContent.statusInfo = res.operational?.infoList
        this.tabContent.diagnosisInfo = res.diagnostic?.infoList
      }).finally(this.loadProtectionParameters)
    },
    loadProtectionParameters() {
      http(api.queryBreakerProtectionParametersSingle, {domainCode: this.domain.code}).then(res => {
        this.tabContent.protectionParameters = res
      }).finally(this.updateTabs)
    },
    loadData() {
      this.loadTopPanelData()
      this.loadOtherData()
      this.updateTabs()
    },
    fatherClosed() {
      this.openClosed = false
    },
    updateTabs() {
      let tabs = []
      !isEmpty(this.tabContent?.statusInfo) && tabs.push(BREAKER_BOARD_TABS.runningInfo)
      !isEmpty(this.tabContent?.diagnosisInfo) && tabs.push(BREAKER_BOARD_TABS.diagnosisInfo)
      !isEmpty(this.tabContent?.protectionParameters) && tabs.push(BREAKER_BOARD_TABS.protectionParameters)
      if (!tabs.length) {
        tabs = [BREAKER_BOARD_TABS.runningInfo, BREAKER_BOARD_TABS.diagnosisInfo,
          BREAKER_BOARD_TABS.protectionParameters]
      }
      this.tabs = tabs
      if (!find(this.tabs, ["name", this.activeTab])) {
        this.activeTab = get(this.tabs, "[0].name")
      }
    }
  },
  watch: {
    "domain.code"() {
      this.tabContent = {...defaultTabContent}
      this.tabs = []
      this.activeTab = ""
      this.isBreakerClose = false
      this.isBreakerOpen = false
      this.showMVLoadRate = false
      this.showPassword = true
      this.loadData()
    },
    topPanelData: {
      deep: true,
      handler() {
        bus.$emit("breakFaultWarnOperationState", {...this.topPanelData, code: this.domain.code})
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../less/topPanel.less";
</style>
