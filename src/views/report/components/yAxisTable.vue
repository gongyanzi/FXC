<template>
  <div class="total_table">
    <div class="table_box">
      <el-table :data="tableData" class="fixed-height" height="100%" :span-method="cellMerge" v-loading="loading">
        <el-table-column label="区域" prop="domainPath" show-overflow-tooltip  min-width="150px"
        :formatter="formatTableItem"></el-table-column>
        <el-table-column label="监测设备" prop="domainName" show-overflow-tooltip  min-width="150px"
        :formatter="formatTableItem"></el-table-column>
        <el-table-column label="测点" min-width="150px" :formatter="formatTableItem"
        show-overflow-tooltip >
        <template slot-scope="scope">
          {{  scope.row.pointName}}{{ scope.row.pointUnit?"("+scope.row.pointUnit+")":"" }}
        </template>
      </el-table-column>
        <el-table-column v-for="(item,index) in filterDatas.maxMinValues" :label="item" min-width="150px"
        :key="index">
          <template slot-scope="scope">
              <div class="headerCenter" v-if="item=='最大值'">{{scope.row.maxValue ?? "--"}}</div>
              <div class="headerCenter" v-if="item=='最小值'">{{scope.row.minValue ?? "--"}}</div>
              <div class="headerCenter" v-if="item=='平均值'">{{scope.row.avgValue ?? "--"}}</div>
            </template>
      </el-table-column>
      <el-table-column v-for="(item,index) in tableColumnData" min-width="160px"  :formatter="formatTableItem"
       :key="index" :label="item" :prop="item" ></el-table-column>
    </el-table>
    </div>
    
    <el-pagination 
      class="pagination"
      :current-page="pageNum" :page-size="pageSize" :page-sizes="[10, 20, 50]"
      :total="total" background layout="total,sizes,prev, pager, next, jumper"
      @current-change="handleCurrentChange" @size-change="handleSizeChange"></el-pagination>
  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import http from "http"
import api from "api"

export default{
  props: {
    searchData: {
      type: Object,
      default: ()=>{}
    },
    filterDatas: {
      type: Object,
      default: ()=>{}
    }
  },
  data(){
    return {
      loading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      initData: [{
        num: 1,
        value: [{time: "2024-01-05 10:10:10", value: 1}],
        pointName: "Ua（V）",
        pointCode: "Ua",
        pointValue: 11,
        max: 2,
        min: 1,
        average: 1.5
      }],
      tableData: [],
      time: [],
      tableColumnData: [],
      orderIndexArr: []
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted(){
    this.initTableData()
    if(this.filterDatas?.name){
      this.loading = true
    }
  },
  watch: {
    // filterDatas: {
    //   deep: true,
    //   handler() {
    //     this.initTableData()
    //   }
    // },
    searchData: {
      deep: true,
      handler() {
        this.pageNum = 1
        this.initTableData()
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getOrderName(){
      this.orderIndexArr = []
      let orderObj = {}
      this.tableData.forEach((element, index)=>{
        element.rowIndex = index
        if(orderObj[element.domainName]){
          orderObj[element.domainName].push(index)
        }else{
          orderObj[element.domainName] = []
          orderObj[element.domainName].push(index)
        }
      })
      for(let k in orderObj){
        if(orderObj[k].length > 1){
          this.orderIndexArr.push(orderObj[k])
        }
      }
    },
    cellMerge({rowIndex, columnIndex}){
      if (columnIndex === 0) {
        for(let i in this.orderIndexArr){
          let element = this.orderIndexArr[i]
          for(let j in element){
            let item = element[j]
            if(rowIndex == item){
              if(j == 0){
                return {
                  rowspan: element.length,
                  colspan: 1
                }
              }else if(j != 0){
                return {
                  rowspan: 0,
                  colspan: 0
                }
              }
            }
          }
        }
      }
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNum = 1
      this.initTableData()
    },
    handleCurrentChange(newPage) {
      this.pageNum = newPage
      this.initTableData()
    },
    initTableData(){
      this.cancelRequest(api.pageList.url)
      if(this.filterDatas?.name){
        let params = {
          ...this.filterDatas,
          domain: this.searchData.domain,
          durtion: this.searchData.durtion,
          start: this.searchData.durtion == "1天" && this.searchData?.dateRange[0].length == 10 ? 
            this.searchData?.dateRange[0] + " 00:00:00" : this.searchData?.dateRange[0],
          end: this.searchData.durtion == "1天" && this.searchData?.dateRange[1].length == 10 ? 
            this.searchData?.dateRange[1] + " 00:00:00" : this.searchData?.dateRange[1],
          projectId: this.getStationCode,
          pageNum: this.pageNum,
          pageSize: this.pageSize
        }
        this.$emit("exportTable", params)
        http(api.pageList, params).then(res=>{
          this.loading = false
          this.total = res.total
          this.tableColumnData = res?.list[0]?.headers || []
          for(let i in res?.list[0]?.deviceList){
            for(let j in  res?.list[0]?.deviceList[i].pointList){
              res.list[0].deviceList[i][res.list[0].deviceList[i].pointList[j].time] =
               res.list[0].deviceList[i].pointList[j].pointValue
            }
          }
          this.tableData = res?.list[0]?.deviceList || []
          this.getOrderName()
        })
      }else{
        this.tableData = []
        this.tableColumnData = []
      }
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    }
  }
}
</script>
<style scoped lang="less">
@import "../style/index.less";
/deep/.cell {
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}
.headerCenter{
  text-align: left;
}
</style>
