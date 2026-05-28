<template>
  <div class="warrpTempAnalysis">
    <div class="left ">
      <div class="search">
        <slot name="left"></slot>
      </div>
      <assetsTree :data="assetStations" :filter-node="filterNode" class="assets-tree" hide-status-mark
                  @changeAsset="changeAsset"/>
    </div>
    <div class="middle scrollWarrp">
      <div class="middleTop" id="ChartWrapper">
        <div class="title">
          <slot name="middletitle">
          </slot>
          <i class="el-icon-download operation-icon" @click="downloadCanvasImg"/>
        </div>
        <div id="tree-chart-wrapper" class="chart-wrapper">
          <template v-if="hasData">
            <slot name="chart"></slot>
          </template>
          <div v-else class="nodata">暂无数据</div>
        </div>
      </div>
      <div class="middleBottom">
        <div class="title">
          <slot name="tableTitle"></slot>
          <el-button class="export-btn" size="small" @click="exportToExcel2()">
            <img :src="$loadImg('/icon/export.svg')"/>
            导出
          </el-button>
        </div>
        <div class="tableDiv">
          <el-table id="out-table" ref="recordTable" :data="tableList" :header-row-style="{ background: '#F5F8FE' }"
                    :key="tableKey" :header-cell-style="{ background: 'none', color: '#252631' }"
                    :show-summary="showTableSummary" :span-method="spanMethod" :summary-method="summaryMethod" border
                    width="100%">
            <slot name="tableItems">
            </slot>
          </el-table>
        </div>
        <el-pagination v-if="!paginationFlag" :current-page="pageNo" :page-size="pageSize" :page-sizes="[10, 20, 50]"
                       :total="total" background layout="total,sizes,prev, pager, next, jumper"
                       @current-change="handleCurrentChange"
                       @size-change="handleSizeChange"/>
      </div>
    </div>
    <el-table id="hidden-table" :key="tableKey" :data="fullList"
              :header-cell-style="{ background: 'none', color: '#252631' }"
              :header-row-style="{ background: '#F5F8FE' }"
              :show-summary="showTableSummary" :span-method="exportTableSpanMethod" :summary-method="summaryMethod"
              border
              width="100%">
      <el-table-column :label="'监测点：' + asset.domainName" class-name="domain-name">
        <slot name="tableItems"></slot>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
import dayjs from "dayjs"
import {Pagination, Table, TableColumn} from "element-ui"
import {slice} from "lodash"
import {screenshotDomToPng} from "utils/exports"
import assetsTree from "./tree/commonEquipmet/assetsTree"
import {exportToExcel} from "../energyMag/js/file-saver"

let weekOfYear = require("dayjs/plugin/weekOfYear")
let quarterOfYear = require("dayjs/plugin/quarterOfYear")
dayjs.extend(weekOfYear)
dayjs.extend(quarterOfYear)
export default {
  name: "treeChartTableTemp",
  props: {
    assetStations: {
      type: Array
    },
    name: {
      type: String
    },
    searchObj: {
      type: Object
    },
    tableKey: {
      type: String,
      default: () => "tableKey"
    },
    filterNode: Function,
    tableSpanMethod: Function,
    fullList: Array,
    hasData: Boolean,
    showTableSummary: Boolean,
    paginationFlag: Boolean, // true：不分页，false: 分页
    tableName: String,
    chartName: String,
    summaryMethod: Function,
    apis: String
  },
  data() {
    return {
      asset: {},
      myChart: null,
      tableHeight: "100%",
      pageNo: 1,
      pageSize: 10
    }
  },
  components: {
    assetsTree,
    elTable: Table,
    elTableColumn: TableColumn,
    elPagination: Pagination

  },
  computed: {
    total() {
      return (this.fullList || []).length
    },
    tableList() {
      if (this.paginationFlag) {
        return this.fullList
      }
      return slice(this.fullList, (this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize)
    }
  },
  mounted() {
  },
  methods: {
    spanMethod(tableObj) {
      if (this.tableSpanMethod) {
        return this.tableSpanMethod(tableObj, this.tableList)
      }
      return [1, 1]
    },
    exportTableSpanMethod(tableObj) {
      if (this.tableSpanMethod) {
        return this.tableSpanMethod(tableObj, this.fullList)
      }
      return [1, 1]
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
    },
    drawLine(option) {
      this.$forceUpdate()
      if (this.$refs.myChart) {
        // 基于准备好的dom，初始化echarts实例
        this.myChart = this.$echarts.init(this.$refs.myChart)
        // 绘制图表
        this.myChart.setOption(option, true)
      }
    },
    changeAsset(asset) {
      this.asset = asset
      this.pageNo = 1
      this.pageSize = 10
      this.$emit("search2", asset)
    },
    dataNOSet() {
      this.$forceUpdate()
    },
    exportToExcel2() {
      let str = this.searchObj.dateMethodDetail + this.asset.domainName + (this.tableName || this.name) + "数据报表"
      exportToExcel(str)
    },
    downloadCanvasImg() {
      const chart = document.querySelector("#ChartWrapper")
      let title = this.searchObj.dateMethodDetail + this.asset.domainName + (this.chartName || this.name) + "图表.png"
      screenshotDomToPng(chart, title, {scale: 1.5})
    }
  },
  watch: {
    fullList() {
      this.pageSize = 10
      this.pageNo = 1
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../assets/less/comLess/energyLess.less";

.assets-tree {
  margin-right: 10px;
}

.middleBottom {
  padding-bottom: 20px;
}
</style>
