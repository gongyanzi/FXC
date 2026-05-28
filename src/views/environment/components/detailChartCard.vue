<template>
  <div class="detail-wrapper">
    <div class="header">
      <span class="title">{{ activeCard.sensorTypeName }}</span>

      <div class="selector-wrapper">
        <el-date-picker v-model="dateRange" end-placeholder="结束日期" format="yyyy-MM-dd"
                        range-separator="至"
                        :clearable="false"
                        :picker-options="pickeroptions"
                        size="small" start-placeholder="开始日期" type="daterange" value-format="yyyy-MM-dd"
                        @blur="setpickerMinDate">
        </el-date-picker>
      </div>

    </div>
    <div v-show="noData" class="no-data-wrapper">
      <img :src="$loadImg('/new/env-no-data.png')"/>
      <span>暂无数据</span>
    </div>
    <div v-show="!noData" class="main">
      <div class="table-wrapper scrollWarrp">
        <template v-for="(item,index) in sensors">
          <div class="divide-line" :key="item.breakerCode" v-if="index>0"></div>
          <div class="left-item" :key="item.breakerCode+index"
               :class="[activeNum==index?'active':'',item.waringStatus==1&&'warn']" @click="handleRowClick(item,index)">
            <svg-icon :icon-class="getSensorImg"
                      :class-name="item.waringStatus==0?'icon-img':'icon-img warn'"></svg-icon>
            <div class="left-wrapper">
              <p class="title">
                {{ item.domainName }}
                <svg-icon v-if="item.waringStatus==1" icon-class="env-warn" class-name="title-icon warn"/>
              </p>
              <p class="des">SN序列号：{{ item.propertyNumber }}</p>
            </div>
          </div>
        </template>
      </div>
      <div style="width: 70%;text-align: center;line-height: 300px;">
        <span v-show="this.chartData.ycoordinate&&this.chartData.ycoordinate.length==0">暂无数据</span>
        <div v-show="!(this.chartData.ycoordinate&&this.chartData.ycoordinate.length==0)" id="envChart" ref="myChart"
             class="chart"></div>
      </div>

    </div>
  </div>
</template>

<script>
import api from "api"
import {DatePicker} from "element-ui"
import http from "http"
import {find, flatten, get, includes, isNull, isNumber, map, max, min, uniq, uniqBy} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {
  getCommonAxisX,
  getCommonAxisY,
  getCommonTooltip,
  getDataZoom,
  getLineSeries,
  getToolTipMarkPointNew
} from "../../../components/charts/chart"
import {formatDate} from "../../../utils"
import {SENSOR_TYPES} from "../../../utils/constants"

export default {
  name: "detailCard",
  components: {
    elDatePicker: DatePicker
  },
  props: {
    activeCard: {
      type: Object
    },
    size: {
      type: Object
    },
    domain: {
      type: Object
    },
    asset: {
      type: Object
    }
  },
  data() {
    return {
      activeNum: 0,
      date: "",
      pickerMinDate: null,
      pickeroptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today = new Date(new Date().toLocaleDateString())
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime()// 直接return需要禁止的选择的日期
        }
      },
      dateRange: ["", ""],
      chart: undefined,
      sensors: [],
      sensorOptions: [],
      selectedSensors: [],
      chartData: {},
      limitLineColor: "#FF4343",
      colors: [
        ["rgba(56, 125, 255,0)", "rgba(56, 125, 255, 1)"],
        ["rgba(94, 214, 200,0)", "rgba(94, 214, 200, 1)"],
        ["rgba(245, 166, 35,0)", "rgba(245, 166, 35, 1)"],
        ["rgba(255, 102, 18,0)", "rgba(255, 102, 18, 1)"],
        ["rgba(103, 219, 255,0)", "rgba(103, 219, 255, 1)"],
        ["rgba(184, 35, 245,0)", "rgba(184, 35, 245, 1)"]
      ],
      selectedRow: {},
      unfilteredSensors: [],
      warningLinesData: [],
      legendName: []
    }
  },
  mounted() {
    this.chart = this.$echarts.init(document.getElementById("envChart"))
    this.initDate()
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    getSensorImg() {
      return this.activeCard?.icon?.replace("Card", "")
    },
    noData() {
      return !this.sensors.length
    },
    isFirstSensorSelected() {
      return get(this.sensors, "[0].breakerCode") === this.selectedRow.breakerCode
    },
    reportCode() {
      return includes(this.activeCard.refKey, "温度") ? 29 : (includes(this.activeCard.refKey, "湿度") ? 28 : null)
    },
    tableHeaders() {
      const headers = [
        {key: "breakerCode", label: "传感器编号"},
        {key: "breakerName", label: "传感器名称"}
      ]
      if (!this.isShowChart) {
        headers.push({key: "reportValue", label: "状态"})
        headers.push({key: "dateTime", label: "时间"})
      }
      return headers
    },
    isShowChart() {
      return this.activeCard.sensorType !== SENSOR_TYPES.ACCESS.key &&
          this.activeCard.sensorType !== SENSOR_TYPES.WATER.key
    }
  },
  beforeDestroy() {
    this.cancelRequest(api.getEnvMonitorQuerySensorEnvCurve.url)
    this.cancelRequest(api.getEnvMonitorQueryBreakerSensor.url)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    setpickerMinDate() {
      this.pickerMinDate = null
    },
    refresh() {
      if (!this.selectedRow.breakerCode) {
        this.loadDetail()
      } else {
        this.loadChartData()
      }
    },
    initDate() {
      const today = new Date()
      this.dateRange = [formatDate(today, "yyyy-MM-dd"), formatDate(today, "yyyy-MM-dd")]
    },
    loadDetail() {
      this.cancelRequest(api.getEnvMonitorQueryBreakerSensor.url)
      http(api.getEnvMonitorQueryBreakerSensor, {
        domainCode: this.asset.domainCode,
        sensorType: this.activeCard.sensorType
      }).then(res => {
        this.sensors = res
        this.unfilteredSensors = res
        this.sensorOptions = uniqBy(res, "breakerCode")
        if (this.sensors.length > 0) {
          this.selectedRow = this.sensors[0] || {}
          this.loadChartData()
        }
      }).catch(() => this.sensors = [])
    },
    handleRowClick(row, index) {
      this.activeNum = index
      this.selectedRow = row
      this.loadChartData()
    },
    loadChartData() {
      this.cancelRequest(api.getEnvMonitorQuerySensorEnvCurve.url)
      const isSameDay = this.dateRange[0] == this.dateRange[1]
      http(api.getEnvMonitorQuerySensorEnvCurve, {
        largeType: this.selectedRow.breakerLargeType,
        sensorType: this.selectedRow.sensorType,
        breakerCode: this.selectedRow.breakerCode,
        startTime: this.dateRange[0] + " 00:00:00",
        endTime: this.dateRange[1] + " 23:59:59",
        number: isSameDay ? 15 : 1,
        timeUnit: isSameDay ? "MINUTES" : "DAYS"
      }).then(res => {
        this.chartData = res
        this.unit = res.unit || ""
      }).catch(() => this.chartData = {})
        .finally(() => this.drawChart())
    },
    drawChart() {
      const warningLines = this.formatWarningLines()
      const yAxis = getCommonAxisY(this.unit, [0, 0, 0, -25], true)
      let arr = []
      this.chartData.ycoordinate.forEach((item) => {
        item.coordinate.forEach(element => {
          arr.push(element)
        })
      })
      let yMax = max(arr)
      let yMin = min(arr)
      yAxis.max = this.chartData.thresholdMax > yMax ? this.chartData.thresholdMax : yMax
      yAxis.min = this.chartData.thresholdMin < yMin ? this.chartData.thresholdMin : yMin
      // yAxis.max = this.chartData.thresholdMax
      // yAxis.min = this.chartData.thresholdMin
      const option = {
        xAxis: getCommonAxisX(this.chartData.xcoordinate || []),
        // yAxis: getCommonAxisY(this.unit, [0, 0, 0, -25], true),
        yAxis,
        grid: {
          top: 50,
          bottom: "55",
          left: "50",
          right: 30
        },
        legend: {
          icon: "roundRect",
          left: "center",
          top: 2,
          textStyle: {
            color: document.documentElement.style.getPropertyValue("--fontColorRegular")
          },
          itemStyle: {
            borderWidth: 0
          },
          itemHeight: 2,
          itemWidth: 14,
          data: this.legendName
        },
        tooltip: getCommonTooltip(this.unit),
        series: this.getSeries(warningLines),
        dataZoom: getDataZoom()
      }
      const hasTresholdMin = !isNull(this.chartData.thresholdMin)
      const hasTresholdMax = !isNull(this.chartData.thresholdMax)
      const isSame = hasTresholdMax && hasTresholdMin && this.chartData.thresholdMin == this.chartData.thresholdMax
      if(isSame){
        option.series.push(this.getWarnLine("告警上限", this.chartData.thresholdMax))
      }else{
        hasTresholdMax && option.series.push(this.getWarnLine("告警上限", this.chartData.thresholdMax))
        hasTresholdMin && option.series.push(this.getWarnLine("告警下限", this.chartData.thresholdMin))
      }
      option.tooltip.appendToBody = false
      console.log(option)
      this.$nextTick(() => {
        this.chart.clear()
        this.chart = this.$echarts.init(document.getElementById("envChart"), null, {devicePixelRatio: 2.5})
        this.chart.setOption(option, true)
      })
    },
    getWarnLine(name, value){
      return {
        // data: [0, 50],
        itemStyle: {
          color: "rgba(0,0,0,0)"
        },
        markLine: {
          symbol: "none",
          label: {
            color: "red",
            position: "insideEndTop",
            formatter: "{b}:{c}"
          },
          lineStyle: {
            color: "red",
            type: "dotted"
          },
          data: [{name: name, yAxis: value}]
        },
        type: "line"
      }
    },
    formatWarningLines() {
      const arr = []
      isNumber(this.chartData.thresholdMin) && arr.push([this.chartData.thresholdMin])
      isNumber(this.chartData.thresholdMax) && arr.push([this.chartData.thresholdMax])
      this.warningLinesData = arr
      return arr
    },
    getSeries(warningLines) {
      if (!this.chartData.ycoordinate) {
        return []
      }
      const overThree = this.chartData.ycoordinate.length > 3 ? true : false
      return flatten(map(this.chartData.ycoordinate, (item, index) => {
        const data = this.chartData.ycoordinate[index].coordinate
        this.legendName.push(item.curveName)
        return this.getSeriesDataLine(item.curveName, data, this.colors[index], warningLines[index], index, overThree)
      }))
    },
    getWarningLines(name, lines, color) {
      const xListLength = get(this.chartData, "xcoordinate.length")
      const lineLength = this.warningLinesData.length == 2
      const minText = "告警下限：" + this.chartData.thresholdMin
      const maxText = "告警上限：" + this.chartData.thresholdMax
      return map(uniq(lines), data => {
        return isNumber(data) ? {
          ...getLineSeries(name, new Array(xListLength).fill(data), "transparent", "none"),
          tooltip: {show: false},
          showSymbol: false,
          markLine: {
            label: {
              color,
              position: "insideEndTop",
              formatter: (lineLength && data === this.chartData.thresholdMin) || data === this.chartData.thresholdMin ?
                minText : maxText
            },
            symbol: "none",
            lineStyle: {color, type: "dotted"},
            data: [{name: "预警线", yAxis: data}]
          }
        } : {}
      })
    },
    getSeriesDataLine(name, data, color, index, showMarkPoint) {
      const seriesDataLine = {
        ...getLineSeries(name, data, color[1], "emptyCircle"),
        smooth: true,
        z: index,
        markPoint: !showMarkPoint ? getToolTipMarkPointNew(color[1]) : null
      }
      // const warningLines = this.getWarningLines(name, warningList, this.limitLineColor)
      return [
        seriesDataLine
        // ...warningLines
      ]
    },
    resizeChart() {
      this.chart.resize({
        width: (this.size.width - 4 - 40 - 10) * 0.7, // - border - padding - margin
        height: this.size.height - 4 - 30 - 50 // - border - padding - header
      })
    }
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    size() {
      if (this.chart) {
        this.resizeChart()
      }
    },
    "asset.domainCode"() {
      this.refresh()
    },
    activeCard() {
      this.selectedRow = {}
      this.activeNum = 0
      this.refresh()
    },
    dateRange() {
      this.refresh()
    },
    selectedSensors() {
      if (!this.isShowChart) {
        if (this.selectedSensors.length) {
          this.sensors = this.unfilteredSensors.filter(sensor =>
            find(this.selectedSensors, ["breakerCode", sensor.breakerCode]))
        } else {
          this.sensors = [...this.unfilteredSensors]
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.detail-wrapper {
  padding: 20px 20px 10px;
  display: flex;
  flex-direction: column;

  .header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;

    .title {
      font-size: 18px;
      font-weight: bold;
    }
  }

  .main {
    display: flex;
    flex: 1;
    overflow: hidden;

    .table-wrapper {
      flex: 3;
      display: flex;
      max-height: 100%;
      flex-direction: column;
      overflow-y: scroll;
      margin-bottom: 10px;

      .left-title {
        font-size: 18px;
        color: var(--fontColorTitle);
        margin-bottom: 10px;
      }

      .divide-line {
        margin: 10px 0;
        height: 1px;
        background: var(--border);
      }

      .left-item {
        cursor: pointer;
        display: flex;
        align-items: center;
        padding: 16px;
        padding-top: 10px;
        border-radius: 4px;
        box-sizing: border-box;
        border: 1px solid var(--border);
        background-image: linear-gradient(to bottom, var(--themeColorAlpha10Per), transparent, transparent);

        &:hover {
          border: 1px solid var(--themeColor);
        }

        &.active {
          border: 1px solid var(--themeColor);
        }

        &.active {
          border: 1px solid var(--themeColor);
        }

        &.warn {
          background-image: linear-gradient(to bottom, var(--warnAlpha20Per), transparent, transparent);

          &:hover, &.active {
            border-color: var(--warn);
          }
        }

        & + .left-item {
          // border-top: 1px solid var(--border);
          padding-top: 10px;
        }

        .icon-img {
          width: 40px;
          height: 40px;
          object-fit: contain;
          margin-right: 16px;
          color: var(--themeColor);

          &.warn {
            color: var(--warn);
            // background-image: linear-gradient(to bottom, var(--decideButtonAlpha10Per), transparent, transparent);
          }
        }

        .left-wrapper {
          flex: 1;
          overflow: hidden;
          font-size: 14px;
          color: var(--fontColorSecondary);

          .title {
            font-size: 16px;
            font-weight: bold;
            color: var(--fontColorTitle);
            margin-bottom: 8px;
            width: 230px;
            text-overflow: ellipsis;
            display: flex;
            align-items: center;

            &-icon {
              width: 16px;
              height: 16px;
              object-fit: contain;
              margin-left: 8px;
              color: var(--themeColor);

              &.warn {
                color: var(--warn);
              }
            }
          }
        }
      }
    }

    .chart {
      flex: 7;
      margin-left: 20px;
    }
  }
}

/deep/ .el-table {
  margin-bottom: -10px;

  .el-table__body {
    border-collapse: separate;
    border-spacing: 0 10px;
  }

  thead tr {
    background: var(--background1stLvContainer) !important;
  }

  th {
    border: none !important;
  }

  .el-table__body-wrapper {
    border-bottom: none;
  }

  .el-table__row.table-row {
    cursor: pointer;

    td {
      border-bottom: 1px solid var(--border) !important;
      border-top: 1px solid var(--border) !important;
      padding: 16px 0 !important;

      &:last-of-type {
        border-right: 1px solid var(--border) !important;
        border-radius: 0 4px 4px 0;
      }

      &:first-of-type {
        border-left: 1px solid var(--border) !important;
        border-radius: 4px 0 0 4px;
      }
    }
  }
}

.no-data-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  img {
    height: 120px;
    object-fit: contain;
  }

  span {
    color: #a9aaaf;
    font-size: 16px;
    line-height: 22px;
  }
}

.selector-wrapper {
  display: flex;
  align-items: center;

  & > div + div {
    margin-left: 20px;
  }
}

</style>
