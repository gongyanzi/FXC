<template>
  <div class="sysTable">
    <div class="top">
      <div class="top_title">
        <div class="tTit">数据报表<span>单位：kW·h</span></div>
        <div class="oper">
          <iwReportExportButton :size="[30, 30]" :api="'detailDataReportExport'"
            :filterData="reportData" :filename="filename"/>
        </div>
      </div>
      <div class="tables" id="pagetable">
        <el-table :data="tableList.slice((paginationData.pageNum-1)*(paginationData.pageSize),
        (paginationData.pageNum)*(paginationData.pageSize))"
        :class="tableList.length ? '' : 'nodates'" class="fixed-height" 
        style="width: 100%" height="250px" show-summary :summary-method="getSummaries" ref="table">
          <el-table-column :formatter="formatTableItem" min-width="150px" prop="domainName"
            show-overflow-tooltip label="区域" fixed="left"></el-table-column>
          <el-table-column min-width="200px" label="时间" prop="time"></el-table-column>
          <el-table-column :formatter="formatTableItem" v-for="item in columnHead" :key="item.type" :prop="item.type" 
          :label="item.name" min-width="120px"></el-table-column>
          <el-table-column :formatter="formatTableItem" label="小计" min-width="130px" prop="subtotal" fixed="right">
            <template slot-scope="scope">
              <div class="sum">{{ scope.row.subtotal ?? "--" }}</div>
            </template>
          </el-table-column>
        </el-table>
       <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
                       @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
                       layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import {Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import iwReportExportButton from "@/components/iw/iwReportExportButton.vue"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwReportExportButton
  },
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    },
    checkData: {
      type: Object
    }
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
      isShowDetailDrawer: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    filename(){
      let text = this.filterData.type == 0 ? "年" : this.filterData.type == 1 ? "月" : ""
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + text + "-" + this.timeData?.[1] + text
      let nodeName = this.checkData.domainName == this.getStationInfo.projectName ? "" : " " + this.checkData.domainName
      let name = times + this.getStationInfo.projectName + nodeName + " 分时段用电报表"
      return name
    },
    reportData(){
      return {...this.filterData, domainCodeList: [this.checkData.domainCode],
        ...this.paginationData, projectId: this.getStationCode}
    }
  },
  mounted () {
    this.searchList()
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
      this.cancelRequest(api.queryDaypartDataChartDetail.url)
      let params = {
        projectId: this.getStationCode,
        ...this.filterData,
        domainCodeList: [this.checkData.domainCode]
      }
      http(api.queryDaypartDataChartDetail, params).then(res=>{
        this.total = res.subVoList?.length ? res.subVoList?.length - 1 : 0
        this.columnHead = res.totalSubVoList
        this.tableList = []
        this.sumTotle = []
        if(res){
          res.subVoList.forEach(item=>{
            if(item.domainCode == "total"){
              this.sumTotle.push(item)
            }else{
              this.tableList.push(item)
            }
          })
        }
      })
      

    },
    objectOrder(obj) {
      let newkey = Object.keys(obj).sort()
      let newObj = {}
      for (let i = 0; i < newkey.length; i++) {
        newObj[newkey[i]] = obj[newkey[i]]
      }
      return newObj//返回排好序的新对象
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
