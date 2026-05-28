<template>
  <div class="total_table">
    <div class="table_box">
      <el-table :data="tableData"  class="fixed-height"
        :header-cell-style="{'text-align':'center'}" v-loading="loading">
        <el-table-column label="序号" prop="index" width="100">
            <template slot-scope="scope">
              {{ scope.$index + 1 + (pageNum - 1) * pageSize }}
            </template>
          </el-table-column>
        <el-table-column label="时间" prop="time" min-width="180"></el-table-column>
        <el-table-column v-for="(item,index) in tableColumnData" show-overflow-tooltip :label="item.domainPath"
        :key="index"  :formatter="formatTableItem" min-width="150px">
            <template slot="header" >
              <div class="headerCenter">
                <IwTooltip :content="item.domainPath" placement="top-start">
                {{ item.domainPath }}
                </IwTooltip>
              </div>
            </template>
          <el-table-column v-for="(deviceItem,i) in item.children" show-overflow-tooltip :label="deviceItem.deviceName"
          :key="i"  :formatter="formatTableItem" min-width="150px">
            <template slot="header" >
              <div class="headerCenter">{{ deviceItem.deviceName }}</div>
            </template>
            <el-table-column v-for="(t,pointI) in deviceItem.pointList" show-overflow-tooltip  
            :label="t.pointName+(t.pointUnit?'('+t.pointUnit+')':'')" min-width="180px"
            :key="pointI" :prop="t.pointProp" :formatter="formatTableItem"></el-table-column>
          </el-table-column>
        </el-table-column>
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
import IwTooltip from "components/iw/iwTooltip"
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
      pageSize: 10,
      pageNum: 1,
      total: 0,
      initData: [],
      tableData: [],
      tableColumnData: []
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    IwTooltip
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
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNum = 1
      this.getColumnData()
      this.initTableData()
    },
    handleCurrentChange(newPage) {
      this.pageNum = newPage
      this.getColumnData()
      this.initTableData()
    },
    initTableData(){
      this.tableData = []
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
          this.initData = res?.list || []
          this.getColumnData()
          let formatTable = res?.list.map( item => {
            let deviceInfo = item?.deviceList?.map( t => {
              let pointData = t?.pointList?.map(point => {
                let data = {}
                data[t.domainCode + "-" + point.pointCode] = point.pointValue
                return data
              })
              pointData?.map(pointKey => {
                for (let key in pointKey){
                  t[key] = pointKey[key]
                }
              })
              return t
            } )
            let data = JSON.parse(JSON.stringify(item))
            deviceInfo?.map( info => {
              data = {...data, ...info}
            } )
            return data
          })
          this.$nextTick(()=>{
            this.tableData = formatTable
          })
        })
      }else{
        this.tableDat = []
        this.initData = []
        this.tableColumnData = []
      }
    },
    getColumnData(){
      //需要返设备code以对应唯一prop xxx-1
      let tableColumnData = []
      this.tableColumnData = []
      this.initData?.map( item => {
        let val = item?.deviceList?.map( t => {
          let pointList = t.pointList?.map(point => {
            point["pointProp"] = t.domainCode + "-" + point.pointCode
            return point
          })
          return {deviceName: t.breakerName, domainCode: t.domainCode, pointList: pointList, domainPath: t.domainPath}
        })
        tableColumnData.push(...val)
      })
      //加去重
      let map = new Map()
      for (let item of tableColumnData) {
        if (!map.has(item.domainCode)) {
          map.set(item.domainCode, item)
        }
      }
      this.$nextTick(()=>{
        let tableColumnData = [...map.values()]
        // console.log(this.tableColumnData)
        this.tableColumnData = Object.values(this.groupBy(tableColumnData))
        console.log(this.tableColumnData)

      })
    },
    groupBy(arr){
      let result = []
      arr.forEach((item) => {
        let {domainPath} = item
        if (!result[domainPath]) {
          result[domainPath] = {
            domainPath,
            children: []
          }
        }
        result[domainPath].children.push( item)
      })
      return result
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
  width: 100%;
}
</style>
