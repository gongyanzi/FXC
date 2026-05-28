<template>
  <div class="inverter-real-time-wrapper">
    <div class="left-tabs">
      <div class="left-tabs-item" v-for="item in dataModes" :key="item.key" 
        @click="changeMode(item)"
        :class="{'active': dataMode === item.key}">
        <p class="title">{{item.num}}</p>
        <p class="des">{{item.value}}{{item.unit==""?"":"("+item.unit+")"}}</p>
      </div>
    </div>
    <div class="right-chart">
      <div v-if="!noData" id="htChart">
        <electrical-line-chart :chart-data="chartData" :data-type="dataMode" :domain-type="domain.type"
          :size="chartSize"
          :units="unit" :getLegendsOption="specDefaultLegendsOption"
          :voltage-type="domain.voltageType" show-legends/>
      </div>
      <div class="noData" v-show="noData">暂无数据</div>
      <div :class="{'not-display': hiddenOperation}" class="operations">
        <el-button class="operation-btn">
          <i class="el-icon-download operation-icon" @click="handleDownload"/>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {get, isEmpty} from "lodash"
import bus from "../../../../components/common/bus"
import {mapMutations} from "vuex"
import {defaultLegendsOption} from "../../../../components/charts/chart"
import ElectricalLineChart, {dataTypeMap} from "./electricalLineChart"
import {screenshotDomToPng} from "utils/exports"
export default {
  name: "InverterRealTime",
  props: {
    title: {
      type: String
    },
    size: {
      type: Object
    }  
  },
  inject: ["domain"],
  components: {
    ElectricalLineChart
  },
  data() {
    return {
      hasData: false,
      dataMode: "",
      dataModes: [],
      labelMap: dataTypeMap,
      unit: "",
      chartData: {},
      hiddenOperation: false
    }
  },
  computed: {
    noData() {
      return isEmpty(this.chartData.xlist)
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
    chartSize() {
      return {
        width: this.size.width - 300,
        height: this.size.height
      }
    }
  },
  mounted () {
    bus.$on("refreshRealTime", this.refresh)
    bus.$on("refreshBpqRealTime", this.refresh)
    this.loadDataModes()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleDownload() {
      this.hiddenOperation = true
      setTimeout(()=>{
        this.$nextTick(this.downloadCanvasImg)
      }, 500)
    },
    downloadCanvasImg() {
      const chart = document.querySelector("#htChart")
      let title = this.domain.name + "历史趋势.png"
      screenshotDomToPng(chart, title, {scale: 1.5})
      this.hiddenOperation = false
    },
    specDefaultLegendsOption() {
      const specDefaultLegendsOption = defaultLegendsOption()
      specDefaultLegendsOption.right = "40%"
      return specDefaultLegendsOption
    },
    changeMode(mode) {
      this.dataMode = mode.key
      this.unit = mode.unit
    },
    refresh() {
      this.dataMode = ""
      this.loadDataModes()
    },
    loadDataModes() {
      this.cancelRequest(api.queryRealTimeInfo.url)
      http(api.queryRealTimeInfo, {
        domainCode: this.domain.code,
        frontGroupName: "电气参数"
      }).then(res => {
        this.dataModes = res === {} ? [] : res
        this.dataMode = get(res, "[0].key", "")
        this.unit = get(res, "[0].unit", "")
      }).catch(() => {
        this.dataModes = []
        this.dataMode = ""
      })
    },
    loadChartData() {
      this.cancelRequest(api.queryRealTimeHistory.url)
      // this.chartData = {
      //   xlist: [1, 1, 2, 3, 4, 5, 6, 7, 8, 98],
      //   ylist: {
      //     "a相": [1, 1, 2, 3, 4, 5, 6, 17, 8, 98]
      //     // "b相": [1, 12, 2, 3, 4, 35, 6, 7, 18, 98],
      //     // "c相": [1, 1, 2, 33, 4, 5, 16, 7, 8, 98]
      //   }
      // }
      const paramType = this.dataMode
      if (paramType == "") {
        return
      }
      http(api.queryRealTimeHistory, {
        domainCode: this.domain.code,
        pointCode: this.dataMode
      }).then(res => {
        this.chartData = paramType !== this.dataMode ? {} : Object.keys(res.xlist).length == 0 ? {leftHeader: res.leftHeader} : res
      }).catch(() => {
        this.chartData = {}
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
.inverter-real-time-wrapper{
  width: 100%;
  height: 100%;
  display: flex;
  background: var(--background1stLvContainer);

  .left-tabs{
    // flex-shrink: 0;
    display: flex;
    flex-wrap: wrap;
    flex: .2;
    justify-content: flex-start;

    &-item{
      width: 49%;
      height: 70px;
      margin-right: 2%;
      margin-bottom: 2%;
      color: var(--fontColorTitle);
      background: linear-gradient(to bottom, var(--border) 0%, var(--background1stLvContainer) 100%);
      border: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;
      padding-left: 17px;
      cursor: pointer;
      border-radius: 4px;

      &.active, &:hover{
        background: linear-gradient(to bottom, var(--themeColorAlpha50Per) 0%, var(--background1stLvContainer) 100%);
        border: 1px solid var(--themeColor);
      }

      &:nth-child(2n){
        margin-right: 0;
      }

      .title{
        font-size: 16px;
        font-weight: 600;
        line-height: 16px;
        margin-bottom: 10px;
      }

      .des{
        font-size: 14px;
        font-weight: 400;
        color: var(--fontColorRegular);
        line-height: 14px;
      }

    }

  }

  .right-chart{
    flex: .8;
    display: flex;
    position: relative;
    #htChart {
      flex: 1;
      height: 100%;
    }

    .noData {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  
}
.operations {
  display: flex;
  align-items: center;
  color: var(--fontColorRegular);
  opacity: 1;
  transition: opacity 0.5s;
  position: absolute;
  top: 0px;
  right: 0px;

  &.not-display {
    opacity: 0;
    transition: opacity 0.5s;
  }
}
.operation-btn {
  color: var(--fontColorRegular) !important;
  padding: 13px 16px !important;
  border-radius: 2px;
  font-size: 14px;
  border: 1px solid var(--border) !important;
  border: none !important;;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  height: 40px;
  width: 40px;

  /deep/ .el-icon-caret-bottom {
    margin-left: 7px;
  }
}
.operation-icon {
  font-size: 22px;
  cursor: pointer;
  color: var(--fontColorRegular);
  width: 24px;

  & + .operation-icon {
    margin-left: 8px;
  }
}
</style>
