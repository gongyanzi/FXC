<template>
  <base-card-layout :title="title" :showTitle="false" has-chart has-more>
    <template slot="header">
      <div class="mode-btn-group">
        <template v-for="(mode,index) in dataModes">
          <span v-if="index > 0" :key="mode.key" class="space-line"></span>
          <span :key="mode.value" :class="{'is-active': dataMode === mode.value}"
            class="data-mode" plain size="mini" type="text" @click="changeMode(mode)">
            {{ mode.value }}
          </span>
        </template>
      </div>
    </template>
    <template slot="content">
      <div v-if="noData" class="no-data">暂无数据</div>
      <electrical-line-chart v-else :chart-data="chartData" :data-type="dataMode" :domain-type="domain.type"
        :size="chartSize" :units="unit" :getLegendsOption="specDefaultLegendsOption"
        :voltage-type="domain.voltageType" show-legends />
    </template>
  </base-card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {isEmpty} from "lodash"
import {mapGetters} from "vuex"
import {defaultLegendsOption} from "../../../../components/charts/chart"
import bus from "../../../../components/common/bus"
import {
  isCabinet, 
  isNdq, 
  isDb, 
  isDYDLQ, 
  isMiddlePowerCircuit, 
  isNdb, 
  isNdm, 
  isNdw, 
  isIntegratedProtector,
  isKBRSVG
} from "../../../../utils/breakers"
import BaseCardLayout from "./baseCardLayout"
import ElectricalLineChart, {dataTypeMap} from "./electricalLineChart"

const defaultChartData = {
  timeLine: [],
  unit: "",
  legends: [],
  status: {},
  yList: [],
  threshold: []
}

export default {
  name: "historyTrends",
  components: {
    BaseCardLayout,
    ElectricalLineChart
  },
  inject: ["domain", "historyActiveTab", "getWhitchChart"],
  provide() {
    return {
      showHisChart: this.showHisChart
    }
  },
  props: {
    checkedCardData: {
      type: Object
    },
    title: {
      type: String
    },
    activeTab: {
      type: String
    },
    size: {
      type: Object
    },
    fromType: {
      type: Number
    },
    deviceDomainCode: {
      type: String
    },
    deviceBreakCode: {
      type: String
    }
    // historyActiveTab:{
    //   type:Number
    // }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    colors() {
      const colors = [
        ["rgba(245, 170, 77, 0)", "rgba(245, 170, 77, 1)", "rgba(245, 170, 77, 0)"],
        ["rgba(56, 204, 186, 0)", "rgba(56, 204, 186, 1)", "rgba(56, 204, 186, 0)"],
        ["rgba(255, 114, 85, 0)", "rgba(255, 114, 85, 1)", "rgba(255, 114, 85, 0)"],
        ["rgba(255, 114, 85, 0)", "rgba(79, 118, 196, 1)", "rgba(255, 114, 85, 0)"]
        
      ]
      const dataType = (this.dataMode || "").substring(0, 2)
      if (this.labelMap[dataType].legends.length === 4) {
        return [["rgba(56, 125, 255, 0)", "rgba(56, 125, 255, 1)", "rgba(56, 125, 255, 0)"], ...colors]
      }
      return colors
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    isDb() {
      return isDb(this.domain.type)
    },
    isNdb() {
      return isNdb(this.domain.type)
    },
    isNdw() {
      return isNdw(this.domain.type)
    },
    isNdm() {
      return isNdm(this.domain.type)
    },
    isDYDLQ() {
      return isDYDLQ(this.domain.type)
    },
    isNdq() {
      return isNdq(this.domain.type)
    },
    isKBRSVG(){
      return isKBRSVG(this.domain.type)
    },
    isIntegratedProtector() {
      return isIntegratedProtector(this.domain.type)
    },
    isMiddlePowerCircuit(){
      return isMiddlePowerCircuit(this.domain.type)
    },
    chartSize() {
      return {
        width: this.size.width - 40,
        height: this.size.height - 68
      }
    },
    noData() {
      return isEmpty(this.chartData)
    }
  },
  data() {
    return {
      domains: {},
      dataMode: "",
      dataModes: [],
      labelMap: dataTypeMap,
      chartData: {},
      unit: ""
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.loadDataModes()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    specDefaultLegendsOption() {
      const specDefaultLegendsOption = defaultLegendsOption()
      specDefaultLegendsOption.right = "40%"
      return specDefaultLegendsOption
    },
    showHisChart() {
      console.log("在历史曲线")
    },
    refresh() {
      this.loadChartData()
    },
    changeMode(mode) {
      this.dataMode = mode.value
      this.unit = mode.unit
    },
    loadChartData() {
      const paramType = this.dataMode
      if (paramType == "") {
        return
      }
      let params = {}
      if(this.domain.type == "PDG" || this.domain.type == "DB" || this.isIntegratedProtector
      || this.isDYDLQ || this.isMiddlePowerCircuit || this.isNdb || this.isNdw || this.isNdm || this.isKBRSVG){
        params = {
          breakCode: this.deviceBreakCode || this.domain.breakerCode,
          type: paramType
        }
      }else{
        params = {
          domainCode: this.domain.code,
          type: paramType
        }
      }
      let apiUrl = ""
      if((this.domain.type == "PDG" || this.domain.type == "DB" || this.isDYDLQ || this.isIntegratedProtector
      || this.isMiddlePowerCircuit || this.isNdb || this.isNdw || this.isNdm) && this.activeTab == "power"){
        // 用能信息的（历史趋势数据）
        apiUrl = api.getEnergyHistory
      }else if((this.domain.type == "PDG" || this.domain.type == "DB" || this.isDYDLQ || this.isIntegratedProtector
      || this.isMiddlePowerCircuit || this.isNdb || this.isNdw || this.isNdm || this.isKBRSVG) && this.activeTab == "electrical"){
        //电气参数的（历史趋势数据）
        apiUrl = api.queryHistory
      }
      // 暂时删除掉
      // else{
      //   apiUrl = api.electricalParamsHistory
      // }
      http(apiUrl, params).then(res => {
        this.chartData = paramType !== this.dataMode ? {} : Object.keys(res.xlist).length == 0 ? {} : res
      }).catch(() => this.chartData = {...defaultChartData})
    },
    // 获取标题
    loadDataModes() {
      let data = {}
      if((this.isCabinet || this.isNdq || this.isDb || this.isDYDLQ || this.isNdb || this.isNdw || this.isNdm 
       || this.isMiddlePowerCircuit || this.isIntegratedProtector) && this.activeTab == "power"){
        data = {
          domainCode: this.checkedCardData.domainCode || this.domain.code,
          frontGroupName: "用能信息"
        }
      }else if((this.isCabinet || this.isNdq || this.isDb || this.isDYDLQ || this.isMiddlePowerCircuit
      || this.isNdb || this.isNdw || this.isNdm || this.isIntegratedProtector || this.isKBRSVG) && this.activeTab == "electrical"){
        data = {
          domainCode: this.checkedCardData.domainCode || this.domain.code,
          frontGroupName: "电气参数"
        } 
      }
      http(api.queryColumHistory, data).then(res=>{
        this.dataModes = res
        this.dataMode = res[0].value
        this.unit = res[0].unit
      })
    }
  },
  watch: {
    dataMode() {
      this.loadChartData()
    }
  }
}
</script>

<style lang="less" scoped>
.space-line {
  width: 2px;
  height: 14px;
  background: var(--border);
  margin: 0 15px;
}
.data-mode {
  color: var(--fontColorSecondary);
  border-radius: 3px !important;
  font-weight: 500;
  display: inline-flex;
  cursor: pointer;
  padding: 5px 0px;
  font-size: 16px;

  &.is-active {
    color: var(--fontColorTitle);
    // background: var(--themeColorAlpha10Per);
    // border: 1px solid var(--themeColor);
    border: none;
  }
}

.mode-btn-group {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  margin-right: 20px;
  align-items: center;
}

.no-data {
  color: #a5a7aa;
  font-size: 14px;
  line-height: 279px;
  text-align: center;
}
</style>
