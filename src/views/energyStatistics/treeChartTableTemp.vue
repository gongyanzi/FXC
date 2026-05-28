<template>
  <div class="warrpTempAnalysis">
    <div class="left ">
      <div class="search">
        <slot name="left"></slot>
      </div>
      <assetsTree :data="assetStations" :filter-node="filterNode" class="assets-tree" hide-status-mark
                  @changeAsset="changeAsset"/>
    </div>
    <div class="middle">
      <div class="middleTop">
        <div class="title">
          <slot name="middletitle">
          </slot>
          <i class="el-icon-download operation-icon" @click="downloadCanvasImg"/>
        </div>
        <div id="tree-chart-wrapper" :style="{ width: '100%', height: '100%' }" class="chart-wrapper">
          <template v-if="hasData">
            <slot name="chart"></slot>
          </template>
          <div v-else class="nodata">暂无数据</div>
        </div>
      </div>
      <div class="middleBottom">
        <div class="title">
          <div class="tableTitle">
            <slot name="tableTitle"></slot>
          </div>
          <el-button class="export-btn" size="small" @click="exportToExcel2()">
            <img :src="$loadImg('/icon/export.svg')"/>导出
          </el-button>
        </div>
        <div class="tableDiv">
          <el-table id="out-table" ref="recordTable" :data="tableList" :header-row-style="{ background: '#F5F8FE' }"
                    :key="tableKey" :header-cell-style="{ background: 'none', color: '#252631' }"
                    :show-summary="showTableSummary" :summary-method="summaryMethod"
                    border class="scrollWarrp fixed-height" style="width: 100%" :height="300">
            <slot name="tableItems">
            </slot>
          </el-table>
        </div>
      </div>
    </div>
    <div class="right">
      <div class="rightTop">
        <totalPowerCart :rightObj="rightObj" :searchObj="searchObj"></totalPowerCart>
      </div>
      <div class="rightBottom">
        <slot name="rightBottom"></slot>
      </div>
    </div>
    <el-table id="hidden-table" :key="tableKey" :data="tableList"
              :header-cell-style="{ background: 'none', color: '#252631' }"
              :header-row-style="{ background: '#F5F8FE' }" :show-summary="showTableSummary"
              :summary-method="summaryMethod" border width="100%">
      <el-table-column :label="'监测点：' + asset.domainName" class-name="domain-name">
        <slot name="tableItems"></slot>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
import dayjs from "dayjs"
import {Table, TableColumn} from "element-ui"
import {screenshotDomToPng} from "utils/exports"
import assetsTree from "../common/tree/commonEquipmet/assetsTree"
import {exportToExcel} from "../energyMag/js/file-saver"
import totalPowerCart from "./chart/totalPowerCart.vue"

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
    rightObj: Object,
    summaryMethod: Function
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
    totalPowerCart
  },
  computed: {
    total() {
      return (this.fullList || []).length
    },
    tableList() {
      return this.fullList
    }
  },
  mounted() {
  },
  methods: {
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
    },
    drawLine(option) {
      this.$forceUpdate()
      // 基于准备好的dom，初始化echarts实例
      this.myChart = this.$echarts.init(this.$refs.myChart)
      // 绘制图表
      this.myChart.setOption(option, true)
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
      let str = this.searchObj.dateMethodDetail + this.asset.domainName + this.name + "数据报表"
      exportToExcel(str)
    },
    downloadCanvasImg() {
      const chart = document.querySelector("#tree-chart-wrapper")
      let title = this.searchObj.dateMethodDetail + this.asset.domainName + this.name + "图表.png"
      screenshotDomToPng(chart, title, {scale: 1.5})
    },
    doLayout() {
      let that = this
      this.$nextTick(() => {
        that.$refs.recordTable.doLayout()
      })
    }
  },
  watch: {
    tableList() {
      this.doLayout()
      this.$nextTick(() => {
        const tds = document.querySelectorAll(
          "#out-table .el-table__footer tr>td>.cell"
        )
        tds[0].style.fontWeight = "bold"
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../assets/less/comLess/energyLess.less";

.middle {
  overflow: hidden;
  height: 100%;
  width: calc((100% - 330px) * 0.7) !important;
}

.right {
  margin-left: 8px;
  width: calc((100% - 330px) * 0.3) !important;
  display: flex;
  flex-direction: column;

  .rightTop {
    height: 150px;
    background: var(--background1stLvContainer);
    margin-bottom: 8px;
  }

  .rightBottom {
    height: calc(100% - 150px);
    background: var(--background1stLvContainer);
  }
}

.middleTop {
  height: calc(50%) !important;
  padding-bottom: 20px;
}

.middleBottom {
  flex: 1;
  overflow: hidden;

  .title {
    padding: 15px 25px;
    font-size: 1.4rem;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .tableTitle {
      width: calc(100% - 80px);
    }
  }
}

.tables {
  height: calc(100%);
}

.tableDiv {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.fixed-height {
  margin-bottom: 10px;

  /deep/ .el-table__footer-wrapper {
    height: auto !important;
    flex-shrink: 0;
    margin-top: 0;

    td {
      border-bottom: none !important;
    }
  }

  /deep/ .el-table__fixed-footer-wrapper {
    border-top: 1px solid var(--border);
  }
}

.left {
  display: flex;

  > div {
    //flex: 1;
    flex-direction: column;
  }
}

.mode-btn-group {
  padding-right: 10px;
}

/deep/ .el-table__footer tbody td:first-child .cell {
  font-weight: bold;
}
</style>
