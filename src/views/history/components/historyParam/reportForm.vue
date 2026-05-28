<template>
  <div class="router-con" v-loading="loading">
    <Warrp-temp>
      <template slot="table">
         <el-table :data="tableList" style="width: 100%" class="fixed-height" @sort-change="changeSort" >
          <el-table-column label="设备名称" prop="breakerName" min-width="150"></el-table-column>
          <el-table-column label="采集时间" prop="deviceTime" sortable="custom" min-width="180px"></el-table-column>
          <el-table-column min-width="200px" :label="item.name+ (item.unit?'(' +(item.unit) + ')':'')" 
          :prop="item.code" v-for="item in headerColumn" :key="item.name">
          </el-table-column>
        </el-table>
      </template>
       <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum" 
        @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    breakerCode: Object,
    chartTable: Number,
    datas: Object
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    datas: {
      deep: true,
      handler() {
        this.headerColumn = []
        this.tableList = []
        this.total = 0
        if( this.chartTable == 2){
          this.paginationData.pageNum = 1
          this.searchClick()
        }
      }
    },
    chartTable: {
      deep: true,
      handler() {
        this.headerColumn = []
        this.tableList = []
        this.total = 0
        if( this.chartTable == 2){
          this.paginationData.pageNum = 1
          this.searchClick()
        }
      }
    },
    breakerCode: {
      deep: true,
      handler() {
        this.headerColumn = []
        this.tableList = []
        this.total = 0
      }
    }
  },
  data() {
    return {
      loading: false,
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      group: [],
      dateList: [],
      checkList: [],
      controlType: "",
      tableList: [],
      headerColumn: [],
      isASC: false
    }
  },
  methods: {
    changeSort(val) {
      this.isASC = val.order == "ascending" ? true : false
      this.searchClick()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.searchClick()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.searchClick()
    },
    searchClick(){
      const params = {
        projectId: this.getStationCode,
        startTime: this.datas?.dateList[0],
        endTime: this.datas?.dateList[1],
        isASC: this.isASC,
        groupCodeList: this.datas?.checkList,
        breakerCode: this.breakerCode.breakerCode,
        ...this.paginationData
      }
      this.$emit("onsearchList", params)
      if(this.datas?.checkList.length){
        this.loadTableData(params)
      }
    },
    loadTableData(params) {
      this.loading = true
      this.headerColumn = []
      http(api.rawDataReport, params).then(res=>{
        this.loading = false
        if(res.list.length){
          for(let i in res.list[0].codeAndValue){
            this.headerColumn.push(res.list[0].codeAndValue[i])
          }
        }
        for(let i in res.list){
          for(let j in res.list[i].codeAndValue){
            res.list[i][res.list[i].codeAndValue[j].code] = res.list[i].codeAndValue[j].value
          }
        }
        this.tableList = res.list
        this.total = Number(res.total)
      })
    }
  }
}
</script>
<style lang="less" scoped>
.router-con{
  padding-top: 0 !important;
  border: none;
}
/deep/.is-checked{
  .el-checkbox__label{
    color: var(--themeColor) !important;   
  }
}
/deep/.el-table__body-wrapper{
  overflow: auto !important;
}

.customTable{
    border-radius: 8px;
    border: 1px solid var(--border);
    padding: 16px;
    margin-top: 8px;
    font-size: 14px;
    line-height: 14px;
    margin-bottom: 25px;
    .custom-header{
        display: flex;
        .custom-header-name{
            width: 25%;
            font-weight: bold;
            color: var(--fontColorTitle);
            padding-left: 32px;
            border-right: 1px solid var(--border);
            &:last-of-type{
                border: none;
            }
        }
    }
    .custom-body{
        display: flex;
         .custom-body-name{
            width: 25%;
            color: var(--fontColorTitle);
            padding-left: 32px;
            border-right: 1px solid var(--border);
            padding-top: 31px;
            display: flex;
            align-items: center;
            &:last-of-type{
                border: none;
            }
            .times{
                color: var(--fontColorSecondary);
                margin-left: 22px;
                font-weight: 100;
            }
        }
        .custom-name{
            display: flex;
            width: 4px;
            height: 4px;
            border: 2px solid;
            border-radius: 8px;
            margin-right: 4px;
        }
        .title0{
            color: var(--warn);
        }
        .title1{
            color: var(--decideButton);
        }
        .title2{
            color: var(--error);
        }

    }
    .weight-name{
        font-weight: bold;
    }
}
.chartLine{
  flex: 1;
}
</style>
