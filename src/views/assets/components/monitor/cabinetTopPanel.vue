<template>
  <div class="breaker-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper" v-if="!isMediumVoltageCabinet">
        <div class="asset-pic-wrapper content-bg card transformer">
          <img :src="pic" class="asset-pic card content-bg"
            @error="handleDomainPicError" />
          <span v-if="!pic" class="no-img-text">暂无图片</span>
        </div>
      </div>
      <div class="asset-left-wrapper-mediumVoltageCabinet" v-else>
        <!-- 中压柜图片&&利用率 -->
        <div class=" mediumVoltageCabinet">
          <img :src="pic" class="pic" @error="handleDomainPicError" />
          <div class="chartCard" v-show="!showMVLoadRate">
            <mediumVoltageCabintLoadRate ref="mediumVoltageloadRate" />
          </div>
        </div>
      </div>
      <div class="right-wrapper">
        <div class="right-top">
          <div class="top-title ">
            <span class="name">{{ this.baseInfo.domainName }}</span>
            <span class="name-des">
              总称： {{ this.baseInfo.breakerLargeTypeName }}
            </span>
            <span class="divider"></span>
            <span>型号： {{ this.baseInfo.model }}</span>
          </div>
          <div v-if="isDirectScreen()" class="lineDirectScreen"></div>
          <div class="top-line content-bg card">
            <div class="tag-box">
              <template v-for="(tag, index) in topRowItems">
                <span :key="index" :class="{ 'pointer-cursor': tag.label === '故障' || tag.label === '告警' }"
                 class="tag" @click="clickTag(tag.label)">
                  <span v-if="index > 0" class="item-line"></span>
                  <div class="item-icon-box" :style="{ '--bgColor': tag.color || 'rgba(0, 128, 255, .1)' }">
                    <img :src="$loadImg(tag.icon)" class="item-icon" />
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
          <!-- 中压柜告警数据 -->
          <faultAlarmInfo v-if="isMediumVoltageCabinet" :domain="this.domain" class="faultAlarmInfo"></faultAlarmInfo>
        </div>
        <!-- 中低压柜设备控制 -->
        <device-control v-if="isMediumVoltageCabinet" 
          :class="topRowItems.length === 0 ? 'deviceControl' : ''" :domain="this.domain" 
          :deviceHealthStatus="deviceHealthStatus" @allIntegratedProtector="getMVLoadRateStatus"></device-control>
        <div v-if="!isMediumVoltageCabinet" class="bottom-line-wrapper">
          <div class="switch-card content-bg card">
            <el-tabs v-model="activeTab">
              <el-tab-pane v-for="tab in tabs" :key="tab.name" :label="tab.label" :name="tab.name" />
            </el-tabs>
            <directScreen v-if="isDirectScreen()" :activeTabContent="activeTabContent"></directScreen>
            <div v-else :class="{ largeSize: isCabinetOrRoom && !isMediumVoltageCabinet }"
               class="data-items-wrapper scrollWarrp">
              <div v-for="(item, i) in activeTabContent" :key="i" 
                :class="{ 'three-col': isCabinetOrRoom }" class="data-item">
                <div class="value-wrapper">
                  <p class="value">
                    {{ $formatUiValue(getTabItemValue(item)) }}
                    <span class="units">{{ getTabItemUnit(item) }}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import {TabPane, Tabs, Tooltip} from "element-ui"
import http from "http"
import {find, get,  remove, replace} from "lodash"
import {mapGetters} from "vuex"
import {
  isCabinet,
  isDirectScreen,
  isDistributionRoom
} from "../../../../utils/breakers"
import {VOLTAGE_TYPES} from "../../../../utils/constants"
import {BREAKER_BOARD_TABS, BREAKER_TOP_ROW_ITEMS_MAP} from "../../utils/monitor"
import bus from "../../../../components/common/bus"
import deviceControl from "./deviceControl"
import faultAlarmInfo from "./faultAlarmInfo"
import mediumVoltageCabintLoadRate from "./mediumVoltageCabintLoadRate"
import directScreen from "./directScreen"
const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "cabinetTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    directScreen,
    elTooltip: Tooltip,
    elTabs: Tabs,
    elTabPane: TabPane,
    mediumVoltageCabintLoadRate,
    deviceControl,
    faultAlarmInfo
  },
  data() {
    return {
      cebintDetailshow: false,
      loading: false,
      isBreakerOpen: false,
      isBreakerClose: false,
      temperatureData: {},
      topPanelData: {},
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
      operationInfo: "",
      showPassword: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    isRoom() {
      return isDistributionRoom(this.domain.type)
    },
    isCabinetOrRoom() {
      return this.isCabinet || this.isRoom
    },
    isMediumVoltageCabinet() {
      return this.isCabinet && (this.domain.voltageType === VOLTAGE_TYPES.ZY.key 
      || this.domain.voltageType === VOLTAGE_TYPES.DY.key)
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
      if (this.isMediumVoltageCabinet && !pic) {
        return this.$loadImg("/new/cabinet-no-img.svg")
      }
      return picName ? this.$imageUrls + picName : ""
    },
    isOnline() {
      return !!this.linkOnlineInfo.linkFlag || this.isCabinetOrRoom || this.isTransformer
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
    }
  },
  mounted() {
    bus.$on("refreshRealTime", ()=>{
      this.loadOtherData() 
    })
    this.loadData()
  },
  beforeDestroy() {
    bus.$off("refreshBpqRealTime")
    bus.$off("refreshRealTime")
  },
  methods: {
    isDirectScreen() {
      return isDirectScreen(this.domain.type, this.domain.protocol)
    },
    click3D() {
      window.open("http://116.63.171.151:8082/#/")
    },
    refresh() {
      !this.isMediumVoltageCabinet && 
      !this.isDirectScreen() && this.loadTopPanelData()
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
      } else if (this.isMediumVoltageCabinet) {
        e.target.src = this.$loadImg("/new/cabinet-no-img.svg")
        e.target.onerror = null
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
    getTabItemValue(item) {
      if (item.static) {
        const value = this.getValueByPath(item.valuePath)
        return item.valueFormatter ? item.valueFormatter(value) : value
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
    //获取中压柜信息
    getMediumVoltageCabinetInfo() {
      if (this.domain.voltageType == "ZY") {
        let obj = {domainCode: this.domain.code}
        http(api.getQueryZYGInfo, obj).then(res => {
          this.baseInfo = res
          this.topPanelData = {
            operationNum: res.oamWorkNum,
            warningNum: res.warningNum,
            faultNum: res.faultNum,
            humidity: res.humidity,
            temperature: res.temperature,
            temperatureShow: res.temperature ? true : false,
            humidityShow: res.humidity ? true : false
          }
        }).finally(() => {
        })
      } else {
        // 低压
        let obj = {domainCode: this.domain.code}
        http(api.queryDYGInfo, obj).then(res => {
          this.baseInfo = res
          this.topPanelData = {
            operationNum: res.oamWorkNum,
            warningNum: res.warningNum,
            faultNum: res.faultNum,
            humidity: res.humidity,
            temperature: res.temperature,
            temperatureShow: res.temperature ? true : false,
            humidityShow: res.humidity ? true : false
          }
        }).finally(() => {
          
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
        if(!(this.isPSTZB || this.isMiddlePowerCircuit)){
          this.isBreakerOpen = res.runningFlag == 0
          this.isBreakerClose = res.runningFlag == 1
        }
      }).finally(()=>{
      })
      
    },
    loadOtherData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
      
      if (this.isCabinetOrRoom) {
        this.loadDiagnosisData()
        this.getMediumVoltageCabinetInfo()
      }
    },
    loadDiagnosisData() {
      // 直流屏请求运行信息
      if (!this.isCabinet || this.isDirectScreen()) {
        let obj = {domainCode: this.domain.code}
        http(api.queryBreakerDiagnosticAndOperationalInfo, obj).then(res => {
          this.tabContent.statusInfo = res.operational?.infoList
          this.tabContent.diagnosisInfo = res.diagnostic?.infoList
        }).finally(this.loadProtectionParameters)
      }
    },

    loadProtectionParameters() {
      if (!this.isCabinet) {
        http(api.queryBreakerProtectionParametersSingle, {domainCode: this.domain.code}).then(res => {
          this.tabContent.protectionParameters = res
        }).finally(this.updateTabs)
      }

    },
    loadData() {
      if (this.isCabinetOrRoom) {
        if (this.isMediumVoltageCabinet) {
          this.loadDiagnosisData()
          this.getMediumVoltageCabinetInfo()
        }else if(this.isDirectScreen()){
          this.loadDiagnosisData()
          this.getMediumVoltageCabinetInfo()
          // this.loadTopPanelData()
        }
      }
      this.updateTabs()
    },
    fatherClosed() {
      this.openClosed = false
    },
    updateTabs() {
      if (this.isCabinetOrRoom) {
        this.tabs = this.isMediumVoltageCabinet ? [BREAKER_BOARD_TABS.runningInfo] : [BREAKER_BOARD_TABS.basic]
        if(this.isDirectScreen()){
          this.tabs = [BREAKER_BOARD_TABS.runningInfo]
        }
      }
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
