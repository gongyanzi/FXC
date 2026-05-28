<template>

  <div class="breaker-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper">
        <div class="asset-pic-wrapper content-bg card transformer">
          <img :src="pic" class="asset-pic card content-bg"
               @error="handleDomainPicError"/>
          <span v-if="!pic" class="no-img-text">暂无图片</span>
          <!-- linkFlag 是否在线  1是  0否 -->
          <div v-if="isShowTotalOpenAndClose" :class="{ 'is-open': isBreakerOpen }" class="img-mask card">
            <div class="operation-btn" :class="{ 'btn-disable': 
              isBtnDisable}" @click="changePicMode(0)">
              <img :src="$loadImg(operationIcon)"/>
              <span v-if="isShowTotalOpenAndCloseBtn" :class="[isBreakerOpen||amcStatusOpen ? 'open' : 'close']">{{
                  isBreakerOpen || amcStatusOpen ? "分闸" : "合闸"
                }}</span>
            </div>
          </div>
          <div class="onlineTyle" :class="isOnline ? '' : 'disable'"
               v-if="isShowOnline">
            <span class="point"></span>
            <span class="text">{{ isOnline ? "在线" : "离线" }}</span>
          </div>
        </div>
        <div class="asset-des-wrapper" v-if="isShowHealthyStatus">
          <liquid-health-status :healthy-status="healthStatus" class="health-status"/>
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
<!--                  <span v-if="index > 0" class="item-line"></span>-->
                  <div class="item-icon-box" :style="{ '--bgColor': tag.color || 'rgba(0, 128, 255, .1)' }">
                    <img :src="$loadImg(tag.icon)" class="item-icon"/>
                  </div>
                  <div class="tag-right">
                    <el-tooltip effect="dark" :content="tag.label" placement="bottom" :key="tag.valuePath">
                      <span class="value">{{ getValue(tag.valuePath) }}{{ getValue(tag.unitPath, "") }}</span>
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
            <div class="data-items-wrapper scrollWarrp">
              <template v-if="activeTabContent?.length">
                <div v-for="(item, i) in activeTabContent" :key="i"
                     :class="{ 'three-col': isShowHealthyStatus }" class="data-item">
                  <div class="value-wrapper">
                    <p class="value">
                      {{ $formatUiValue(getTabItemValue(item)) }}
                      <span class="units">{{ getTabItemUnit(item) }}</span>
                    </p>
                    <div class="label">{{ item.name || item.label || item.statusPointName }}
                      <div class="statusIcon" :class="!item.statusValue || item.statusValue === '0'?'grey':'green'"
                           v-if="isKBRSVG"></div>
                    </div>
                  </div>
                </div>
              </template>
              <span v-else class="tab-no-data">暂无数据</span>
            </div>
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
import {find, get, isEmpty, isNull, replace} from "lodash"
import {mapGetters} from "vuex"
import {isDb, isEquipment, isMiddlePowerCircuit} from "../../../../utils/breakers"
import {EQUIPMENT_TYPE} from "../../../../utils/constants"
import {isNumber, PWD_REGEX} from "../../../../utils/rules"
import {BREAKER_BOARD_TABS, BREAKER_TOP_ROW_ITEMS_MAP} from "../../utils/monitor"
import bus from "../../../../components/common/bus"
import openClosedmodal from "../../../common/equipment/openClosedmodal"
import LiquidHealthStatus from "./liquidHealthStatus"
import IwTooltip from "../../../../components/iw/iwTooltip"
import {TrackEvent} from "utils/eventTrack"

const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "breakerTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    elTooltip: Tooltip,
    elTabs: Tabs,
    elTabPane: TabPane,
    openClosedmodal,
    LiquidHealthStatus,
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
      healthStatus: {
        healthIndicators: null,
        electricalLife: null,
        electricalLifeTimes: 10105,
        contactWear: null,
        mechanicalLife: null,
        mechanicalLifeTimes: 25502
      },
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
      linkOnlineInfo: {
        runningFlag: null
      },
      warningPage: [],
      deviceHealthStatus: {},
      showMVLoadRate: false,
      showEnv: false,
      isAMC: this.domain.protocol == "AMC" ? true : false,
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
    isDb() {
      return isDb(this.domain.type)
    },
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Monitor"]["eventKey"]
    },
    isShowAMC() {
      return this.isAMC &&
          this.isOnline && (this.amcStatusOpen || this.amcStatusClose)
    },
    isMiddlePowerCircuit() {
      return isMiddlePowerCircuit(this.domain.type)
    },
    isShowNDMBWAndMid() {
      return !isNull(this.linkOnlineInfo.runningFlag) && this.isNDMBWAndMid
    },
    isNDMBWAndMid() {
      return [EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDB.type, EQUIPMENT_TYPE.NDW.type].includes(this.domain.type)
    },
    isShowOtherOpenAndClose() {
      return this.isSupportOpenAndClose && this.isOnline && (this.isBreakerOpen || this.isBreakerClose)
    },
    isShowTotalOpenAndClose() {
      return this.isShowNDMBWAndMid || this.isShowOtherOpenAndClose || this.isShowAMC
    },
    isShowTotalOpenAndCloseBtn() {
      return this.isShowAMC || (this.isShowOtherOpenAndClose && !this.isDb) || this.linkOnlineInfo.runningFlag != 2
    },
    isSupportOpenAndClose() {
      return [EQUIPMENT_TYPE.DB.type,
        EQUIPMENT_TYPE.DYDLQ.type, EQUIPMENT_TYPE.NDQ.type, EQUIPMENT_TYPE.ZHJDBHQ.type]
        .includes(this.domain.type) || this.isMiddlePowerCircuit
    },
    isBtnDisable() {
      return this.isAMC || this.linkOnlineInfo.runningFlag == 2 ||
          !this.linkOnlineInfo.linkFlag || this.isMiddlePowerCircuit
    },
    topRowItems() {
      const rowList = (BREAKER_TOP_ROW_ITEMS_MAP[this.domain.type] || BREAKER_TOP_ROW_ITEMS_MAP["default"])
      return rowList.filter(item => this.topPanelData[item.show] === 1)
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
    isShowHealthyStatus() {
      const {healthIndicators, electricalLife, contactWear, mechanicalLife} = this.healthStatus
      return !!find([healthIndicators, electricalLife,
        contactWear, mechanicalLife], value => isNumber(value))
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
    },
    //无功补偿设备
    isKBRSVG() {
      return this.domain.protocol === EQUIPMENT_TYPE.KBRSVG.type
    }
  },
  mounted() {
    bus.$on("refreshRealTime", () => {
      this.loadOtherData()
    })
    this.loadData()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    click3D() {
      window.open("http://116.63.171.151:8082/#/")
    },
    refresh() {
      this.loadTopPanelData()
    },
    loadDataItemIcon(item) {
      const imgName = item.icon || `/icon/${item.showIcon}.svg`
      return this.$loadImg(imgName) || this.$loadImg("/new/realtime-declared-demand.png")
    },
    changePicMode(type) {
      if (this.isMiddlePowerCircuit || this.isAMC) {
        return
      }
      if (this.isPSTZB && type == 0) {
        return
      }
      if (this.isNDMBWAndMid) {
        if (this.linkOnlineInfo.runningFlag == 2) {
          return
        }
      } else {
        if (!this.linkOnlineInfo.linkFlag) {
          this.$message({
            type: "error",
            message: "设备离线不能操作"
          })
          return
        }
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
    isShowDataTag(tagItem) {
      if (tagItem.valuePath === "temperature" || tagItem.valuePath === "humidity") {
        return get(this.topPanelData, tagItem.valuePath, null) !== null
      }
      return true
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
    getValue(path, defaultVal = "--") {
      return this.$formatUiValue(get(this.topPanelData, path), defaultVal)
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
    getTabItemValue(item) {
      if (item.static) {
        const value = this.getValueByPath(item.valuePath)
        return item.valueFormatter ? item.valueFormatter(value) : value
      }
      if (this.isKBRSVG) {
        return item.oneValue
      }
      return this.activeTab === "statusInfo" && this.baseInfo.isConvert
        ? item.value == "0" ? "未启动" : item.value == "9" ? "停用" : "启动" : item.dictValue
    },
    getTabItemUnit(item) {
      if (item.static) {
        return item.unitFormatter ? item.unitFormatter(this.getValueByPath(item.valuePath)) : item.unit
      }
      return item.unit
    },
    getValueByPath(valuePath) {
      return get(this.topPanelData, valuePath)
    },
    getMVLoadRateStatus(val) {
      this.showMVLoadRate = val
    },
    loadTopPanelData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryOneLineAndLockStatusSingle, obj).then(res => {
        // runningFlag 1 合闸 0 分闸
        this.linkOnlineInfo = res
        this.$set(this.linkOnlineInfo, "runningFlag", res.runningFlag)
        // linkFlag 是否在线  1是  0否
        this.updateIsOnline(this.isOnline)
        if (!this.isMiddlePowerCircuit) {
          this.isBreakerOpen = res.runningFlag == 0
          this.isBreakerClose = res.runningFlag == 1
        }
      }).finally(() => {
        if (this.isMiddlePowerCircuit) {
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
        }
      })

    },
    // 查询AMC仪表分合闸状态(amc仪表在线离线用之前接口判断，分合闸用这个接口)
    instrumentStatus() {
      let obj = {sn: this.domain.breakerCode}
      http(api.getQueryLockStatusSingle, obj).then(res => {
        // value 1 合闸 0 分闸
        // linkFlag 是否在线  1是  0否
        this.amcStatusClose = res[0]?.value == 1
        this.amcStatusOpen = res[0]?.value == 0
      })
    },
    loadHealthyStatus() {
      http(api.queryBreakerHealthStatusSingle, {
        domainCode: this.domain.code,
        stationCode: this.getStationCode
      }).then(res => {
        if (this.domain.breakerCode === "Be22cbaa4") {
          this.healthStatus = {
            healthIndicators: "",
            electricalLife: "",
            electricalLifeTimes: 10105,
            contactWear: "",
            mechanicalLife: "",
            mechanicalLifeTimes: 25502
          }
        } else {
          this.healthStatus = res || {}
        }
      })
    },
    loadOtherData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
      if (isEquipment(this.domain.type)) {
        this.loadBaseData()
        this.loadHealthyStatus()
        this.loadDiagnosisData()
      }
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
      if (!this.isCabinet) {
        http(api.queryBreakerProtectionParametersSingle, {domainCode: this.domain.code}).then(res => {
          this.tabContent.protectionParameters = res
        }).finally(this.updateTabs)
      }
    },
    loadBPQData() {
      let obj = {
        breakerCode: this.domain.breakerCode
      }
      http(api.getBreakerRunState, obj).then(res => {
        this.bpqState = res
      })
      http(api.getBreakerRunSpeed, obj).then(res => {
        this.bpqSpeed = res
      })
    },
    loadData() {
      if (isEquipment(this.domain.type)) {
        this.loadTopPanelData()
        this.loadOtherData()
      } else {
        this.updateTabs()
      }
      if (this.isAMC) {
        this.instrumentStatus()
      }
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
      this.amcStatusClose = false
      this.amcStatusOpen = false
      this.showMVLoadRate = false
      this.showPassword = true
      this.linkOnlineInfo.runningFlag = null
      if (this.domain.protocol == "AMC") {
        this.isAMC = true
      } else {
        this.isAMC = false
      }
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

.tab-no-data {
  margin: 30px auto;
  color: var(--fontColorSecondary);
}
</style>
