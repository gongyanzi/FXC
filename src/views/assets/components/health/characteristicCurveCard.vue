<template>
  <base-card-layout :has-chart="true" title="断路器特性曲线">
    <template slot="content">
      <div class="filters">
        <el-select v-model="filter.actionType" filterable placeholder="请选择操作类型" size="small">
          <el-option v-for="(type, i) in typeOptions" :key="i" :label="type" :value="type"/>
        </el-select>
        <el-select v-model="filter.datFileName" class="file" clearable filterable placeholder="请选择图形文件夹"
                   size="small">
          <el-option v-for="(type, i) in fileOptions" :key="i" :label="type" :value="type"/>
        </el-select>
        <el-button ref="loadBtn" size="small" @click="loadData">生成</el-button>
      </div>
      <div class="chart-time-des">
        <span>日期：{{ dateTime.date }}</span>
        <span>起始时间：{{ dateTime.timeStart }} - {{ dateTime.timeEnd }}</span>
      </div>
      <div class="chart-wrapper">
        <line-chart v-if="showChart" :axis-offset="70" :chart-date="chartData" :colors="colors" :grid="grid"
                    class="line-chart"/>
        <empty v-else/>
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {endsWith, get, isEmpty, map, split, filter} from "lodash"
import BaseCardLayout from "../monitor/baseCardLayout"
import LineChart from "./lineChart"
import Empty from "../../../common/empty"

export default {
  name: "characteristicCurveCard",
  components: {
    BaseCardLayout,
    LineChart,
    Empty
  },
  props: {
    fileList: Array,
    iedId: String
  },
  data() {
    return {
      typeOptions: ["分闸", "合闸"],
      filter: {
        datFileName: "",
        actionType: "分闸"
      },
      chartData: {},
      res: {},
      colors: ["#38CCBA", "#3786FF", "#4CB4FF", "#FF6E64", "#F5A749", "#A3ECFD"],
      grid: {
        top: "65",
        left: "65",
        right: "120",
        bottom: "20"
      },
      fileOptions: []
    }
  },
  computed: {
    showChart() {
      return !isEmpty(this.chartData)
    },
    dateTime() {
      const [date, timeStart] = get(this.res, "xlist.[0]", "").split(" ")
      const timeEnd = get(this.res, "xlist.[0]", "").split(" ")[1]
      return {date, timeStart, timeEnd}
    }
  },
  methods: {
    loadFileOptions() {
      this.filter.datFileName = ""
      http(api.getSmartRealTimeData, {iedId: this.iedId, actionTypeList: [this.filter.actionType]})
        .then(res => this.fileOptions = res.fileList || [])
    },
    loadData() {
      const {iedId, filter} = this
      this.chartData = {}
      http(api.getSmartCurveData, {...filter, iedId})
        .then(res => this.res = res)
        .catch(() => this.res = {})
        .finally(this.handleChartData)
      this.$refs.loadBtn.$el.blur()
    },
    handleChartData() {
      if (isEmpty(this.res)) {
        this.chartData = {}
        return
      }
      const {
        acurrentList, bcurrentList, ccurrentList, currentList, displacementList, travelList, xlist, acurrentUnit,
        bcurrentUnit, ccurrentUnit, currentUnit, displacementUnit, travelUnit
      } = this.res
      const legends = [
        {name: "电流", unit: currentUnit},
        {name: "行程", unit: travelUnit},
        {name: "角位移", unit: displacementUnit}
      ]
      const yList = [
        {type: this.filter.actionType + "线圈电流", unit: currentUnit, list: currentList},
        {type: "A相触头电流", unit: acurrentUnit, list: acurrentList},
        {type: "B相触头电流", unit: bcurrentUnit, list: bcurrentList},
        {type: "C相触头电流", unit: ccurrentUnit, list: ccurrentList},
        {type: "相行程", unit: travelUnit, list: travelList},
        {type: "角位移", unit: displacementUnit, list: displacementList}
      ]
      const xList = map(xlist, time => split(time, " ")[1])
      this.chartData = {legends, xList, yList}
    }
  },
  watch: {
    "filter.actionType"() {
      this.loadFileOptions()
    },
    fileList() {
      const fileEnds = this.filter.actionType === "分闸" ? "_O.CFG" : "_C.CFG"
      this.fileOptions = filter(this.fileList, file => endsWith(file, fileEnds))
      this.filter.datFileName = this.fileOptions[0]
      if (this.filter.datFileName) {
        this.loadData()
      } else {
        this.res = {}
        this.chartData = {}
      }
    }
  }
}
</script>

<style lang="less" scoped>
.filters {
  display: flex;
  margin-top: 20px;

  .el-select {
    margin-right: 10px;
  }

  .file {
    flex: 1;
  }
}

.chart-wrapper {
  flex: 1;
  overflow: hidden;
}

.chart-time-des {
  font-size: 13px;
  margin: 6px 0;
  color: #3F404A;

  span + span {
    margin-left: 20px;
  }
}

.empty {
  margin-top: 40px;
}
</style>
