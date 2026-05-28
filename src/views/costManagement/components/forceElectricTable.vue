<template>
  <div class="forceElectricTable">
    <div class="forceElectricTable_title">
      <p class="title">数据报表</p>
      <div class="buttons">
        <span>功率因素调整电费=(基本电费+电度电费)*力调系数</span>
        <iwReportExportButton :size="[30, 30]" :api="'exportForceElectric'" 
          :filterData="filterData" :filename="filename" />
      </div>
    </div>
    <div class="tables" id="printArea">
      <el-table :data="tableList?.slice((pageObj.pageNum - 1) * (pageObj.pageSize),
          (pageObj.pageNum) * (pageObj.pageSize))" :class="tableList?.length ? '' : 'nodates'" class="fixed-height"
        height="100%" ref="table" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" 
        row-key="indexs" default-expand-all>
        <el-table-column prop="domainName" :formatter="formatTableItem" label="节点名称" width="150"
          fixed="left"></el-table-column>
        <el-table-column :key="Math.random()" :formatter="formatTableItem" prop="totalActivePower" label="总有功电量(kW·h)"
          ></el-table-column>
        <el-table-column :formatter="formatTableItem" :key="Math.random()" prop="totalReactivePower"
          label="总无功电量(kW·h)" ></el-table-column>
        <el-table-column prop="avgPowerFactor" :formatter="formatTableItem" label="平均功率因数"></el-table-column>
        <el-table-column :formatter="formatTableItem" prop="powerFactorStandard" label="功率因数考核标准"
          ></el-table-column>
        <el-table-column :formatter="formatTableItem" prop="baseElectricFee">
          <template slot="header">
            <div>
              <span style="margin-right: 25px;">( 基本电费(元)</span>
              <span>+</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :formatter="formatTableItem" prop="whElectricFee">
          <template slot="header">
            <div>
              <span style="margin-right: 30px;">电度电费(元) )</span>
              <span>*</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :formatter="formatTableItem" prop="powerFactorValue">
          <template slot="header">
            <div>
              <span style="margin-right: 30px;">力调系数(%)</span>
              <span>=</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :formatter="formatTableItem" prop="powerElectricFee" label="力调电费(元)"></el-table-column>
      </el-table>
      <el-pagination background @current-change="handleCurrentChange" :current-page="pageObj.pageNum"
        @size-change="handleSizeChange" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]"
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
    </div>
  </div>
</template>

<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"
export default {
  name: "forceElectricTable",
  props: {
    timeData: String,
    domainCodeList: Array,
    forceElectricObj: Object
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  data() {
    return {
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableList: []
    }
  },
  watch: {
    forceElectricObj: {
      deep: true,
      handler(val){
        this.pageObj.pageNum = 1
        this.tableList = val?.dataTable
        this.total = val?.dataTable?.length
        for (let i in this.tableList) {
          this.tableList[i].indexs = Number(i) + 1
          if (this.tableList[i].children) {
            for (let j in this.tableList[i].children) {
              this.tableList[i].children[j].indexs = (Number(i) + 1) + "-" + (Number(j) + 1)
            }
          }
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    filterData() {
      return {
        projectId: this.getStationCode,
        pageNum: this.pageObj.pageNum,
        pageSize: this.pageObj.pageSize,
        domainCodeList: this.domainCodeList,
        time: this.timeData
      }
    },
    filename() {
      let name = this.timeData + this.getStationInfo.projectName  + "力调电费数据报表"
      return name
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
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    }
  }
}
</script>

<style scoped lang="less">
.forceElectricTable {
  width: 100%;
  // min-height: 182px;
  padding: 10px 16px;
  background: var(--background1stLvContainer);
  border-radius: 8px;

  .forceElectricTable_title {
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
      display: flex;
      align-items: center;

      span {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: #829199;
        margin-right: 10px;
      }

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

  .tables {

    .fixed-height {
      margin-bottom: 16px;

      ::v-deep .el-icon-arrow-right {
        transform: rotate(90deg);

        &:before {
          content: '\E78F';
        }
      }
    }

    .nodates {
      height: 100% !important;

      ::v-deep .el-table__body-wrapper {
        height: 100% !important;
        overflow: auto;
      }
    }

    ::v-deep .el-table__body-wrapper {
      height: calc(100% - 112px) !important;
      overflow: auto;

      td {
        border-bottom: 1px solid var(--border) !important;
      }
    }

    ::v-deep .el-table__body {
      border: none !important;
    }


    ::v-deep .has-gutter {
      tr {
        font-weight: bold;
      }
    }

    ::v-deep .el-table__indent {
      padding-left: 2px !important;
    }

    ::v-deep .el-table__body {
      border-bottom: 1px solid var(--border);
    }

    ::v-deep tr {
      height: 56px;
      line-height: 56px;
    }


    ::v-deep .el-table__row--level-1 {
      td {
        background: var(--background2ndLvContainer) !important;
      }
    }

    ::v-deep .el-table__fixed-footer-wrapper {
      bottom: 1px !important;

      tr {
        font-weight: bold;
      }
    }

    ::v-deep .el-table__body {
      width: 100% !important;
    }

    ::v-deep .el-table__placeholder {
      width: 0 !important;
    }

    ::v-deep .el-table .el-table__expand-icon {
      margin: 0 0 0 -5px;
    }
  }
}
</style>
