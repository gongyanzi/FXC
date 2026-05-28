<template>

  <div class="breaker-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper room" >
        <div class="asset-pic-wrapper content-bg card transformer" >
          <img :src="pic" class="asset-pic card content-bg asset-pic-nofit"
            @error="handleDomainPicError" />
          <span v-if="!pic" class="no-img-text">暂无图片</span>
          <div class="asset-des-transformer">
            <room-load-rate ref="roomloadRate" :averageDailyLoad="pdfLoadInfo?.averageDailyLoad"
              :maximumDailyLoad="pdfLoadInfo?.maximumDailyLoad" :load-rate="pdfLoadInfo?.loadRatio"
              class="load-rate-panel " />
          </div>
        </div>
      </div>
      <div class="right-wrapper">
        <div class="right-top">
          <div>
            <div class="top-title bot-line">
              <span class="name">{{ this.domain.name }}</span>
            </div>
          </div>
        </div>
        <div class="room-panel-bottom">
          <div class="title">基本概况</div>
          <div class="room-data-warpper scrollWarrp">
            <div class="room-data" v-for="(item, i) in activeTabContent" :key="i">
              <svg-icon :icon-class="item.icon" class-name="room-data-icon"></svg-icon>
              <div class="room-item">
                <p class="value" v-if="item.label == '总容量'||item.label=='申报需量'">
                  {{ $formatUiValue(getValueByPath(item.valuePath)) }}
                </p>
                <p class="value" v-else>
                  {{ $formatUiValue(getTabItemValue(item)) }}
                  <span class="unit">{{ getTabItemUnit(item) }}</span>
                </p>
                <p class="label">{{ item.name || item.label }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <environmental-information v-if="showEnv"  class="envir" />
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {find, get,  replace} from "lodash"
import {mapGetters} from "vuex"
import {BREAKER_BOARD_TABS, TOP_PANEL_TAB_PANEL_MAP} from "../../utils/monitor"
import bus from "../../../../components/common/bus"
import environmentalInformation from "./environmentalInformation"
import RoomLoadRate from "./roomLoadRate"

const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "roomTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    environmentalInformation,
    RoomLoadRate
  },
  data() {
    return {
      loading: false,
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
      pdfLoadInfo: {
        averageDailyLoad: null,
        maximumDailyLoad: null,
        loadRatio: null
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
      isOil: true,
      linkOnlineInfo: {},
      warningPage: [],
      deviceHealthStatus: {},
      showMVLoadRate: false,
      showEnv: false,
      isAMC: this.domain.protocol == "AMC" ? true : false,
      amcStatusOpen: false,
      amcStatusClose: false,
      operationInfo: "",
      showPassword: true,
      bpqState: "",
      bpqSpeed: "",
      bpqStateMap: {
        "1": {icon: "inverter-zz", state: 1, name: "正转运行", class: ""},
        "2": {icon: "inverter-fz", state: 2, name: "反转运行", class: "bpq-reverse"},
        "3": {icon: "inverter-tj", state: 3, name: "停机中", class: "bpq-error"},
        "4": {icon: "inverter-gz", state: 4, name: "故障中", class: "bpq-error"},
        "5": {icon: "inverter-poff", state: 5, name: "POFF", class: "bpq-error"}
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    pic() {
      const {pic, openPic, closePic} = this.baseInfo
      const picName = this.isBreakerOpen ? openPic || pic : closePic || pic
      return picName ? this.$imageUrls + picName : ""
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
    bus.$off("refreshRealTime")
  },
  methods: {
    click3D() {
      window.open("http://116.63.171.151:8082/#/")
    },
    refresh() {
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
    getTabItemValue(item) {
      if (item.static) {
        const value = this.getValueByPath(item.valuePath)
        return item.valueFormatter ? item.valueFormatter(value) : value
      }
      if( this.isKBRSVG ){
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
    loadOtherData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
      this.loadRoomData()
      this.loadRoomEnvData()
    },
    loadRoomData() {
      let obj = {domainCode: this.domain.code, projectId: this.getStationCode}
      http(api.getPDFMonitorBasicInfo, obj).then(res => {
        this.topPanelData = {...res}
        this.pdfLoadInfo = res.pdfLoadInfo
        this.baseInfo.pic = res.pdfPic
        this.baseInfo.closePic = null
        this.baseInfo.openPic = null
        this.$set(this.baseInfo, "pic", res.pdfPic)
      })
    },
    loadRoomEnvData() {
      this.loading = true
      let obj = {domainCode: this.domain.code}
      http(api.getEnvMonitorFindSensorCards, obj).then(res => {
        this.loading = false
        this.topEnvData = res
        if (res.commonSensor?.length == 0 && res.dustSensor?.pmList == null 
        && res.warningBreakerInfo?.length == 0 && res?.doorSensor == null) {
          this.showEnv = false
        }else{
          this.showEnv = true
        }
      }).finally(()=>{
        this.loading = false
      })
    },
    loadData() {
      this.tabContent[BREAKER_BOARD_TABS.basic.name] = TOP_PANEL_TAB_PANEL_MAP[this.domain.type]
      this.loadRoomData()
      this.loadRoomEnvData()
      this.updateTabs()
    },
    fatherClosed() {
      this.openClosed = false
    },
    updateTabs() {
      this.tabs =  [BREAKER_BOARD_TABS.basic]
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
