<template>
  <div class="basicElectricTable">
    <div class="basicElectricTable_title">
      <p class="title">容需计费明细</p>
      <div class="buttons">
        <iwReportExportButton :size="[30, 30]" :api="'exportQueryBillingDetails'" :filterData="fileData"
                              :filename="filename"/>
      </div>
    </div>
    <el-table ref="baseTable" :data="tableData.slice((pageObj.pageNum-1)*(pageObj.pageSize),
        (pageObj.pageNum)*(pageObj.pageSize))" height="100%" style="margin-bottom: 16px;"
              :span-method="objectSpanMethod">
      <el-table-column prop="nodeName" label="节点名称" rowspan="4"></el-table-column>
      <el-table-column prop="domainName" label="所在区域"></el-table-column>
      <template v-if="flag">
        <el-table-column key="capacityFirst" label="按容量">
          <el-table-column prop="breakerName" label="变压器"></el-table-column>
          <el-table-column prop="capacity" label="容量(kVA)"></el-table-column>
          <el-table-column prop="capacityPrice" label="电价(元/kVA·月)"></el-table-column>
          <el-table-column prop="capacityTotalPrice" label="电费(元)"></el-table-column>
        </el-table-column>
        <el-table-column key="capacityFirstNeed" label="按需量">
          <el-table-column prop="chargeType" label="计费方式">
            <template slot-scope="scope">
              {{ chargeTypeMap[scope.row.chargeType] }}
            </template>
          </el-table-column>
          <el-table-column prop="maxDemand" label="最大需量(kW)"></el-table-column>
          <el-table-column v-if="basicTopData?.basicDemandChargeVo?.demandBillingMode == 1"
          prop="declareDemand" label="申报需量(kW)"></el-table-column>
          <el-table-column prop="demandPrice" label="电价(元/kW·月)"></el-table-column>
          <el-table-column v-if="basicTopData?.basicDemandChargeVo?.demandBillingMode == 1"
          prop="addChargePrice" label="加收电费(元)"></el-table-column>
          <el-table-column prop="demandTotalPrice" label="电费(元)"></el-table-column>
        </el-table-column>
      </template>
      <template v-else>
        <el-table-column key="needFirst" label="按需量">
          <el-table-column prop="chargeType" label="计费方式">
            <template slot-scope="scope">
              {{ chargeTypeMap[scope.row.chargeType] }}
            </template>
          </el-table-column>
          <el-table-column prop="maxDemand" label="最大需量(kW)"></el-table-column>
          <el-table-column v-if="basicTopData?.basicDemandChargeVo?.demandBillingMode == 1"
          prop="declareDemand" label="申报需量(kW)"></el-table-column>
          <el-table-column prop="demandPrice" label="电价(元/kW·月)"></el-table-column>
          <el-table-column v-if="basicTopData?.basicDemandChargeVo?.demandBillingMode == 1"
          prop="addChargePrice" label="加收电费(元)"></el-table-column>
          <el-table-column prop="demandTotalPrice" label="电费(元)"></el-table-column>
        </el-table-column>
        <el-table-column key="needFirstCapacity" label="按容量">
          <el-table-column prop="breakerName" label="变压器"></el-table-column>
          <el-table-column prop="capacity" label="容量(kVA)"></el-table-column>
          <el-table-column prop="capacityPrice" label="电价(元/kVA·月)"></el-table-column>
          <el-table-column prop="capacityTotalPrice" label="电费(元)"></el-table-column>
        </el-table-column>
      </template>
      <el-table-column prop="diffPrice" label="差价(元)">
        <template slot-scope="scope">
          <div :style="{color: Number(scope.row.diffPrice) > 0 ? '#D92B38':'#00D8C3'}">
            {{ scope.row.diffPrice }}
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination background :current-page="pageObj.pageNum" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]"
                   :total="total" layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"
                   @current-change="handleCurrentChange"/>
  </div>
</template>

<script>
import http from "http"
import api from "api"
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"

export default {
  name: "basicElectricTable",
  props: {
    timeData: String,
    domainCodeList: Array,
    basicTopData: Object,
    basicElectricObj: {
      type: Object
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  data() {
    return {
      filterData: {},
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      // 表格数据
      tableData: [],
      flag: false,
      chargeTypeMap: {
        0: "按变压器容量",
        1: "按合同最大需量",
        2: "按实际最大需量"
      }
    }
  },
  watch: {
    basicElectricObj: {
      deep: true,
      handler(val) {
        this.pageObj.pageNum = 1
        // 遍历数组，查找每个breakerName为"合计"的对象，并存储其diffPrice和domainCode
        const totalItems = {}
        if (val.detailVoList) {
          val.detailVoList.forEach(item => {
            if (item.breakerName === "合计") {
              totalItems[item.domainCode] = item.diffPrice
            }
          })
          // 再次遍历数组，为具有相同domainCode的对象设置diffPrice

          val.detailVoList.forEach(item => {
            if (item.domainCode in totalItems) {
              item.diffPrice = totalItems[item.domainCode]
            }
          })
        }
        
        this.tableData = val.detailVoList || []
        this.$nextTick(() => {
          this.$refs.baseTable.doLayout()
        })
        this.total = val.detailVoList?.length ? val.detailVoList.length : 0
        this.flag = val.sortFlag == 0 ? true : false
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    fileData() {
      let form = {
        projectId: this.getStationCode,
        pageNum: this.pageObj.pageNum,
        pageSize: this.pageObj.pageSize,
        domainCodeList: this.domainCodeList,
        time: this.timeData
      }
      return form
    },
    filename() {
      let name = this.timeData + this.getStationInfo.projectName + "基本电费数据报表"
      return name
    },
    showTableList() {
      return this.tableData.slice((this.pageObj.pageNum - 1) * (this.pageObj.pageSize),
        (this.pageObj.pageNum) * (this.pageObj.pageSize))
    }
  },
  methods: {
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
      const rowSpanNameList = ["domainName", "chargeType", "maxDemand", "declareDemand",
        "demandPrice", "addChargePrice", "diffPrice", "demandTotalPrice"]
      // 如果是第一列
      if (columnIndex === 0) {
        // 获取当前单元格的值
        const currentValue = row[column.property]
        // 获取上一行相同列的值
        const preRow = this.showTableList[rowIndex - 1]
        const preValue = preRow ? preRow[column.property] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.showTableList.length; i++) {
            const nextRow = this.showTableList[i]
            const nextValue = nextRow[column.property]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      } else if (rowSpanNameList.includes(column.property)) {
        // 获取当前单元格的值
        const currentValue = row["domainCode"]
        // 获取上一行相同列的值
        const preRow = this.showTableList[rowIndex - 1]
        const preValue = preRow ? preRow["domainCode"] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.showTableList.length; i++) {
            const nextRow = this.showTableList[i]
            const nextValue = nextRow["domainCode"]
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
  padding: 10px 16px;
  width: 100%;
  min-height: 182px;
  background: var(--background1stLvContainer);
  border-radius: 8px;

  .basicElectricTable_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 15px;

    .title {
      font-weight: bold;
      font-size: 18px;
      color: var(--fontColorTitle);
    }

    .buttons {
      .el-button {
        width: 30px;
        height: 30px;
        padding: 0;
      }

      .operIcon {
        width: 16px;
        height: 16px;
      }
    }
  }
}
</style>
