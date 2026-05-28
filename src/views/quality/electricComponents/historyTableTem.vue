<template>
  <div class="rankLayout">
    <div class="top_title">
      <div class="tTit">
        <span class="title">数据报表</span>
      </div>
      <div class="oper">
        <div class="operPrompt">
          <img class="operIcon" :src="$loadImg('/electric/operPrompt.png')"/>
          异常数据
        </div>
        <el-button v-if="tableList.length > 0" class="operItem" @click="printJson">
          <svg-icon icon-class="print" class-name="operIcon"/>
        </el-button>
        <el-dropdown v-if="tableList.length > 0" @command="handleExport">
          <el-button class="operItem">
            <svg-icon icon-class="export1" class-name="operIcon"/>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="excel">Excel</el-dropdown-item>
            <el-dropdown-item command="pdf">PDF</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
    <div class="tablesBox">
      <div class="tables">
        <div class="table-container">
          <el-table id="out-table" height="300px" class="fixed-height" :data="tableList" :span-method="spanMethod"
                    :header-row-style="{ background: '#F5F8FE' }" :key="tableKey" width="100%"
                    :header-cell-style="{ background: 'none', color: '#252631' }"
                    :cell-class-name="cellClassName">
            <slot name="tableItems"></slot>
            <slot name="itemBtn"></slot>
          </el-table>
        </div>
        <el-pagination :current-page="pageNo" :page-size="pageSize" :page-sizes="[10, 20, 50]" :total="total" background
                      layout="total,sizes,prev, pager, next, jumper" @current-change="handleCurrentChange"
                      @size-change="handleSizeChange"/>
      </div>

      <div class="tablesPrint">
        <el-table id="hidden-table" ref="tablesPrint" :data="tableListPrint">
          <slot name="tableItems"></slot>
          <slot name="itemBtn"></slot>
        </el-table>
      </div>
    </div>
  </div>
</template>
<script>
import {dropdown, dropdownItem, dropdownMenu, Table} from "element-ui"
import {slice} from "lodash"
import {screenShotDomToPdf} from "utils/exports"
import {mapGetters} from "vuex"
import {exportToExcel} from "../../energyMag/js/file-saver"

export default {
  name: "analysisTables",
  props: {
    powerParamType: Number,
    tableKey: {
      type: String,
      default: () => "tableKey"
    },
    fullList: Array,
    time: {}
    // time: {
    //   type: this.powerParamType == 3 ? Array : String
    // }
  },
  data() {
    return {
      pageNo: 1,
      pageSize: 10
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    total() {
      return (this.fullList || []).length
    },
    tableList() {
      return slice(this.fullList, (this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize)
    },
    tableListPrint() {
      return slice(this.fullList, (this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize)
    }
  },
  components: {
    elTable: Table,
    elDropdown: dropdown,
    elDropdownMenu: dropdownMenu,
    elDropdownItem: dropdownItem
  },
  methods: {
    cellClassName({row, columnIndex}) {
      if(columnIndex == 2 && row.current > 10){
        return "warning-cell"
      }else{
        return ""
      }
    },
    spanMethod() {
      return [1, 1]
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
    },
    printJson() {
      this.$print(this.$refs.tablesPrint)
    },
    handleExport(type) {
      let times = ""
      if(this.powerParamType <= 3){
        times = this.time[0] + "-" + this.time[1]
      }else{
        times = this.time
      }
      let typeName = this.powerParamType <= 3 ? "三相不平衡" : "谐波"
      if (type == "excel") {
        let str = `${times} ${this.getStationInfo.projectName}${typeName}`
        exportToExcel(str)
      } else if (type == "pdf") {
        let title = `${times} ${this.getStationInfo.projectName}${typeName}`
        screenShotDomToPdf(this.$refs.tablesPrint.$el, title, {scale: 1.5})
      }
    }
  }
}
</script>
<style lang="less" scoped>
#hidden-table{
  display: block;
}
.rankLayout {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 16px 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .top_title {
    width: 100%;
    height: 72px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .tTit {
      display: flex;
      align-items: center;

      .title {
        font-size: 18px;
        line-height: 72px;
        color: var(--fontColorTitle);
        font-weight: bold;
      }
    }

    .oper {
      display: flex;
      align-items: center;

      .operPrompt {
        line-height: 72px;
        color: var(--warn);
        display: flex;
        align-items: center;

        .operIcon {
          width: 20px;
          height: 20px;
          margin-right: 4px;
        }
      }

      .operItem {

        margin-left: 16px;
        font-size: 14px;
        width: 40px;
        height: 40px;

        .operIcon {
          width: 16px;
          height: 16px;
        }
      }
    }
  }

  .tablesBox{
    width: 100%;
    flex: 1;
    overflow: hidden;

    .tables {
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .table-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        margin-bottom: 16px;
      }

      /deep/ .el-table {
        margin-bottom: 16px;

        .el-table__row {
          .warning-cell{
            .cell{
              color: var(--warn) !important;
            }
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
      }

      // /deep/ .el-table__row--level-1 {
      //   td {
      //     background: var(--background2ndLvContainer) !important;
      //   }
      // }
    }

    .tablesPrint{
      margin-top: 1000px;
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
    }
  }
}
</style>
