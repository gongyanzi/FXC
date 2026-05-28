<template>
  <div class="breaker-board-wrapper border-bg">
    <component
      :is="currentComponent"
      :key="currentComponent+getTheme"
      ref="breakerTopPanel"
      :transformer-data="transformerLoadRateData"
      ></component>
    <!-- :style="{height:topPanelHeight+'px'}" -->
    <div
      class="cards-wrapper"
      v-loading="loading"
      :class="{ 'content-bg': !isRoom, 'no-border': isRoom }"
    >
      <div v-if="tabs.length && !isRoom" class="tab-card content-bg">
        <el-tabs v-model="activeTab">
          <el-tab-pane
            v-for="tab in tabs"
            :key="tab.name"
            :label="tab.label"
            :name="tab.name"
          />
        </el-tabs>
        <div
          class="suspend"
          v-if="(activeTab == 'electrical' || activeTab == 'power'||activeTab=='realTime')"
        >
          <span class="update-time">数据更新时间 {{ updateTime }}</span>
          <div class="suspend-right" v-if="!isDirectScreen&&!isBpq">
            <div
              class="suspend2"
              v-if="showRight"
              :class="{ actives: activeTabRight == 0 }"
              @click="toggle(0)"
            >
              实时数据
            </div>
            <div
              class="suspend2"
              v-if="showRight"
              :class="{ actives: activeTabRight == 1 }"
              @click="toggle(1)"
            >
              历史趋势
            </div>
          </div>
          <div class="suspend-right" v-if="isBpq">
            <div
              class="suspend2 actives"
            >
              历史趋势
            </div>
          </div>
        </div>
      </div>
      <div class="nodata" v-else-if="tabs.length == 0 && !isRoom">暂无数据</div>
      <grid-layout
        v-if="layouts && layouts.length"
        :key="domain.code + activeTab"
        :col-num="12"
        :is-draggable="false"
        :is-resizable="false"
        :layout.sync="layouts"
        :margin="isRoom ? [0, 0] : [16, 16]"
        :row-height="gridColumnHeight"
        :class="['grid-layout', { flexone: activeTab == 'dataMonitor' }]"
      >
        <grid-item
          v-for="item in layouts"
          :key="item.i"
          :h="item.h"
          :i="item.i"
          :static="item.static"
          :style="{ display: item.w ? '' : 'none' }"
          :w="item.w"
          :x="item.x"
          :y="item.y"
          :class="{
            card: !isRoom && !isMediumVoltageCabinet,
            'card-spec': isRoom,
            'flex-fill': isRoom,
          }"
          drag-ignore-from="a, button, .el-dropdown"
          @container-resized="containerResized"
        >
          <component
            v-bind:is="componentMap[item.id]"
            v-if="componentMap[item.id]"
            :size="itemsSize[item.i] || { width: 100, height: 100 }"
            :title="item.title"
            :transformer-data="transformerLoadRateData"
            :type="item.id"
            :fromType="item.rightType"
            :activeTabContent="activeTabContent"
            :realTimes="realTimes"
            :activeTab="activeTab"
            :deviceDomainCode="deviceDomainCode"
            :deviceBreakCode="deviceBreakCode"
            :checkedCardData="checkedCardData"
          />
          <span v-else>{{ item.i }}</span>
        </grid-item>
      </grid-layout>
      <template v-if="isTransformer">
        <transformer-electrical-mid-card
          v-if="activeTab === 'electrical' && activeTabRight == '0'"
          :transformer-data="transformerData"
          class="transformer-ele-card scrollWarrp card content-bg"
          title="运行参数"
          type="transformerEleParams"
        />
      </template>
    </div>
  </div>
</template>

<script>
import {TabPane, Tabs} from "element-ui"
import {get, isNull, map, sortBy} from "lodash"
import {GridItem, GridLayout} from "vue-grid-layout"
import {formatDate} from "../../../../utils"
import {
  BREAKER_BOARD_TABS,
  BREAKER_LAYOUTS_MAP,
  MONITOR_CARD_COMPONENT_MAP,
  BREAKER_TOP_COMPONENT_MAP
} from "../../utils/monitor"
import BreakerElectricalMidCard from "./breakerElectricalMidCard"
import HistoryTransformerTrends from "./historyTransformerTrends"
import HistoryTrends from "./historyTrends"
import TransformerElectricalMidCard from "./transformerElectricalMidCard"
import InverterRealTime from "./inverterRealTime"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import bus from "../../../../components/common/bus"
import {
  isNdm,
  isNdb,
  isNdw,
  isCabinet,
  isDb,
  isDYDLQ,
  isDistributionRoom,
  isMiddlePowerCircuit,
  isNdq,
  isKBRSVG,
  isTransformer,
  isDirectScreen,
  isBpq,
  isDJ
} from "../../../../utils/breakers"
import {EQUIPMENT_TYPE, VOLTAGE_TYPES} from "../../../../utils/constants"
import BreakerStatus from "./breakerStatus"
import BreakerTopPanel from "./breakerTopPanel"
import roomTopPanel from "./roomTopPanel"
import transformerTopPanel from "./transformerTopPanel"
import cabinetTopPanel from "./cabinetTopPanel"
import bpqTopPanel from "./bpqTopPanel"
import zhjdbhqTopPanel from "./zhjdbhqTopPanel"
import diagnosisInfo from "./diagnosisInfo"
import ElectricityConsumptionAnalysis from "./electricityConsumptionAnalysis"
import ProtectionParameters from "./protectionParameters"
import runningInfo from "./runningInfo"
import TransformerTempCurve from "./transformerTempCurve"
import zlpgElectricalLeft from "./zlpgElectricalLeft"
import zlpgElectricalRight from "./zlpgElectricalRight"
import ctcwElectricalRight from "./ctcwElectricalRight"

export default {
  name: "BreakerBoard",
  components: {
    zlpgElectricalLeft,
    zlpgElectricalRight,
    ctcwElectricalRight,
    BreakerElectricalMidCard,
    TransformerElectricalMidCard,
    HistoryTrends,
    HistoryTransformerTrends,
    ElectricityConsumptionAnalysis,
    BreakerTopPanel,
    BreakerStatus,
    TransformerTempCurve,
    elTabs: Tabs,
    elTabPane: TabPane,
    GridItem,
    GridLayout,
    ProtectionParameters,
    runningInfo,
    diagnosisInfo,
    InverterRealTime,
    roomTopPanel,
    transformerTopPanel,
    cabinetTopPanel,
    bpqTopPanel,
    zhjdbhqTopPanel
  },
  inject: ["domain"],
  provide() {
    return {
      historyActiveTab: this.historyActiveTab,
      getWhitchChart: (val) => this.handleHistoryChart(val)
    }
  },
  data() {
    return {
      checkedCardData: {},
      loading: false,
      updateTime: "",
      activeTab: BREAKER_BOARD_TABS.electrical.name,
      activeTabRight: 0,
      itemsSize: {},
      componentMap: MONITOR_CARD_COMPONENT_MAP,
      gridColumnHeight: 0,
      topPanelHeight: 0,
      tabs: [],
      transformerData: {},
      transformerLoadRateData: {
        loadRate: null,
        kva: null,
        apparentPower: null,
        primaryVoltage: null,
        secondaryVoltage: null
      },
      timer: null,
      timerBot: null,
      historyActiveTab: {
        index: 0
      },
      deviceDomainCode: "",
      activeTabContent: [],
      sumDatas: {},
      deviceBreakCode: "",
      activeTabContents: {},
      realTimes: {},
      copyLayout: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    layouts() {
      let layouts = []
      if (this.isCabinet || this.isPSTZB || this.isKBRSVG) {
        layouts =
            BREAKER_LAYOUTS_MAP[this.domain.type + (this.domain.voltageType ?? "")] ||
            BREAKER_LAYOUTS_MAP[this.domain.protocol] ||
            []
      } else {
        if (this.domain.communicationFlag == 0 && (this.isNdm || this.isNdb || this.isNdw)) {
          layouts = BREAKER_LAYOUTS_MAP[EQUIPMENT_TYPE.DYDLQ.type]
        } else {
          layouts =
              BREAKER_LAYOUTS_MAP[this.domain.largeType] ||
              BREAKER_LAYOUTS_MAP[this.domain.type] || []
          if(this.isNdq){
            layouts.electrical[0][0].title = "相电压"
          }
        }
      }
      return map(
        get(layouts, this.activeTab, [])[this.activeTabRight],
        (item) => ({
          ...item,
          i: item.i + this.domain.largeType + this.domain.code,
          id: item.i
        })
      )
    },
    isRoom() {
      return isDistributionRoom(this.domain.type)
    },
    isTransformer() {
      return isTransformer(this.domain.type)
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    isBpq(){
      return isBpq(this.domain.type) || isDJ(this.domain.type)//this.domain.type == "NDW"//
    },
    isDirectScreen() {
      return isDirectScreen(this.domain.type, this.domain.protocol)
    },
    isDb() {
      return isDb(this.domain.type)
    },
    isNdm() {
      return isNdm(this.domain.type)
    },
    isNdb() {
      return isNdb(this.domain.type)
    },
    isNdw() {
      return isNdw(this.domain.type)
    },
    isDYDLQ() {
      return isDYDLQ(this.domain.type)
    },
    isMiddlePowerCircuit(){
      return isMiddlePowerCircuit(this.domain.type)
    },
    isNdq() {
      return isNdq(this.domain.type)
    },
    isKBRSVG() {
      return isKBRSVG(this.domain.type)
    },
    isMediumVoltageCabinet() {
      return (
        this.isCabinet &&
        (this.domain.voltageType == VOLTAGE_TYPES.ZY.key ||
          this.domain.voltageType == VOLTAGE_TYPES.DY.key)
      )
    },
    showRight() {
      return !(this.isTransformer && this.activeTab === "temperature")
    },
    isPSTZB(){
      return this.domain.type == EQUIPMENT_TYPE.ZHJDBHQ.type
    },
    currentComponent() {
      return BREAKER_TOP_COMPONENT_MAP[this.domain.type] || BREAKER_TOP_COMPONENT_MAP["default"]
    }
  },
  mounted() {
    this.calcColHeight()
    window.onresize = this.calcColHeight
    if (this.isDb || this.isDYDLQ || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB
    || this.isNdm || this.isNdb || this.isNdw || this.isKBRSVG) {
      this.sumDataDB(this.domain)
      this.checkedCardData = this.domain
    }
    bus.$on("domainCode", (val) => {
      this.loading = true
      this.deviceDomainCode = val.domainCode
      this.deviceBreakCode = val.breakerCode
      this.checkedCardData = val
      this.sumDataPDG(val)
    })
    this.init()
  },
  beforeDestroy() {
    bus.$off("domainCode")
    this.clearTimer()
    bus.$off("refreshRealTime")
  },
  methods: {
    handleHistoryChart(val) {
      this.historyActiveTab.index = val
      this.activeTabRight = 1
    },
    toggle(str) {
      this.activeTabRight = str
      if (
        this.activeTab == "electrical" &&
        (this.isMediumVoltageCabinet || this.isDb || this.isDYDLQ || this.isKBRSVG
        || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB || this.isNdm || this.isNdb || this.isNdw) &&
        str == 0
      ) {
        let numArr = []
        for (let i in this.layouts) {
          if (this.copyLayout.indexOf(this.layouts[i].title) >= 0) {
            numArr.push(i)
            this.layouts[i].w = 12 / this.copyLayout.length
          } else {
            this.layouts[i].w = 0
            this.layouts[i].x = 0
          }
        }
        for (let i in numArr) {
          this.layouts[numArr[i]].x = i * (12 / numArr.length)
        }
      }
    },
    calcColHeight() {
      let board = document.getElementsByClassName("real-time-monitor")[0]
      this.topPanelHeight = Math.floor(
        Math.min(Math.max(board.offsetHeight * 0.4, 250), 380)
      )
      // this.gridColumnHeight = Math.floor(
      //   Math.min(Math.max(board.offsetHeight - 476, 348), 370)
      // )
      this.gridColumnHeight = Math.floor(
        Math.max(Math.max(board.offsetHeight * 0.4, 250), 450)
      ) //Math.floor(Math.max(board.offsetHeight - 404, 420))
      // bus.$on("gridHeight", (val) => {
      //   if(val){
      //     this.gridColumnHeight = Math.floor(
      //       Math.max(Math.max(board.offsetHeight * 0.4, 250), 700)
      //     ) //Math.floor(Math.max(board.offsetHeight - 404, 420))
      //   }else{
      //     this.gridColumnHeight = Math.floor(
      //       Math.max(Math.max(board.offsetHeight * 0.4, 250), 450)
      //     ) //Math.floor(Math.max(board.offsetHeight - 404, 420))
      //   }
      // })
    },
    containerResized(i, newH, newW, newHPx, newWPx) {
      this.itemsSize = {
        ...this.itemsSize,
        [i]: {width: newWPx, height: newHPx}
      }
    },
    clearTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
      if (this.timerBot) {
        clearInterval(this.timerBot)
        this.timerBot = null
      }
    },
    startTimer() {
      this.clearTimer()
      const isMediumVoltage =
        (this.isCabinet &&
          (this.domain.voltageType === VOLTAGE_TYPES.ZY.key ||
            this.domain.voltageType === VOLTAGE_TYPES.DY.key)) ||
        isMiddlePowerCircuit(this.domainType)
      const timeout = isMediumVoltage ? 500 : 3000
      this.updateTime = formatDate(new Date(), "yyyy/MM/dd hh:mm:ss")
      const timeoutBot = 900000
      this.timer = setInterval(this.refresh, timeout)
      this.timerBot = setInterval(this.refreshBot, timeoutBot)
    },
    refresh() {
      this.$refs.breakerTopPanel.refresh()
      this.updateTime = formatDate(new Date(), "yyyy/MM/dd hh:mm:ss")
    },
    refreshBot() {
      if (this.domain.isOnline || this.isBpq || this.isRoom || this.isTransformer) {
        this.updateTime = formatDate(new Date(), "yyyy/MM/dd hh:mm:ss")
        bus.$emit("refreshRealTime")
        if (this.isDb || this.isDYDLQ || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB
          || this.isNdm || this.isNdb || this.isNdw || this.isKBRSVG) {
          this.sumDataDB(this.domain)
          this.checkedCardData = this.domain
        }
      }
      this.loadTransformerData()
    },
    // 总数据
    sumDataPDG(val) {
      let params = {
        breakCode: val?.breakerCode ?? this.domain.breakerCode,
        domainCode: val?.domainCode ?? this.domain.code
      }
      http(api.isOrHead, params).then((res) => {
        this.sumDatas = res
      })
    },
    sumDataDB(val) {
      let params = {
        breakCode: val?.breakerCode ?? this.domain.breakerCode,
        domainCode: val?.domainCode ?? this.domain.code
      }
      http(api.appearance, params).then((res) => {
        this.sumDatas = res
      })
    },
    updateTabs() {
      if (this.isTransformer) {
        this.tabs = [
          {label: "运行参数", name: "electrical"},
          BREAKER_BOARD_TABS.temperature
        ]
      } else if (this.isMediumVoltageCabinet || this.isDb || this.isDYDLQ 
      || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB || this.isKBRSVG
      || this.isNdm || this.isNdb || this.isNdw) {
        this.loading = true
      } else {
        const value = true
        switch (value) {
          case this.isCabinet || isDistributionRoom(this.domain.type):
            if (this.isDirectScreen) {
              this.tabs = [BREAKER_BOARD_TABS.electrical]
            }else{
              this.tabs = [BREAKER_BOARD_TABS.dataMonitor, BREAKER_BOARD_TABS.electrical, BREAKER_BOARD_TABS.power]
            }
            break
          case isNdq(this.domain.type):
            this.tabs = [BREAKER_BOARD_TABS.electrical]
            break
          case this.isNdm || this.isNdb || this.isNdw:
            this.tabs = [BREAKER_BOARD_TABS.electrical, BREAKER_BOARD_TABS.power]
            break
          case this.isBpq:
            this.tabs = [BREAKER_BOARD_TABS.realTime]
            break
          default:
            this.tabs = [BREAKER_BOARD_TABS.electrical]
        }
      }
      this.activeTab = this.tabs.length ? this.tabs[0].name : ""
    },
    loadTransformerData() {
      if (this.isTransformer) {
        http(api.BYQMonitorQueryLoadInfo, {
          domainCode: this.domain.code,
          projectId: this.getStationCode
        }).then((res) => {
          this.transformerLoadRateData = res || {}
          this.transformerLoadRateData.loadRate = !isNull(res.loadRate)
            ? String(res.loadRate)
            : res.loadRate
        })
        http(api.BYQCurrentAndVoltage, {domainCode: this.domain.code}).then(
          (res) => {
            res = res == "操作成功" ? {} : res
            if(res){
              let sortList = sortBy(res.list, ({name})=>name === "功率因数" ? 0 : 1)
              res.list = sortList
              this.transformerData = res  || {}
            }else{
              this.transformerData = {}
            }
          }
        )
      }
    },

    init() {
      this.loadTransformerData()
      this.startTimer()
      this.updateTabs()
    },
    selectParam() {
      if (
        this.activeTab == "electrical" &&
        (this.isMediumVoltageCabinet || this.isDb || this.isDYDLQ 
        || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB || this.isNdm || this.isNdb || this.isNdw || this.isKBRSVG)
      ) {
        let numArr = []
        for (let i in this.layouts) {
          if (this.copyLayout.indexOf(this.layouts[i].title) >= 0) {
            numArr.push(i)
            this.layouts[i].w = 12 / this.copyLayout.length
          } else {
            this.layouts[i].w = 0
            this.layouts[i].x = 0
          }
        }
        for (let i in numArr) {
          this.layouts[numArr[i]].x = i * (12 / numArr.length)
        }
        if (this.sumDatas.electrical.harmonic?.harmonic) {
          // 谐波畸变率
          this.realTimes.harmonic = this.sumDatas.electrical.harmonic?.data
        }
        if (this.sumDatas.electrical.power?.power) {
          // 功率
          this.realTimes.power = this.sumDatas.electrical.power?.data
        }
        if (this.sumDatas.electrical.voltage?.voltage) {
          // 电流电压
          this.realTimes.valtage = this.sumDatas.electrical.voltage?.data
        }
      } else if (this.activeTab == "power" && (this.isMediumVoltageCabinet || this.isMiddlePowerCircuit
      || this.isNdm || this.isNdb || this.isNdw || this.isKBRSVG)) {
        let obj = {energy: this.sumDatas.energy.electricEnergy.data}
        this.realTimes = obj
      }
    }
  },
  watch: {
    "domain.code"() {
      this.loading = false
      this.activeTabRight = 0
      if (this.isDb || this.isDYDLQ || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB
      || this.isNdm || this.isNdb || this.isNdw || this.isKBRSVG) {
        this.checkedCardData = this.domain
        this.sumDataDB(this.domain)
      }
      this.clearTimer()
      this.init()
      this.deviceBreakCode = this.domain.breakerCode
      this.deviceDomainCode = this.domain.code
    },
    activeTab() {
      this.activeTabRight = 0
      this.startTimer()
      this.activeTabContent = this.activeTabContents[this.activeTab]
      this.selectParam()
    },
    sumDatas() {
      this.copyLayout = []
      this.realTimes = {}
      this.activeTabContents = {}
      if (this.isDb || this.isDYDLQ || this.isNdq || this.isMiddlePowerCircuit || this.isPSTZB || this.isKBRSVG
      || this.isNdm || this.isNdb || this.isNdw) {
        this.loading = false
        this.tabs = []
        for (let i in this.sumDatas) {
          if (this.sumDatas[i]?.electrical) {
            this.tabs.push(BREAKER_BOARD_TABS.electrical)
            if (this.sumDatas[i].harmonic.harmonic) {
              // 谐波畸变率
              this.realTimes.harmonic = this.sumDatas[i].harmonic?.data
              this.copyLayout.push("谐波畸变率")
            }
            if (this.sumDatas[i].power.power) {
              // 功率
              this.realTimes.power = this.sumDatas[i].power?.data
              this.copyLayout.push("功率")
            }
            if (this.sumDatas[i].voltage.voltage) {
              // 电流电压
              this.realTimes.valtage = this.sumDatas[i].voltage?.data
              if(this.isNdq){
                this.copyLayout.push("相电压")
              }else{
                this.copyLayout.push("电流电压")
              }
            }
          } else if (this.sumDatas[i]?.energy) {
            this.realTimes.energy = this.sumDatas[i].electricEnergy.data
            this.tabs.push(BREAKER_BOARD_TABS.power)
            this.activeTabContents.energy =
              this.sumDatas[i]?.electricEnergy?.data
          }
        }
        // if(this.isNdm || this.isNdw){
        //   this.tabs.push(BREAKER_BOARD_TABS.contactTemperatureMeasurement)
        // }
        this.selectParam()
      } else {
        this.loading = false
        this.activeTabContents = {}
        this.tabs = []
        for (let i in this.sumDatas) {
          if (this.sumDatas[i]?.protectionParameters) {
            this.tabs.push(BREAKER_BOARD_TABS.protectionParameters)
            this.activeTabContents.protectionParameters =
              this.sumDatas[i]?.data
          } else if (this.sumDatas[i]?.runningInfo) {
            this.tabs.push(BREAKER_BOARD_TABS.runningInfo)
            this.activeTabContents.statusInfo =
              this.sumDatas[i]?.data?.infoList
          } else if (this.sumDatas[i]?.diagnosisInfo) {
            this.tabs.push(BREAKER_BOARD_TABS.diagnosisInfo)
            this.activeTabContents.diagnosisInfo =
              this.sumDatas[i]?.data?.infoList
          } else if (this.sumDatas[i]?.electrical) {
            this.tabs.push(BREAKER_BOARD_TABS.electrical)
            if (this.sumDatas[i].harmonic.harmonic) {
              // 谐波畸变率
              this.realTimes.harmonic = this.sumDatas[i].harmonic?.data
              this.copyLayout.push("谐波畸变率")
            }
            if (this.sumDatas[i].power.power) {
              // 功率
              this.realTimes.power = this.sumDatas[i].power?.data
              this.copyLayout.push("功率")
            }
            if (this.sumDatas[i].voltage.voltage) {
              // 电流电压
              this.realTimes.valtage = this.sumDatas[i].voltage?.data
              if(this.isNdq){
                this.copyLayout.push("相电压")
              }else{
                this.copyLayout.push("电流电压")
              }
            }
          } else if (this.sumDatas[i]?.energy) {
            this.realTimes.energy = this.sumDatas[i].electricEnergy.data
            this.tabs.push(BREAKER_BOARD_TABS.power)
            this.activeTabContents.energy =
              this.sumDatas[i]?.electricEnergy?.data
          }
        }
      }
      this.activeTabContent = this.activeTabContents[this.activeTab]
    },
    tabs() {
      this.activeTab = this.tabs[0]?.name
    }
  }
}
</script>

<style lang="less" scoped>
.breaker-board-wrapper {
  display: flex;
  flex: 1;
  flex-direction: column;
  border-radius: 8px;
  overflow: auto;
}

.top-panel {
  flex-shrink: 0;
}

.tab-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 16px 0;
  border-radius: 10px;

  /deep/ .el-tabs {
    .el-tabs__item {
      font-size: 16px !important;

      &.is-active {
        color: var(--fontColorTitle) !important;
      }
    }
  }

  /deep/ .el-tabs__header {
    margin-bottom: 0;

    .el-tabs__item {
      height: 40px;
      line-height: 40px;
      color: #778ca2;
    }

    .el-tabs__nav-wrap::after {
      display: none;
    }
  }

  .update-time {
    font-size: 14px;
    color: var(--fontColorSecondary);
    margin-right: 16px;
  }
}
.nodata {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
/deep/ .vue-grid-layout {
  .vue-grid-item {
    background: var(--background1stLvContainer);
  }
}

.card-layout {
  padding: 16px;
  background-color: var(--background1stLvContainer);
}

/deep/ .title-mark {
  display: none;
}

/deep/ .card-layout {
  .time-stamp {
    display: none;
  }
}

/deep/ .featureTips {
  left: unset;
  right: 50px;
  top: 250px;
}

.card {
  // border-radius: 10px;
  // border: 1px solid var(--border);

  &-spec {
    border-radius: 10px;
    // border: 1px solid var(--border);

    + .card-spec {
      margin-left: 16px;
    }
  }
}

.transformer-ele-card {
  margin: 10px 16px;
  flex: 1;
  width: auto;
  overflow: auto;
}

.cards-wrapper {
  margin-top: 16px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  // overflow: hidden;
  border: 1px solid var(--border);
  &.no-border {
    border: none;
  }
}

.button-spec {
  color: var(--fontColorTitle);
}

.el-button--light {
  background: var(--themeColorAlpha10Per) !important;
  color: var(--themeColor) !important;
  border: none !important;
}

.suspend {
  display: flex;
  align-items: center;
}

.suspend-right {
  display: flex;
  justify-content: flex-end;
  box-sizing: border-box;
  padding: 8px 0;
}

.suspend2 {
  padding: 6px 16px;
  line-height: 14px;
  font-size: 14px;
  color: var(--fontColorRegular);
  cursor: pointer;
  font-weight: bold;
  box-sizing: border-box;
  border-radius: 8px;
}

.actives {
  border-radius: 8px;
  border: 1px solid var(--themeColorAlpha10Per);
  background: var(--themeColorAlpha10Per);
  color: var(--themeColor);
}
.flexone {
  flex: 1;
}
.flex-fill {
  height: 100% !important;
}
</style>
