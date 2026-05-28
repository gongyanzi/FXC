<template>
  <div id="eParamChart" ref="chart"></div>
</template>

<script>
import {forEach, get, isEqual} from "lodash"
import {mapGetters} from "vuex"
import {
  defaultLegendsOption,
  // getCircleMarkPointSeries,
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getLineSeries,
  getToolTipMarkPointNew
} from "../../../../components/charts/chart"
import {isMiddlePowerCircuit} from "../../../../utils/breakers"
import {VOLTAGE_TYPES} from "../../../../utils/constants"

export const dataTypeMap = {
  "01": {value: "相电流", legends: ["A相", "B相", "C相"], unit: "A"},
  "02": {value: "相电压", legends: ["A相", "B相", "C相"], unit: "V"},
  "03": {value: "线电压", legends: ["Uab", "Ubc", "Uca"], unit: "V"},
  "04": {value: "有功功率", legends: ["总功率", "A相", "B相", "C相"], unit: "kW"},
  "05": {value: "无功功率", legends: ["总功率", "A相", "B相", "C相"], unit: "kvar"},
  "06": {value: "视在功率", legends: ["总功率", "A相", "B相", "C相"], unit: "kVA"},
  "07": {value: "功率因数", legends: ["总功率", "A相", "B相", "C相"], unit: ""},
  "08": {value: "温度", legends: ["温度"], unit: "℃"}
}

export const getUnit = (dataType, domainType, voltageType) => {
  const type = (dataType || "").substring(0, 2)
  if (type === "02" || type === "03") {
    return (voltageType === VOLTAGE_TYPES.ZY.key || isMiddlePowerCircuit(dataType)) ? "kV" : "V"
  }
  return get(dataTypeMap, `[${type}].unit`, "")
}

export default {
  name: "electricalLineChart",
  props: {
    size: {},
    dataType: String,
    chartData: {},
    showLegends: Boolean,
    hideXLabel: Boolean,
    dataZoom: Boolean,
    getLegendsOption: Function,
    voltageType: String,
    domainType: String,
    units: String
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    colors() {
      const colors = ["rgba(242, 162, 48, 1)", "rgba(0, 216, 195, 1)", "rgba(217, 43, 56, 1)", "rgba(52, 104, 184,1)"]
      const dataType = (this.dataType || "").substring(0, 2)
      if (get(this.dataTypeMap, `[${dataType}].legends.length`) === 4) {
        colors.unshift("rgba(56, 125, 255, 1)")
      }
      return colors
    },
    unit() {
      return this.units || getUnit(this.dataType, this.domainType, this.voltageType)
    }
  },
  data() {
    return {
      dataTypeMap,
      chart: undefined
    }
  },
  mounted() {
    this.updateChart()
  },
  methods: {
    resizeChart() {
      if (this.chart) {
        this.chart.resize(this.size)
      }
    },
    updateChart() {
      if (!this.chart) {
        this.initChart()
      }
      this.resizeChart()
      this.drawChart()
    },
    initChart() {
      this.chart = this.$echarts.init(this.$refs.chart)
    },
    drawChart() {
      // const dataType = (this.dataType || "").substring(0, 2)
      // const dataTypeConfig = this.dataTypeMap[dataType]
      this.chart.clear()
      const Legends = Object.keys(this.chartData.ylist)
      this.chart.setOption(this.getOption(this.chartData, Legends, this.unit))
    },
    getOption(data, legends, yUnit) {
      const xAxis = getCommonAxisX(data.xlist, true, false)
      xAxis.axisLabel.show = !this.hideXLabel
      const yList = Object.values(data.ylist) || []
      const yAxis = getCommonAxisY(yUnit, [0, 0, 0, -25], false)
      const legend = this.showLegends ? (this.getLegendsOption ? this.getLegendsOption() : defaultLegendsOption()) 
        : {show: false}
      legend.textStyle.color = document.documentElement.style.getPropertyValue("--fontColorTitle")
      return {
        backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
        xAxis,
        yAxis,
        grid: {
          top: this.showLegends ? 60 : 45,
          bottom: this.dataZoom ? 70 : (this.hideXLabel ? 10 : 20),
          left: this.dataZoom ? 80 : 65,
          right: this.dataZoom ? 80 : 60
        },
        dataZoom: this.dataZoom ? getDataZoom() : [],
        legend,
        tooltip: getCommonTooltip(yUnit),
        series: this.getSeries(yList, legends)
      }
    },
    getSeries(yList, legends) {
      const arr = []
      forEach(yList, (line, index) => {
        arr.push({
          ...getLineSeries(legends[index], line || [], this.colors[index], "circle", index + 1),
          smooth: true,
          markPoint: getToolTipMarkPointNew(this.colors[index], [88, 36], ["0%", "-70%"]),
          z: index + 1
        })
        // arr.push(getCircleMarkPointSeries(legends[index], line, this.colors[index], index + 1))
      })
      return arr
    }
  },
  watch: {
    getTheme() {
      this.updateChart()
    },
    size() {
      this.resizeChart()
    },
    chartData: {
      handler(newV, oldV) {
        if (!isEqual(newV, oldV)) {
          this.updateChart()
        }
      },
      deep: true
    }
  }
}
</script>

<style lang="less" scoped>
.no-data {
  color: #a5a7aa;
  font-size: 14px;
  line-height: 279px;
  text-align: center;
}

#eParamChart {
  width: 100%;
  height: 100%;
}
</style>
