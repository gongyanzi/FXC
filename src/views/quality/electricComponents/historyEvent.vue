<template>
  <div class="box">
    <div class="title">
      历史报警统计
      <el-dropdown @command="handleCommand">
        <span class="select el-dropdown-link">
          {{ name }}<i class="el-icon-caret-bottom"></i>
        </span>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item v-for="item in dateTypes" :key="item.value" 
                        :command="item.value">
        {{ item.name }}
      </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <divider></divider>
    <div class="electricCont" v-if="hasData">
      <solid-bar-chart class="bar-chart"  :chart-data="chartData" :colors="colors"
        :barWidth="calcBarWidth" :barHight="calcBarHeight"
        :draw-shadow="false" :grid="grid" :tooltip="tooltip" :x-axis="xAxis" :y-axis="yAxis" show-label
        bar-label-color="#829199"/>
    </div>
    <div v-else class="nodata">暂无数据</div>
  </div>
</template>

<script>
import api from "api"
import {divider, dropdown, dropdownItem, dropdownMenu} from "element-ui"
import http from "http"
import {find, get, isInteger, map} from "lodash"
import {mapGetters} from "vuex"
import SolidBarChart from "components/charts/solidBarChart.vue"
import {getCenterAxisX, getCenterAxisY} from "../../assets/js/chart"
import {getCommonTooltip} from "components/charts/chart"

const ODD_COLORS = [
  "rgba(0, 216, 195, 0.5)",
  "rgba(0, 216, 195, 0.5)",
  "rgba(0, 216, 195, 0.8)",
  "rgba(0, 216, 195, 0.8)",
  "rgba(0, 216, 195, 0.3)"
]
const EVEN_COLORS = [
  "rgba(0, 216, 195, 0.5)",
  "rgba(0, 216, 195, 0.5)",
  "rgba(0, 216, 195, 0.8)",
  "rgba(0, 216, 195, 0.8)",
  "rgba(0, 216, 195, 0.3)"
]

export default {
  props: {},
  data() {
    return {
      dropdown: "近15分钟",
      dateTypes: [
        {value: "1", name: "近15分钟"},
        {value: "2", name: "近30分钟"},
        {value: "3", name: "近3小时"},
        {value: "4", name: "近一日"},
        {value: "5", name: "近一月"}
      ],
      dateType: "1",
      hasData: false,
      chartData: {},
      unit: "个",
      grid: {
        top: 30,
        bottom: 5,
        left: 5,
        right: 10,
        containLabel: true
      },
      yAxis: {}
    }
  },
  components: {
    SolidBarChart,
    divider,
    elDropdown: dropdown,
    elDropdownMenu: dropdownMenu,
    elDropdownItem: dropdownItem
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    name() {
      return find(this.dateTypes, ["value", this.dateType]).name
    },
    colors() {
      return [map(get(this.chartData, "yList[0]"), (value, i) => (i + 1) % 2 === 0 ? EVEN_COLORS : ODD_COLORS)]
    },
    xAxis() {
      const xAxis = getCenterAxisX(this.chartData.xList, false)
      xAxis.axisLabel.width = 55
      xAxis.axisLabel.overflow = "truncate"
      xAxis.axisLabel.ellipsis = "..."
      xAxis.axisLabel.hideOverlap = false
      xAxis.axisLabel.interval = 0
      return xAxis
    },
    // tooltip() {
    //   return getCenterTooltip(this.chartData.unit)
    // },
    tooltip() {
      // eslint-disable-next-line no-unused-vars
      const theme = this.getTheme // watch theme
      return {
        ...getCommonTooltip(""),
        appendToBody: false,
        confine: true,
        enterable: true
      }
    },
    calcBarWidth(){
      return this.chartData.xList.length > 8 ? 12 : 18
    },
    calcBarHeight(){
      return this.chartData.xList.length > 8 ? 6 : 10
    }
  },
  mounted() {
    this.initAxisY()
    this.loadData()
    // bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  methods: {
    // 选择时间段
    handleCommand(command) {
      this.dateType = command
      this.loadData()
      // this.dropdown = command == 1 ? "近15分钟" : command == 2 ? "近30分钟" :
      // command == 3 ? "近3小时" : command == 4 ? "近一日" : "近一月"
    },
    initAxisY() {
      this.yAxis = getCenterAxisY(this.unit)
      this.yAxis.min = 1
      this.yAxis.axisLabel = {
        formatter: (value)=>{
          return isInteger(value) ? value : ""
        }
      }
    },
    loadData() {
      http(api.getHistoryList, {
        type: this.dateType,
        projectId: this.getStationCode
      }).then(res => {
        this.chartData = {
          xList: res?.eventTypeList || [],
          yList: [res?.countList || []],
          legends: ["个数"],
          unit: this.unit
        }
        this.hasData = !!res.countList && res.countList.length
      })
      // }).catch(() => this.hasData = false)
    }
  }
}
</script>
<style lang="less" scoped>
.box {
  width: 100%;
  border-radius: 8px;
  padding: 16px;
  padding-bottom: 6px;
  position: relative;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
}

.title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  font-size: 18px;
  color: var(--fontColorTitle);
  position: relative;

  .select {
    width: 100px;
    height: 14px;
    line-height: 14px;
    text-align: right;
    font-size: 14px;
    font-weight: 100;
    color: var(--fontColorTitle);
    cursor: pointer;
    position: absolute;
    margin: auto;
    top: 0;
    bottom: 0;
    right: 0;
  }
}

/deep/ .el-divider {
  margin: 16px 0;
  background-color: var(--border);
}

.electricCont {
  height: 100%;
  overflow: auto;
  margin-top: 10px;
  padding-bottom: 10px;
  .bar-chart{
    height: 100%;
    width: 100%;
  }
}

.nodata {
  height: 100%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: var(--fontColorDisabled);
}
</style>
