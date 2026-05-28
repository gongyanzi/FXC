<template>
  <base-card-layout :title="topTitle" :showTitle="false" has-chart has-more>
    <template slot="header">
      <div class="mode-btn-group">
        <template v-for="(mode,index) in dataModes">
          <span v-if="index > 0" :key="mode.value+index" class="space-line"></span>
          <span :key="mode.value" :class="{'is-active': dataMode === mode.value}"
                class="data-mode" plain size="mini" type="text" @click="changeMode(mode)">
            {{ mode.value }}
          </span>
        </template>
      </div>
    </template>
    <template slot="content">
      <div class="transForm-content">
        <div class="left-tab">
          <div class="suspend-right">
            <div class="suspend2" v-if="isShowFirst" :class="{actives: activeTab == 0}" @click="toggle(0)">
              <span>一次电压</span>{{ firstText || "-" }}
            </div>
            <div class="suspend2" v-if="isShowSecond" :class="{actives: activeTab == 1}" @click="toggle(1)">
              <span>二次电压</span>{{ secondText || "-" }}
            </div>
          </div>
        </div>
        <div v-if="noData" class="no-data">暂无数据</div>
        <electrical-line-chart v-else :chart-data="chartData" :data-type="dataMode" :domain-type="domain.type"
                               :size="chartSize"
                               :units="unit" :getLegendsOption="specDefaultLegendsOption"
                               :voltage-type="domain.voltageType" show-legends/>
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {filter, get, isEmpty, has} from "lodash"
import {mapGetters} from "vuex"
import {defaultLegendsOption} from "../../../../components/charts/chart"
import bus from "../../../../components/common/bus"
import {isCabinet} from "../../../../utils/breakers"
import BaseCardLayout from "./baseCardLayout"
import ElectricalLineChart, {dataTypeMap} from "./electricalLineChart"

// const defaultChartData = {
//   timeLine: [],
//   unit: "",
//   legends: [],
//   status: {},
//   yList: [],
//   threshold: []
// }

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
    title: {
      type: String
    },
    size: {
      type: Object
    },
    fromType: {
      type: Number
    },
    transformerData: {
      type: Object
    }
    // historyActiveTab:{
    //   type:Number
    // }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isShowFirst() {
      return has(this.byqHeader, "first")
    },
    isShowSecond() {
      return has(this.byqHeader, "second")
    },
    firstText() {
      const list = filter(this.chartData.leftHeader, ["name", "一次电压"])[0]
      return get(list, "value", "") + " " + get(list, "unit", "")
    },
    secondText() {
      const list = filter(this.chartData.leftHeader, ["name", "二次电压"])[0]
      return get(list, "value", "") + " " + get(list, "unit", "")
    },
    colors() {
      const colors = [
        ["rgba(245, 170, 77, 0)", "rgba(245, 170, 77, 1)", "rgba(245, 170, 77, 0)"],
        ["rgba(56, 204, 186, 0)", "rgba(56, 204, 186, 1)", "rgba(56, 204, 186, 0)"],
        ["rgba(255, 114, 85, 0)", "rgba(255, 114, 85, 1)", "rgba(255, 114, 85, 0)"]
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
    chartSize() {
      return {
        width: this.size.width - 80,
        height: this.size.height - 68
      }
    },
    noData() {
      return isEmpty(this.chartData.xlist)
    },
    topTitle(){
      return  (this.activeTab == 0 ? "一次侧" : "二次侧") + this.title
    }
  },
  data() {
    return {
      dataMode: "",
      dataModes: [],
      labelMap: dataTypeMap,
      chartData: {},
      unit: "",
      byqHeader: {},
      activeTab: 0
    }
  },
  mounted() {
    console.log(this.fromType, this.historyActiveTab.index)
    bus.$on("refreshRealTime", this.refresh)
    this.loadDataModes()
    console.log(this.transformerData)
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    toggle(index) {
      this.activeTab = index
      this.loadChartData()
    },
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
      // this.chartData = {
      //   xlist: [1, 1, 2, 3, 4, 5, 6, 7, 8, 98],
      //   ylist: {
      //     "a相": [1, 1, 2, 3, 4, 5, 6, 17, 8, 98],
      //     "b相": [1, 12, 2, 3, 4, 35, 6, 7, 18, 98],
      //     "c相": [1, 1, 2, 33, 4, 5, 16, 7, 8, 98]
      //   }
      // }
      const paramType = this.dataMode
      if (paramType == "") {
        return
      }
      if(this.isShowFirst == false){
        this.activeTab = 1 
      }
      http(api.electricalBYQHistory, {
        domainCode: this.domain.code,
        type: paramType,
        voltage: this.activeTab == 0 ? "first" : "second"
      }).then(res => {
        this.chartData = paramType !== this.dataMode ? {} : Object.keys(res.xlist).length == 0 ? {leftHeader: res.leftHeader} : res
      }).catch(() => {
        this.chartData = {}
      })
    },
    loadDataModes() {
      http(api.BYQCurrentAndVoltage, {domainCode: this.domain.code}).then(
        (res) => {
          this.byqHeader = res.header
        }   
      ).finally(()=>{
        http(api.BYQColumHistory, {
          domainCode: this.domain.code
        }).then(res => {
          this.dataModes = res === {} ? [] : res
          this.dataMode = get(res, "[0].value", "")
          this.unit = get(res, "[0].unit", "")
        }).catch(() => {
          this.dataModes = []
          this.dataMode = ""
        })
      })   
    }
  },
  watch: {
    dataMode() {
      this.loadChartData()
    },
    "domain.code"() {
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
  flex: 1;
}

.transForm-content {
  width: 100%;
  height: 100%;
  display: flex;
  // overflow: hidden;
}

.left-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
  flex-shrink: 0;
  width: 40px;
  margin: 5px 10px 0 0;
  height: 100%;
}

.suspend-right {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  box-sizing: border-box;
  width: 40px;

  .suspend2:first-child {
    margin-bottom: 10px;
  }
}

.suspend2 {
  width: 27px;
  padding: 20px 22px 20px 12px;
  line-height: 16px;
  font-size: 12px;
  color: var(--fontColorRegular);
  background: var(--backgroundWhole);
  cursor: pointer;
  font-weight: bold;
  border-radius: 4px;
  box-sizing: border-box;

  span {
    word-break: break-all;
    word-wrap: break-word;
  }
}

.actives {
  border: 1px solid var(--themeColorAlpha10Per);
  background: var(--themeColorAlpha10Per);
  color: var(--themeColor);
}
</style>
