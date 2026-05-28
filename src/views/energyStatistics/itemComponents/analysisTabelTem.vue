<template>
  <div class="rankLayout">
    <div class="top_title">
      <div class="tTit">
        <slot name="title"></slot>
      </div>
      <div class="oper">
        <slot name="titleRight"></slot>
        <iwReportExportButton :size="[30, 30]" :api="filterData.api"
          :filterData="reportData" :filename="filename"/>
        <!-- <el-button class="more-filter" size="medium" type="text" @click="printJson">
          <svg-icon icon-class="print" class-name="operIcon"/>
        </el-button> -->
      </div>
    </div>
    <div class="tables"  v-loading="showLoading">
      <div class="table-container" >
        <!-- :max-height="maxHeight" -->
        <el-table v-loading="showLoading" id="out-table" ref="table"   
                  :class="[filterData.apis=='yearOnYear'?'table-year':'']"
                  class="fixed-height" :data="tableList" :header-row-style="{ background: '#F5F8FE' }"
                  :key="tableKey" :header-cell-style="{ background: 'none', color: '#252631' }"
                  :row-class-name="tableRowClassName"
                  :show-summary="showTableSummary" :span-method="spanMethod" :summary-method="summaryMethod" border
                  width="100%">
          <slot name="tableItems"></slot>
          <slot name="itemBtn"></slot>
        </el-table>
      </div>
      <el-pagination v-if="!paginationFlag && !showLoading" :current-page="pageNo" :page-size="pageSize" :page-sizes="[10, 20, 50]"
                     :total="total" background layout="total,sizes,prev, pager, next, jumper"
                     @current-change="handleCurrentChange"
                     @size-change="handleSizeChange"/>
    </div>
    <div class="tablePrint">
      <el-table id="hidden-table" ref="tableHidden" :key="tableKey+'print'" :data="fullList"
                :header-cell-style="{ background: 'none', color: '#252631' }"
                :header-row-style="{ background: '#F5F8FE' }"
                :show-summary="showTableSummary" :span-method="exportTableSpanMethod" :summary-method="summaryMethod"
                border
      >
        <el-table-column
            :label="exportName" class-name="domain-name">
          <slot name="tablePrint"></slot>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
import {slice} from "lodash"
import {screenShotDomToPdf} from "utils/exports"
import {mapGetters} from "vuex"
import {exportToExcel} from "../../energyMag/js/file-saver"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"

export default {
  name: "analysisTables",
  props: {
    tableKey: {
      type: String || Number,
      default: () => "tableKey"
    },
    searchObj: {
      type: Object
    },
    showLoading: {
      type: Boolean,
      default: false
    },
    pageNo: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 10
    },
    fullList: Array,
    hasData: Boolean,
    showTableSummary: Boolean,
    paginationFlag: Boolean, // true：不分页，false: 分页
    filterData: {},
    tableSpanMethod: Function,
    summaryMethod: Function
  },
  data() {
    return {
      // pageNo: 1,
      // pageSize: 10,
      dateModesSpare: {
        "electric": "用电",
        "water": "用水",
        "gas": "用燃气",
        "steam": "用蒸汽"
      },
      checked: false,
      timeList: {
        "01": "",
        "02": "周",
        "03": "月",
        "04": "季度",
        "05": "年"
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    reportData(){
      let obj = JSON.parse(JSON.stringify(this.filterData))
      obj.time = this.filterData.dateMethodDetail,
      obj.timeUnit = this.filterData.dateMethod
      obj.projectId = this.getStationCode
      obj.pageNum = this.pageNo
      obj.pageSize = this.pageSize
      return obj
    },
    filename(){
      const enerTypeText = !this.dateModesSpare[this.filterData.energyType] ? "" :
        this.dateModesSpare[this.filterData.energyType]
      let name = this.filterData.dateMethodDetail + this.getStationInfo?.projectName
          + enerTypeText + this.filterData.name + "报表"
      return name
    },
    total() {
      return (this.fullList || []).length
    },
    tableList() {
      if (this.paginationFlag) {
        return this.fullList
      }
      return slice(this.fullList, (this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize)
    },
    exportName(){
      return this.filterData.dateMethodDetail + this.timeList[this.filterData.dateMethod] + this.getStationInfo?.projectName
    },
    maxHeight(){
      return this.pageSize == 10 ? 650 : this.pageSize == 20 ? 650 : 650
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  watch: {
    tableKey(){
      // this.pageNo = 1
      // this.pageSize = 10
      // this.$emit("pageChange", {pageNo: 1, pageSize: 10})
      this.$nextTick(()=>{
        this.$refs.table.doLayout()
      })
    }
  },
  mounted(){
  },
  methods: {
    exportTableSpanMethod(tableObj) {
      if (this.tableSpanMethod) {
        return this.tableSpanMethod(tableObj, this.fullList)
      }
      return [1, 1]
    },
    tableRowClassName({row, rowIndex}) {
      row.rowIndex = rowIndex
    },
    spanMethod(tableObj) {
      if (this.tableSpanMethod) {
        return this.tableSpanMethod(tableObj, this.tableList)
      }
      return [1, 1]
    },
    handleSizeChange(newSize) {
      // this.pageSize = newSize
      // this.pageNo = 1
      this.$emit("pageChange", {pageNo: 1, pageSize: newSize})
    },
    handleCurrentChange(newPage) {
      // this.pageNo = newPage
      this.$emit("pageChange", {pageNo: newPage, pageSize: this.pageSize})
    },
    printJson() {
      this.$print(this.$refs.tableHidden)
    },
    handleExport(type) {
      const enerTypeText = !this.dateModesSpare[this.filterData.energyType] ? "" :
        this.dateModesSpare[this.filterData.energyType]
      let filename = this.filterData.dateMethodDetail + this.getStationInfo?.projectName
          + enerTypeText + this.filterData.name + "报表"
      if (type == "excel") {
        exportToExcel(filename)
      } else if (type == "pdf") {
        screenShotDomToPdf(this.$refs.tableHidden.$el, filename, {scale: 1.5})
      }
    }
  }
}
</script>
<style lang="less" scoped>
#hidden-table {
  display: inline-block;
}

.rankLayout {
  width: 100%;
  // height: 100%;
  // max-height: 850px;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  padding: 16px;
  overflow: hidden;
  border-radius: 8px;
  .top_title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    // border-bottom: 1px solid var(--border);
    // padding-bottom: 16px;

    .tTit {
      font-size: 18px;
      line-height: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
    }

    .oper {
      display: flex;
      align-items: center;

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
        color: var(--fontColorRegular) !important;
        margin-left: 16px;
        font-size: 14px;
        border: 1px solid var(--border) !important;
        background: var(--background1stLvContainer);
        border-radius: 4px;
        width: 32px;
        height: 32px;
        // line-height: 40px;
        text-align: center;
      }
    }
  }

  .tables {
    // height: calc(100% - 64px);
    height: 100%;
    // width: 100%;
    display: flex;
    flex: 1;
    flex-direction: column;
    overflow: hidden;

    .table-container {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    /deep/ .has-gutter {
      tr {
        font-weight: bold;
      }
    }
    .table-year{
      /deep/ .el-table {

        &__body-wrapper{
          // height: calc(100% - 168px) !important;
          overflow: auto;
        }
      }
    }

    /deep/ .el-table {

      &__body-wrapper{
        height: calc(100% - 113px) !important;
        overflow: auto;
      }

      .el-table__header{
        &-wrapper{
          background: var(--background2ndLvContainer);
        }
        background: var(--background2ndLvContainer);
      }
      margin-bottom: 16px;
      border: 1px solid var(--topologyBorder);

      td, th:not(.year-title) {
        border: none;
      }
      th.el-table__cell{
        .cell{
          text-align: center;
        }
      }
      td {
        .cell{
          justify-content: center;
        }
      }
    }

    /deep/ tr {
      height: 56px;
      line-height: 56px;
    }

    td.el-table__cell {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /deep/ .el-table__row--level-1 {
      td {
        background: var(--background2ndLvContainer) !important;
      }
    }
  }

  .tablePrint {
    display: inline-block;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
    width: 100%;
    // margin-top: 2000px;
    position: absolute;
    top: 2000px;

    /deep/ table {
      table-layout: auto !important;

      td, th:not(.year-title) {
        border: none;
      }
    }

    /deep/ .el-table__header-wrapper .el-table__header {
      width: 100% !important;
    }

    /deep/ .el-table__body-wrapper .el-table__body {
      width: 100% !important;
    }
  }
}

// #hidden-table {
//   display: none;
// }
// /deep/.el-table th.el-table__cell>.cell{
//     text-align: center;
//   }
</style>
<style lang="less">
.spec-title {
  // text-align: left !important;

  /deep/ .el-table th.el-table__cell > .cell {
    text-align: center;
  }
}

.year-title {
  text-align: center !important;

  th {
    border: 1px solid var(--border) !important;
  }

  .cell {
    text-align: center;
  }
}
</style>
