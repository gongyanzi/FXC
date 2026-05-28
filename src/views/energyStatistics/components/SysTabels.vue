<template>
  <div class="sysTable">
    <div class="top">
      <div class="top_title">
        <div class="tTit">数据报表</div>
        <div class="oper">
          <el-checkbox v-model="checked" class="nigger">显示折标煤值</el-checkbox>
          <iwReportExportButton :size="[30, 30]" :api="'exportComprehensiveEnergyReport'" 
          :filterData="fileData" :filename="filename" />

        </div>
      </div>
      <div class="tables" id="printArea">
        <el-table v-loading="loading" :data="tableList.slice((paginationData.pageNum-1)*(paginationData.pageSize),
        (paginationData.pageNum)*(paginationData.pageSize))" :class="tableList.length?'':'nodates'" 
        class="fixed-height" height="100%" show-summary :summary-method="getSummaries" ref="table" 
        :tree-props="{ children: 'childNodes', hasChildren: 'hasChildren' }" row-key="domainCode">
          <el-table-column prop="indexs" label="序号" type="" fixed="left"></el-table-column>
          <el-table-column prop="nodeName" :formatter="formatTableItem" label="节点名称" min-width="200px" 
          fixed="left"></el-table-column>
          <el-table-column :key="Math.random()" :formatter="formatTableItem" prop="totalElectricUsage" 
          label="用电量(kW·h)" sortable min-width="150px"></el-table-column>
          <el-table-column v-if="checked" :formatter="formatTableItem" :key="Math.random()" 
          prop="discountedCoalTotalElectricUsage" label="用电折标煤(kgce)" sortable min-width="160px"></el-table-column>
          <!-- <el-table-column prop="gasUsage" :formatter="formatTableItem" label="燃气用量(m³)" sortable
                           min-width="150px"></el-table-column>
          <el-table-column v-if="checked" :formatter="formatTableItem" prop="discountedCoalGasUsage"
                           label="燃气用量折标煤(kgce)" sortable min-width="200px"></el-table-column>
          <el-table-column prop="steamUsage" :formatter="formatTableItem" label="蒸汽用量(m³)" sortable
                           min-width="150px"></el-table-column>
          <el-table-column v-if="checked" :formatter="formatTableItem" prop="discountedCoalSteamUsage"
                           label="蒸汽用量折标煤(kgce)" sortable min-width="200px"></el-table-column> -->
          <el-table-column prop="waterUsage" :formatter="formatTableItem" label="用水量(t)" 
          sortable min-width="150px"></el-table-column>
          <el-table-column v-if="checked" :formatter="formatTableItem" prop="discountedCoalWaterUsage"
           label="用水折标煤(kgce)" sortable min-width="180px"></el-table-column>
          <el-table-column v-if="checked" :formatter="formatTableItem" prop="discountedCoalTotalUsage"
           label="综合能耗(kgce)" min-width="150px"></el-table-column>
        </el-table>
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
         @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
         layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </div>
    </div>

  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import {exportToExcel} from "../../energyMag/js/file-saver"
import {screenShotDomToPdf} from "utils/exports"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"
export default {
  props: {
    totals: {},
    timeData: [],
    tableList: [],
    filterData: {},
    loading: {type: Boolean, default: false}
  },
  data() {
    return {
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      checked: false,
      sumTotle: [],
      times: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    fileData() {
      let form = JSON.parse(JSON.stringify(this.filterData))
      form.projectId = this.getStationCode
      form = {...form, ...this.paginationData,
        exportZBM: this.checked
      }
      return form
    },
    filename() {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" +
        this.timeData?.[1]
      let name = times + this.getStationInfo.projectName + "综合用能报表"
      return name
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  watch: {
    tableList: {
      deep: true,
      handler() {
        this.total = this.tableList.length
        for (let i in this.tableList) {
          // eslint-disable-next-line vue/no-mutating-props
          this.tableList[i].indexs = Number(i) + 1
          if (this.tableList[i].childNodes) {
            for (let j in this.tableList[i].childNodes) {
              // eslint-disable-next-line vue/no-mutating-props
              this.tableList[i].childNodes[j].indexs = (Number(i) + 1) + "-" + (Number(j) + 1)
            }
          }
        }

      }
    },
    checked() {
      this.$nextTick(() => {
        if (this.$refs.table && this.$refs.table.doLayout) {
          this.$refs.table.doLayout()
        }
        if (this.$refs.tablesPrint && this.$refs.tablesPrint.doLayout) {
          this.$refs.tablesPrint.doLayout()
        }
      })
    }
  },
  methods: {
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
      if (!this.checked) {
        columns.forEach((item) => {
          let obj = this.totals
          sums[0] = "合计"
          sums[1] = "-"
          if (item.property != "indexs" && item.property != "nodeName") {
            sums.push(obj[item.property])
          }

        })
      } else {
        columns.forEach((item) => {
          let obj = this.totals
          sums[0] = "合计"
          sums[1] = "-"
          if (item.property != "indexs" && item.property != "nodeName") {
            sums.push(obj[item.property])
          }
        })
      }

      return sums
    },
    handleExport(type) {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      this.times = times
      let filename = times + this.getStationInfo.projectName + "综合用能报表"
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
  display: block;
  height: auto !important;
  position: absolute;
  top: 50px;
}

.tabelPrint {
  height: auto !important;
}

/deep/ .gutter {
  display: none !important;
}

/deep/ .el-checkbox__input.is-checked {
  .el-checkbox__inner {
    background: var(--themeColor) !important;

    &::after {
      border-color: #fff !important;
    }
  }
}

/deep/ .el-table__header {
  &-wrapper {
    background: var(--background2ndLvContainer);
  }

  background: var(--background2ndLvContainer);
}

/deep/ .el-table__footer-wrapper {
  &-wrapper {
    background: var(--background1stLvContainer);
  }

  background: var(--background1stLvContainer);
}

/deep/ .el-table__fixed-footer-wrapper {
  bottom: 1px !important;

  tr {
    font-weight: bold;
  }
}

/deep/ .el-table__body {
  width: 100% !important;
}

/deep/ .el-table__placeholder {
  width: 0 !important;
}

/deep/ .el-table__expand-icon {
  width: 10px !important;
  margin-left: -10px !important;
}

.tablesPrint {
  display: inline-block;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  position: absolute;
}

.sysTable {
  width: 100%;
  // height: 100%;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  padding: 16px;
  overflow: hidden;
  border: 1px solid var(--border);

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

    
    .fixed-height {
      margin-bottom: 16px;
      /deep/ .el-icon-arrow-right {
        transform: rotate(90deg);
        &:before {
          content: '\E78F';
        }
      }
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

      td {
        border-bottom: 1px solid var(--border) !important;
      }
    }

    /deep/ .el-table__body {
      border: none !important;
    }

    .sum {
      font-weight: bold;
    }

    .operationIcon {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }

    /deep/ .has-gutter {
      tr {
        font-weight: bold;
      }
    }

    /deep/ .el-table__indent {
      padding-left: 2px !important;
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
  }
}

/deep/ .el-table__cell {
  border-right: none !important;
}

.tablesPrint {
  margin-top: 1000px;
}

/deep/ .el-dialog {
  .el-dialog__body {
    padding: 0 !important;
  }
}
</style>
