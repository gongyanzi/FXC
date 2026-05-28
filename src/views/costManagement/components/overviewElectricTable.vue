<template>
  <div class="basicElectricTable">
    <div class="basicElectricTable_title">
      <p class="title">数据图表</p>
      <div class="buttons">
        <iwReportExportButton :size="[30, 30]" :api="'exportOverViewElectric'"
                              :filterData="reportData" :filename="filename"/>
      </div>
    </div>
    <div class="tables">
      <el-table :data="tableData.slice((pageObj.pageNum-1)*(pageObj.pageSize),
        (pageObj.pageNum)*(pageObj.pageSize))" height="250px" class="fixed-height" style="margin-bottom: 16px;">
        <el-table-column prop="date" label="时间" fixed="left"></el-table-column>
        <template v-for="item in periodList">
          <el-table-column v-if="item.chargeType==='degree'" :key="item.chargeType" label="电度电费"
                           header-align="center">
            <el-table-column :formatter="formatTableItem" prop="totalPowerConsumption" min-width="150px"
                             label="总用电量（kW·h）"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="averageElectricPrice" min-width="150px"
                             label="平均电价(元)"></el-table-column>
            <el-table-column :formatter="formatTableItem" v-for="ite in degreeHeaderList" :key="ite.type" 
            :prop="ite.type+'Rate'" min-width="150px"
                             :label="ite.name+'电量（%）'"></el-table-column>                 
            <el-table-column :formatter="formatTableItem" prop="degreeElectricCharge" min-width="150px"
                             label="电费（元）"></el-table-column>
          </el-table-column>
          <el-table-column :key="item.chargeType" v-if="item.chargeType==='base'" label="基本电费"
                           header-align="center">
            <el-table-column prop="chargeType" min-width="150px" label="当前计费方式">
              <template slot-scope="scope">{{ chargeTypeMap[scope.row.chargeType] }}
              </template>
            </el-table-column>
            <el-table-column :formatter="formatTableItem" prop="maxDemand" min-width="150px"
                             label="最大需量(kW)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="capacity" min-width="150px"
                             label="总容量(kVA)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="capacityPrice" min-width="150px"
                             label="容量电价(元/kVA·月)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="capacityTotalPrice" min-width="150px"
                             label="容量电费（元）"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="demandPrice" min-width="150px"
                             label="需量电价(元/kW·月)"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="demandTotalPrice" min-width="150px"
                             label="需量电费（元）"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="addChargePrice" min-width="150px"
                             label="加收电费(元)"></el-table-column>
            <el-table-column prop="baseDiffPrice" min-width="150px"
                             label="差值（元）">
              <template slot-scope="scope">
                <div :style="{color: Number(scope.row.baseDiffPrice) >= 0 ? '#00161A':'#F2A230'}">
                  {{ $formatUiValue(scope.row.baseDiffPrice) }}
                </div>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column :key="item.chargeType" v-if="item.chargeType==='power'" label="力调电费"
                           header-align="center">
            <el-table-column :formatter="formatTableItem" prop="avgPowerFactor" min-width="150px"
                             label="功率因数"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="powerFactorStandard" min-width="150px"
                             label="考核值"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="powerFactorValue" min-width="150px"
                             label="力调系数"></el-table-column>
            <el-table-column :formatter="formatTableItem" prop="powerElectricFee" min-width="150px"
                             label="电费"></el-table-column>
          </el-table-column>

        </template>
        <el-table-column :formatter="formatTableItem" prop="totalAddFee" fixed="right" min-width="140px"
                         label="加收电费(元)"></el-table-column>
        <el-table-column :formatter="formatTableItem" prop="totalFee" fixed="right" min-width="140px"
                         label="总电费(元)"></el-table-column>
      </el-table>
      <el-pagination background :current-page="pageObj.pageNum" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]"
                     :total="total" layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"
                     @current-change="handleCurrentChange"/>
    </div>
  </div>
</template>

<script>
import http from "http"
import api from "api"
import {Table, TableColumn} from "element-ui"
import iwReportExportButton from "components/iw/iwReportExportButton.vue"
import {mapGetters, mapMutations} from "vuex"

export default {
  name: "overviewElectricTable",
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    }
  },
  components: {
    iwReportExportButton,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      periodList: [],
      degreeHeaderList: [],
      total: 0,
      // 表格数据
      tableData: [],
      chargeTypeMap: {
        0: "变压器容量",
        1: "合同最大需量",
        2: "实际最大需量"
      }
    }
  },
  mounted() {
  },
  watch: {
    filterData: {
      deep: true,
      immediate: true,
      handler(val) {
        console.log(val)
        this.tableData = []
        if (val.startTimeStr && val.endTimeStr) {
          this.getTableData()
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    filename() {
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + " - " + this.timeData?.[1] + " "
      let name = times + this.getStationInfo.projectName + "电费总览分析报表"
      return name
    },
    reportData() {
      return {
        ...this.filterData, ...this.pageObj,
        projectId: this.getStationCode,
        startTime: this.timeData?.[0],
        endTime: this.timeData?.[1]
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    downloads() {
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    getTableData() {
      this.cancelRequest(api.getOverViewTotalChargeDataChart.url)
      let params = {
        projectId: this.getStationCode,
        startTime: this.filterData.startTimeStr,
        endTime: this.filterData.endTimeStr
      }
      http(api.getOverViewTotalChargeDataChart, params).then((res) => {
        // console.log(res)
        this.periodList = res.dataChatHeaderVoList
        this.degreeHeaderList = res.degreeHeaderVoList
        this.total = res.dataChatRecordVoList?.length ? res.dataChatRecordVoList?.length : 0
        this.tableData = res.dataChatRecordVoList || []
      })
    },
    priceFeedProjectIdPage() {
      let obj = {
        projectId: this.getStationCode,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        endTime: this.searchObj.time ? this.searchObj.time[1] : "",
        startTime: this.searchObj.time ? this.searchObj.time[0] : "",
        ...this.filters,
        orderByColumn: "updateTime"
      }
      http(api.priceFeedProjectIdPage, obj)
        .then((res) => {
          this.data = res.records || []
          this.total = res?.total
        })
        .catch(() => {
          this.total = 0
          this.data = []
        })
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
}

.tables {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  width: 100%;

  .fixed-height {
    margin-bottom: 16px;
  }
}

/deep/ .el-table .el-table__cell.is-center {
  text-align: center !important;
}
</style>
