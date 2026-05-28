<template>

  <div class="breaker-top spec-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper"  >
        <div class="asset-pic-wrapper content-bg card transformer" >
          <img :src="pic" class="asset-pic card content-bg"
            @error="handleDomainPicError" />
          <span v-if="!pic" class="no-img-text">暂无图片</span>
          <div class="bpqTyle" :class="bpqStateMap[bpqState]?.class ?? 'disable'">
            <svg-icon v-if="bpqState!=''" :icon-class="bpqStateMap[bpqState].icon" class-name="bpq-icon"></svg-icon>
            <span class="text">{{bpqState==""?"--":bpqStateMap[bpqState].name}}</span>
          </div>
          <div class="asset-des-inverter">
            <inverter-speed :speed="bpqSpeed"></inverter-speed>
          </div>
        </div>
      </div>
      <div class="right-wrapper">
        <div class="right-top">
          <div class="top-title bot-line" >
            <iw-tooltip :content="baseInfo.domainName" placement="top-start">
              <span class="name overflow">{{ baseInfo.domainName }}</span>
            </iw-tooltip>
            <span class="name-des">
              {{ ' 总称：' + baseInfo.breakerLargeTypeName }}
            </span>
            <span class="divider"></span>
            <span>型号： {{ baseInfo.model }}</span>
          </div>
        </div>
        <template v-if="isSupportBPQMode">
          <template v-if="(isDJ&&isSupportBPQControl)||isBPQ">
            <inverter-top-bottom  @showSetControl="getSetControl" @singleControl="singleControl"/>
          </template>
        </template>
      </div>
      <inverter-set-model v-if="!showPassword" ref="setModel" @setBpqParameter="setBpqParameter"></inverter-set-model>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {find, get, isEmpty, isNull, remove, replace, flatten} from "lodash"
import {mapGetters} from "vuex"
import {
  isCabinet,
  isDirectScreen,
  isBpq,
  isDJ
} from "../../../../utils/breakers"
import {PWD_REGEX} from "../../../../utils/rules"
import {BREAKER_BOARD_TABS, BREAKER_TOP_ROW_ITEMS_MAP} from "../../utils/monitor"
import bus from "../../../../components/common/bus"
import IwTooltip from "../../../../components/iw/iwTooltip"
import InverterTopBottom from "./inverterTopBottom.vue"
import InverterSpeed from "./inverterSpeed"
import InverterSetModel from "./inverterSetModel"

const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "bpqTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    IwTooltip,
    InverterTopBottom,
    InverterSpeed,
    InverterSetModel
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
    operationIcon() {
      return this.isBreakerOpen || this.amcStatusOpen ? this.operationIconMap.turquoise :
        this.linkOnlineInfo.runningFlag == 2 ? this.operationIconMap.disable : this.operationIconMap.grey
    },
    isCabinet() {
      return isCabinet(this.domain.type)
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
    isShowOnline(){
      return !isNull(this.linkOnlineInfo.linkFlag)
    },
    isDJ(){
      return isDJ(this.domain.type)
    },
    isBPQ(){
      return isBpq(this.domain.type)
    },
    isSupportBPQMode() {
      let buttons = []
      if (this.getSelectmenu?.routeUrl === this.$route.path) {
        buttons = this.getSelectmenu.button
      } else {
        let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
        buttons = find(children, ["routeUrl", this.$route.path])?.button || []
      }
      return find(buttons, ["menuName", "变频器控制面板"])
    },
    isSupportBPQControl(){
      return this.baseInfo.isControl == 0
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
    getSetControl(){
      if(this.showPassword){
        this.$prompt("控制密码", "远程参数设置", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputPlaceholder: "请输入控制密码",
          inputType: "password",
          inputErrorMessage: "密码格式不正确，8至30位数字、大小写英文、特殊字符四选三",
          inputPattern: PWD_REGEX
        }).then(({value}) => {
          http(api.controlPwdCheck, {
            // eslint-disable-next-line no-undef
            controlPwd: hex_md5(value),
            projectId: this.getStationCode
          }).then(() => {
            this.$message({
              type: "success",
              message: "密码正确"
            })
            this.showPassword = false
            setTimeout(() => {
              this.$refs.setModel.showDrawer()
            }, 500)
          }).catch(()=>{
            this.showPassword = true
          })
        })
      }else{
        this.$refs.setModel.showDrawer()
      }
    },
    singleControl(item){
      if(this.showPassword){
        this.$prompt("控制密码", "远程" + item.name, {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputPlaceholder: "请输入控制密码",
          inputType: "password",
          inputErrorMessage: "密码格式不正确，8至30位数字、大小写英文、特殊字符四选三",
          inputPattern: PWD_REGEX
        }).then(({value}) => {
          http(api.controlPwdCheck, {
            // eslint-disable-next-line no-undef
            controlPwd: hex_md5(value),
            projectId: this.getStationCode
          }).then(() => {
            this.$message({
              type: "success",
              message: "密码正确"
            })
            this.showPassword = false
            setTimeout(() => {
              this.singleSetControl(item)
            }, 500)
          }).catch(()=>{
            this.showPassword = true
          })
        })
      }else{
        this.singleSetControl(item)
      }
    },
    singleSetControl(item){
      let obj = {
        domainCode: this.domain.code,
        switchWays: "s1",
        controlType: item.key
      }
      http(api.getMonitorControlBreakerStatus, obj).then(() => {
        this.$message({
          type: "success",
          message: item.name + "命令下发成功"
        })
        this.setBpqParameter()
      })
    },
    setBpqParameter(){
      bus.$emit("refreshBpqRealTime")
    },
    isDirectScreen() {
      return isDirectScreen(this.domain.type, this.domain.protocol)
    },
    click3D() {
      window.open("http://116.63.171.151:8082/#/")
    },
    refresh() {
      this.loadBPQData()
    },
    loadDataItemIcon(item) {
      const imgName = item.icon || `/icon/${item.showIcon}.svg`
      return this.$loadImg(imgName) || this.$loadImg("/new/realtime-declared-demand.png")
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
    },
    loadFailWarningNumber(){
      http(api.queryBreakerFailuresWarningTemperatureHumidity, {domainCode: this.domain.code}).then(res => {
        this.topPanelData = res
      }).finally(() => {
      })
    },
    loadBaseData() {
      http(api.queryBreakerBasicInfoSingle, {domainCode: this.domain.code}).then(res => {
        this.baseInfo = res
      })
    },
    loadProtectionParameters() {
      http(api.queryBreakerProtectionParametersSingle, {domainCode: this.domain.code}).then(res => {
        this.tabContent.protectionParameters = res
      }).finally(this.updateTabs)
    },
    loadBPQData(){
      let obj = {
        breakerCode: this.domain.breakerCode
      }
      http(api.getBreakerRunState, obj).then(res=>{
        this.bpqState = res
      })
      http(api.getBreakerRunSpeed, obj).then(res=>{
        this.bpqSpeed = res
      })
    },
    loadData() {
      this.loadBaseData()
      this.loadFailWarningNumber()
      this.linkOnlineInfo.linkFlag = null
      this.loadBPQData()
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
