<template>
  <div class="basicElectricTable">
    <div class="basicElectricTable_title">
      <p class="title">数据图表</p>
      <div class="buttons">
        <iwReportExportButton :size="[30, 30]" :api="'exportWhDataChart'"
                              :filterData="reportData" :filename="filename"/>
      </div>
    </div>
    <div class="tables">
      <el-table :data="tableData.slice((pageObj.pageNum-1)*(pageObj.pageSize),
        (pageObj.pageNum)*(pageObj.pageSize))" height="250px" class="fixed-height" style="margin-bottom: 16px;"
                show-summary :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" row-key="domainCode"
                :summary-method="getSummaries" default-expand-all>
        <el-table-column show-overflow-tooltip prop="domainName" min-width="120px" label="节点名称"
                         fixed="left">
          <template slot-scope="scope">
            <div class="ellipsis">{{ scope.row.domainName }}</div>
          </template>
        </el-table-column>
        <template v-if="periodList.length > 0">
          <el-table-column header-align="center" :label="item.name+'(单价：'+item.price+item.unit+')'"
                           v-for="(item, index) in periodList"
                           :key="index">
            <el-table-column :formatter="formatTableItem" :prop="item.type+'PowerConsumption'" min-width="150px"
                             label="用电量（kW·h）"></el-table-column>
            <el-table-column :formatter="formatTableItem" :prop="item.type+'Rate'" min-width="150px"
                             label="用电量占比（%）"></el-table-column>
            <el-table-column :formatter="formatTableItem" :prop="item.type+'ElectricCharge'" min-width="150px"
                             label="电费（元）"></el-table-column>
          </el-table-column>
          <el-table-column :fixed="'right'" min-width="280px" header-align="center"
                           label="小计">
            <el-table-column :formatter="formatTableItem" prop="subTotalPowerConsumption" min-width="140px"
                             label="用电量(kW·h)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="subTotalElectricCharge" min-width="140px"
                             label="电费(元)"></el-table-column>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column min-width="280px" header-align="center"
                           label="小计">
            <el-table-column :formatter="formatTableItem" prop="subTotalPowerConsumption" min-width="140px"
                             label="用电量(kW·h)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="subTotalElectricCharge" min-width="140px"
                             label="电费(元)"></el-table-column>
          </el-table-column>
        </template>
        <el-table-column fixed="right" width="120" prop="opeartion" label="操作" align="center">
          <template slot-scope="scope">
            <el-button class="operation" size="medium" type="text" @click="goDetail(scope.row)">
              明细
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination background :current-page="pageObj.pageNum" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]"
                     :total="total" layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"
                     @current-change="handleCurrentChange"/>
    </div>
    <degree-electric-drawer :visible.sync="isShowDetailDrawer" :filterData="filterData"
                            :timeData="timeData" :checkData="checkData" @close="initCheckData"></degree-electric-drawer>
  </div>
</template>

<script>
import http from "http"
import api from "api"
import {Table, TableColumn} from "element-ui"
import iwReportExportButton from "components/iw/iwReportExportButton.vue"
import {mapGetters, mapMutations} from "vuex"
import DegreeElectricDrawer from "view/costManagement/components/degreeElectricDrawer.vue"

export default {
  name: "degreeElectricTable",
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    }
  },
  components: {
    DegreeElectricDrawer,
    iwReportExportButton,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      isShowDetailDrawer: false,
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      // 表格数据
      tableData: [],
      sumTotle: {},
      periodList: [],
      checkData: {}
    }
  },
  mounted() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    filename() {
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + " - " + this.timeData?.[1]
      let name = times + " " + this.getStationInfo.projectName + "电度电费分析报表"
      return name
    },
    reportData() {
      return {
        ...this.filterData, ...this.pageObj,
        projectId: this.getStationCode,
        time: this.timeData,
        domainCodeList: this.filterData.domainList
      }
    }
  },
  watch: {
    filterData: {
      deep: true,
      handler(val) {
        this.tableData = []
        this.total = 0
        this.pageObj.pageNum = 1
        this.pageObj.pageSize = 10
        if (val.domainList?.length > 0 && val.startTimeStr) {
          console.log("请求接口", val)
          this.getTimePeriod()
        }
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    getTimePeriod() {
      this.cancelRequest(api.getDegreeDataChart.url)
      let params = {
        projectId: this.getStationCode,
        domainCodeList: this.filterData.domainList,
        time: this.filterData.startTimeStr
      }
      http(api.getDegreeDataChart, params).then((res) => {
        console.log(res)
        this.periodList = res.dataChatHeaderVoList
        this.total = res.dataChatRecordVoList?.length ? res.dataChatRecordVoList?.length - 1 : 0
        this.tableData = res.dataChatRecordVoList.filter(item => item.domainCode != "total") || []
        this.sumTotle = res.dataChatRecordVoList.find(item => item.domainCode == "total") || []
      })
    },
    goDetail(row) {
      this.checkData = row
      this.isShowDetailDrawer = true
    },
    initCheckData() {
      this.checkData = {}
    },
    getSummaries(param) {
      // console.log(param)
      const {columns} = param
      const sums = []
      columns.forEach((column) => {
        if (this.tableData.length > 0) {
          let obj = this.sumTotle
          sums.push(column.property !== "opeartion" ? this.$formatUiValue(obj[column.property]) : "")
        }
      })
      return sums
    },
    initData() {
      setTimeout(() => {
        this.tableData = new Array(11).fill({
          domainName: "良信阿萨德饭",
          time: "2021-01",
          Chinese: "1000",
          Math: "1000",
          chargMethod: "1000",
          English: "1000"
        }).map((item, index) => ({...item, domainName: item.domainName + (index + 1)}))
      }, 1000)
    },
    handleCurrentChange(current) {
      this.pageObj.pageNum = current
    },
    handleSizeChange(pageSize) {
      this.pageObj.pageSize = pageSize
      this.pageObj.pageNum = 1
    },
    objectSpanMethod({row, column, rowIndex, columnIndex}) {
      // console.log({row, column, rowIndex, columnIndex})
      // 如果是第一列
      if (columnIndex === 0) {
        // 获取当前单元格的值
        const currentValue = row[column.property]
        // 获取上一行相同列的值
        const preRow = this.tableData[rowIndex - 1]
        const preValue = preRow ? preRow[column.property] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.tableData.length; i++) {
            const nextRow = this.tableData[i]
            const nextValue = nextRow[column.property]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      } else if (columnIndex === 1 || columnIndex === 6 || columnIndex === 7 || columnIndex === 8
          || columnIndex === 9 || columnIndex === 10 || columnIndex === 11 || columnIndex === 12) {
        // 获取当前单元格的值
        const currentValue = row["Grade"]
        // 获取上一行相同列的值
        const preRow = this.tableData[rowIndex - 1]
        const preValue = preRow ? preRow["Grade"] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.tableData.length; i++) {
            const nextRow = this.tableData[i]
            const nextValue = nextRow["Grade"]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      }
    }
  }
}
</script>

<style scoped lang="less">
.basicElectricTable {
  padding: 16px;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  width: 100%;

  .basicElectricTable_title {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .title {
      font-family: PingFangSC, PingFang SC;
      font-weight: bold;
      font-size: 18px;
      color: var(--fontColorTitle);
      align-self: flex-start;
      margin-top: 10px;
    }

    .buttons {
      margin-bottom: 20px;

      .el-button {
        width: 40px;
        height: 40px;
        padding: 0;
      }

      .operIcon {
        width: 16px;
        height: 16px;
      }
    }
  }

  .tables {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
    width: 100%;

  }
}


/deep/ .el-table .el-table__cell.is-center {
  text-align: center !important;
}

/deep/ .el-table__fixed-footer-wrapper tr {
  font-weight: bold;
}

.ellipsis {
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/deep/ .el-table__footer-wrapper tbody td.el-table__cell, .el-table__header-wrapper tbody td.el-table__cell {
  font-weight: bold;
}
</style>
