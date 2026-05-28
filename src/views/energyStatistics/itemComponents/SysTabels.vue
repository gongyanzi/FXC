<template>
  <div class="sysTable">
    <div class="top">
      <div class="top_title">
        <div class="tTit">数据报表<span>单位：{{ filterData.unit }}</span></div>
        <div class="oper">
          <iwReportExportButton :size="[30, 30]" :api="'EnergySubUseReportExport'"
            :filterData="reportData" :filename="filename"/>
          <!-- <el-button class="more-filter" size="medium" @click="printJson">
            <svg-icon icon-class="print" class-name="operIcon" />
          </el-button> -->
        </div>
      </div>
      <div class="tables" id="pagetable">
        <el-table v-loading="loading" :data="tableList.slice((paginationData.pageNum-1)*(paginationData.pageSize),
        (paginationData.pageNum)*(paginationData.pageSize))"
        :class="tableList.length ? '' : 'nodates'" class="fixed-height" 
        style="width: 100%" height="250px" show-summary :summary-method="getSummaries" ref="table">
          <el-table-column :formatter="formatTableItem" prop="energySubName" label="分项" fixed="left"></el-table-column>
          <el-table-column :formatter="formatTableItem" prop="breakerName" label="设备名称" min-width="150px"
           show-overflow-tooltip fixed="left"></el-table-column>
          <el-table-column :formatter="formatTableItem" v-for="item in columnHead" :key="item" :prop="item" 
          :label="item" min-width="120px"></el-table-column>
          <el-table-column :formatter="formatTableItem" label="小计" min-width="130px" prop="total" fixed="right">
            <template slot-scope="scope">
              <div class="sum">{{ scope.row.total ?? "--" }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right">
            <template slot-scope="scope">
              <el-button class="operation" size="medium" type="text" @click="getCharts(scope.row)">
                <svg-icon icon-class="chart" class-name="operationIcon" />
                图表
              </el-button>
            </template>
          </el-table-column>
        </el-table>
       <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
                       @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
                       layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </div>
    </div>
    
    <el-dialog :title="chartName" :visible.sync="dialogVisible" append-to-body>
      <changeCharts :unit="filterData.unit" v-if="dialogVisible" :chartData="chartData" :chartName="chartName"
        :tableList="tableListChart" />
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {Dialog, Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {exportToExcel} from "../../energyMag/js/file-saver"
import changeCharts from "./changeCharts.vue"
import {screenShotDomToPdf} from "utils/exports"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"

export default {
  props: {
    filterData: {},
    timeData: []
  },
  data() {
    return {
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      chartData: {},
      chartName: "",
      dialogVisible: false,
      sumTotle: [],
      columnHead: [],
      tableList: [],
      tableListChart: [],
      loading: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    filename(){
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + "-" + this.timeData?.[1]
      let name = times + this.getStationInfo.projectName + "分项用能用" +
        this.filterData.energyName + "报表"
      return name
    },
    reportData(){
      return {...this.filterData, ...this.paginationData}
    }
  },
  components: {
    changeCharts,
    elDialog: Dialog,
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  watch: {
    filterData: {
      deep: true,
      handler() {
        this.columnHead = []
        this.sumTotle = []
        this.tableList = []
        if (this.time !== null) {
          clearTimeout(this.time)
        }
        this.time = setTimeout(() => {
          if (this.filterData.snList?.length > 0 && this.filterData.startTimeStr && this.filterData.endTimeStr &&
         this.filterData.energyId && this.filterData.domainCodes.length > 0 && this.filterData.snList.length > 0) {
            if (this.time !== null) {
              clearTimeout(this.time)
            }
            this.searchList()
          }else if(this.filterData.hasError){
            this.loading = false
          }else{
            this.cancelRequest(api.queryReport.url)
          }
        }, 300)
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    getSummaries(param) {
      const {columns} = param
      const sums = []
      columns.forEach((column) => {
        if (this.sumTotle.length > 0) {
          let obj = this.sumTotle[0]
          sums.push(obj[column.property])
        }
      })
      return sums
    },
    // 列表查询
    searchList() {
      
      this.cancelRequest(api.queryReport.url)
      let params = {
        ...this.filterData
      }
      this.loading = true
      http(api.queryReport, params).then((res) => {
        this.total = res.data.length - 1
        this.columnHead = []
        this.sumTotle = []
        this.tableList = []
        res.header.forEach(element => {
          if (element != "energySubName" &&
            element != "breakerCode" &&
            element != "breakerName" &&
            element != "total") {
            this.columnHead.push(element)
          }
        })
        if (res.data) {
          res.data.forEach(item => {
            if (item.energySubName == "合计") {
              this.sumTotle.push(item)
            } else {
              this.tableList.push(item)
            }
          })
        }
        this.loading = false
      }).finally(() => {
        this.loading = false
      })

    },
    // 图表
    getCharts(row) {
      this.chartData = {}
      let obj = {
        xList: this.columnHead,
        yList: []
      }
      this.tableListChart = []
      this.chartName = row.breakerName
      for (let key in this.objectOrder(row)) {
        if (key != "energySubName" && key != "total" && key != "breakerCode" && key != "breakerName") {
          // obj.xList.push(key)
          obj.yList.push(row[key])
        }
      }
      this.tableList.forEach(item => {
        if (item.breakerName == row.breakerName) {
          this.tableListChart.push(item)
        }
      })
      this.chartData = obj
      this.dialogVisible = true
    },
    objectOrder(obj) {
      let newkey = Object.keys(obj).sort()
      let newObj = {}
      for (let i = 0; i < newkey.length; i++) {
        newObj[newkey[i]] = obj[newkey[i]]
      }
      return newObj//返回排好序的新对象
    },
    // 打印
    printJson() {
      this.$print(this.$refs.tablesPrint)
    },
    // 导出
    handleExport(type) {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      let filename = times + this.getStationInfo.projectName + "分项用能用" + this.filterData.energyName + "报表"
      if (type == "excel") {
        exportToExcel(filename)
      } else if (type == "pdf") {
        screenShotDomToPdf(this.$refs.tablesPrint.$el, filename, {scale: 1.5})
      }
    }
  }
}
</script>
<style lang="less" scoped>
#hidden-table {
  display: inline-block;
  height: auto !important;
  position: absolute;
  top: 2000px;
  left:2000px;
}

/deep/ table {
  table-layout: auto !important;
}

/deep/ .el-table__header-wrapper .el-table__header {
  width: 100% !important;
}

/deep/ .el-table__body-wrapper .el-table__body {
  width: 100% !important;
}

/deep/ #pagetable table {
  table-layout: fixed !important;
  height: 100%;
}

/deep/ .el-table__fixed {
  top: -1px !important;
}
/deep/ .el-table__fixed-footer-wrapper tr {
  font-weight: bold;
}

.tablesPrint {
  display: inline-block;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.sysTable {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  padding: 16px;
  overflow: hidden;

  .top {
    width: 100%;
    height: 100%;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
  }

  .top_title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 18px;

    .tTit {
      font-size: 18px;
      line-height: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);

      span {
        font-size: 14px;
        color: var(--fontColorSecondary);
        margin-left: 16px;
        font-weight: 100;
      }
    }

    .oper {
      display: flex;
      align-items: center;

      .domainNames {
        background: var(--backgroundWhole);
        border: 1px solid var(--backgroundWhole);
        width: 84px;
        height: 40px;
        line-height: 40px;
        text-align: center;
        color: var(--fontColorRegular);
        font-size: 16px;
        border-radius: 4px;
        margin-left: 8px;
        cursor: pointer;
      }

      .act {
        border: 1px solid var(--themeColor);
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
      }

      .nigger {
        margin-right: 40px;

        /deep/ .el-checkbox__label {
          color: var(--fontColorSecondary) !important;
        }
      }

      .operIcon {
        width: 13px;
        height: 13px;
      }

      .more-filter {
        margin-left: 16px;
        border: 1px solid var(--border) !important;
        border-radius: 4px;
        width: 32px;
        height: 32px;
        padding: 0 !important;
      }
    }
  }

  .tables {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
    .fixed-height{
      margin-bottom: 16px;
    }
    .nodates {
      height: 100% !important;

      /deep/ .el-table__body-wrapper {
        height: 100% !important;
        overflow: auto;
      }
    }

    /deep/ .el-table__body-wrapper {
      height: calc(100% - 112px) !important;
      overflow: auto;
    }

    .sum {
      font-weight: bold;
    }

    .operationIcon {
      width: 16px;
      height: 16px;
    }

    /deep/ .has-gutter {
      tr {
        font-weight: bold;
      }
    }

    /deep/ .el-table__body {
      border-bottom: 1px solid var(--border);
    }

    /deep/ tr {
      height: 56px;
      line-height: 56px;
    }

    td.el-table__cell {
      display: flex;
      align-items: center;
    }

    /deep/ .el-table__row--level-1 {
      td {
        background: var(--background2ndLvContainer) !important;
      }
    }

    /deep/ .cell {
      line-height: 40px;
    }
  }
}

.tablesPrint {
  margin-top: 1000px;
}

/deep/ .el-dialog {
  .el-dialog__body {
    padding: 0 !important;
  }
}
/deep/.cell{
  display: block !important;
  min-height: auto !important;
}
</style>
