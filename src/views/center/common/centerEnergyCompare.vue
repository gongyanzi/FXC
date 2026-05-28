<template>
  <card-layout title="能耗同环比">
    <template slot="card-title">
      <el-date-picker v-model="filter.time" :append-to-body="true" :clearable="false" align="right" format="yyyy"
                      placeholder="选择年" popper-class="center-page-picker" prefix-icon="''" size="mini" type="year"
                      value-format="yyyy"
                      ref="datePicker"/>
      <i class="el-icon-caret-bottom" @click="handleCaretClick"/>
    </template>
    <div class="center-energy-compare">
      <div class="compare-content">
        <energyChoose class="energy-types" :energyTypes="energyTypes" :energyType.sync="filter.energyType">
        </energyChoose>
        <energy-compare v-if="chartData.xList && chartData.xList.length" :bar-colors="barColors" 
        :chart-data="chartData" :line-colors="lineColors" :tooltip="tooltip" :x-axis="xAxis" :y-axis="yAxis" 
        @clickChart="handleChartClick" :energy-type="filter.energyType" :custom-option="customOptions"/>
        <div v-else class="nodata">暂无数据</div>
      </div>
      <energy-compare-modal :compare="compareType" :date="selectedDate" :energy-types="energyTypes" :visible="showModal"
                            :energy-type="filter.energyType" @close="showModal = false"/>
    </div>
  </card-layout>
</template>

<script>
import EnergyCompare from "../../../components/charts/energyCompare"
import {getCenterAxisX, getCenterAxisY, getCenterTooltip} from "../js/chart"
import {forEach, get, replace} from "lodash"
import bus from "../../../components/common/bus"
import EnergyCompareModal from "./energyCompareModal"
import {DatePicker} from "element-ui"
// import dropdown from "./dropdown"
import CardLayout from "./cardLayout"
import {mapGetters} from "vuex"
// import http from "http"
// import api from "api"
import {formatDate} from "../../../utils"
import energyChoose from "view/center/common/energyChoose.vue"

export default {
  name: "centerEnergyCompare",
  components: {
    energyChoose,
    EnergyCompare,
    EnergyCompareModal,
    elDatePicker: DatePicker,
    CardLayout
    // dropdown
  },
  props: {
    energyTypes: Array,
    position: Number
  },
  data() {
    return {
      showModal: false,
      barColors: ["rgba(0, 255, 231, 1)", "rgba(0, 255, 231, 0)", "rgba(0, 255, 231, 0.62)",
        "rgba(0, 255, 231, 0)", "rgba(8, 255, 255, 1)"],
      lineColors: [
        ["rgba(207, 231, 47, 0)", "rgba(207, 231, 47, 1)"],
        ["rgba(2, 203, 252, 0)", "rgba(3, 198, 250, 1)"]
      ],
      filter: {
        energyType: "",
        time: new Date().getFullYear() + ""
        // type: "1" // 年
      },
      selectedDate: "",
      compareType: "",
      chartData: {},
      customOptions: {
        grid: {
          bottom: 2,
          top: 60
        }
      },
      yAxisLeft: {},
      yAxisRight: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    xAxis() {
      return getCenterAxisX(this.chartData.xList, false)
    },
    yAxis() {
      const compareAxis = {...getCenterAxisY("%"), position: "right"}
      compareAxis.nameTextStyle.padding = [0, -15, 0, 25]
      return [
        {...getCenterAxisY("kW·h"), position: "left", ...this.yAxisLeft},
        {...compareAxis, ...this.yAxisRight}
      ]
    },
    tooltip() {
      return {
        ...getCenterTooltip(""),
        enterable: true
      }
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  methods: {
    handleCaretClick() {
      this.$refs.datePicker.focus()
    },
    changeDateType(time) {
      this.filter.time = time
      // this.filter.type = dateType
    },
    loadData() {
      // if (this.filter.energyType) {
      //   http(api.groupHomCompare, {...this.filter})
      //     .then((res) => {
      //       this.handleData(res)
      //     }).catch(() => this.chartData = {})
      // } else {
      //   this.chartData = {}
      // }
    },
    handleData(res) {
      const {xlist, ymap} = res || {}
      // const yMap = {ele: ymap.energy, yy: ymap.YOY, mm: ymap.QOQ}
      const yMap = {ele: [], yy: [], mm: []}
      forEach(xlist, date => {
        const item = get(ymap, date) || {}
        yMap.ele.push(item.energy)
        yMap.yy.push(item.sameCombine)
        yMap.mm.push(item.circleCombine)
      })
      this.chartData = {xList: xlist, yMap, unit: res?.unit || ""}
      console.log("🚀 ~ handleData ~ this.chartData:", this.chartData)
      console.log(this.chartData.yMap.ele.filter(item=>typeof item != "undefined"))
      const eleData = this.chartData.yMap.ele.filter(item=>typeof item != "undefined").length > 0 ? this.chartData.yMap.ele.filter(item=>typeof item != "undefined") : [0, 100]
      const yoyData = this.chartData.yMap.yy.filter(item=>typeof item != "undefined").length > 0 ? this.chartData.yMap.yy.filter(item=>typeof item != "undefined") : [0, 100]
      const qoqData = this.chartData.yMap.mm.filter(item=>typeof item != "undefined").length > 0 ? this.chartData.yMap.mm.filter(item=>typeof item != "undefined") : [0, 100]
      let ymin1 = Math.ceil(Math.min(...eleData))  
      let ymax1 = Math.ceil(Math.max(...eleData))
      let ymin2 = Math.ceil(Math.min(...[Math.min(...yoyData), Math.min(...qoqData)]))
      let ymax2 = Math.ceil(Math.max(...[Math.max(...yoyData), Math.max(...qoqData)]))
      if(ymin1 == ymax1){
        ymin1 = 0
      }
      if(ymin2 == ymax2){
        ymin2 = 0
      }
      let interval1 = Math.ceil((ymax1 - ymin1) / 4) 
      let interval2 = Math.ceil((ymax2 - ymin2) / 4) 
      ymax1 = ymin1 + interval1 * 4
      ymax2 = ymin2 + interval2 * 4
      this.$set(this.yAxisLeft, "min", ymin1)
      this.$set(this.yAxisLeft, "max", ymax1)
      this.$set(this.yAxisLeft, "interval", interval1)
      this.$set(this.yAxisRight, "min", ymin2)
      this.$set(this.yAxisRight, "max", ymax2)
      this.$set(this.yAxisRight, "interval", interval2)
    },
    querySelectedDate(type, dataIndex) {
      let date = new Date()
      let year = date.getFullYear() // 年
      let month = date.getMonth() + 1 // 月
      let day = date.getDate() // 日
      console.log(day)
      let quarter = Math.floor(month / 3)
      const quarterList = [[1, 4, 7, 10], [2, 5, 8, 11], [3, 6, 9, 12]]
      if (type == 1 || type == 5) {
        const text = type == 5 ? quarterList[dataIndex][quarter] : 
          replace(get(this.chartData, `xList[${dataIndex}]`), "月", "")
        this.selectedDate = formatDate(new Date(year + "-" + text), "yyyy-MM")
      } else if (type == 2) {
        this.selectedDate = formatDate(new Date(year + "-" + month + "-" + 
        this.chartData.xList[dataIndex]), "yyyy-MM-dd")
      } else if (type == 3) {
        this.selectedDate = formatDate(new Date(year + "-" + month + "-" + 
        this.chartData.xList[dataIndex]), "yyyy-MM-dd")
      }
    },
    handleChartClick(seriesIndex, dataIndex) {
      // this.querySelectedDate(this.filter.type, dataIndex)
      const month = replace(get(this.chartData, `xList[${dataIndex}]`), "月", "")
      this.selectedDate = formatDate(new Date(this.filter.time + "-" + month), "yyyy-MM")
      this.compareType = seriesIndex === 2 ? "ringRatio" : "yoy"
      this.showModal = true
    }
  },
  watch: {
    filter: {
      handler() {
        this.loadData()
      },
      deep: true,
      immediate: true
    },
    energyTypes: {
      immediate: true,
      handler() {
        this.filter.energyType = this.energyTypes?.[0]?.value
      }
    }
  }
}
</script>

<style lang="less" scoped>
.center-energy-compare {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  .compare-content {
    display: flex;
    flex-direction: column;
    position: relative;
    width: 100%;
    height: 100%;
    .energy-types {
      width: fit-content;
      position: absolute;
      right: 0;
      margin: 0 0 10px auto;

    }
  }
}

/deep/ .el-date-editor {
  width: 100px;
  line-height: 14px !important;

  input {
    padding: 0;
    border: none !important;
    line-height: 14px;
    height: 14px;
    cursor: pointer;
    font-size: 12px;
    color: #FFFFFF !important;
    text-shadow: 0 2px 20px #00FFCE;
    text-align: end;
  }
}

.nodata {
  height: 100%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: rgba(255, 255, 255, 0.8);
}

.el-icon-caret-bottom {
  padding-left: 4px;
}
.energy-types{
  z-index: 999;
}
</style>
