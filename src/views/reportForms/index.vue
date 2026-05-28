<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-date-picker v-model="searchObj.dateList" type="monthrange" @change="searchClick"
          range-separator="至" format="yyyy-MM" value-format="yyyy-MM" 
          start-placeholder="开始月份" end-placeholder="结束月份" />
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height">
          <el-table-column label="报告名称" prop="breakerName" show-overflow-tooltip min-width="150"/>
          <el-table-column label="报告类型" prop="controlType" show-overflow-tooltip min-width="100"/>
          <el-table-column label="生成时间" prop="domainStr" show-overflow-tooltip min-width="250px"/>
          <el-table-column label="统计周期" prop="operatorName" min-width="120"/>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button class="operation" type="text" @click="goDetail(scope.row)">
                <svg-icon icon-class="breakInfo" class-name="breakInfo"></svg-icon>详情
              </el-button>
              <el-button v-if="scope.row.status == 1" class="operation" type="text" 
                @click="dispatching('1', scope.row)">
                <svg-icon icon-class="order-wpg" class-name="breakInfo"></svg-icon>下载
              </el-button>
            </template>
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
import api from "api"
import http from "http"
import {DatePicker, Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"

export default {
  components: {
    elTable: Table,
    elDatePicker: DatePicker,
    elTableColumn: TableColumn
  },
  data() {
    return {
      searchObj: {
        dateList: []
      },
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  mounted() {
    this.sysAccountList()
  },
  methods: {
    goDetail(row) {
      console.log(row)
      this.$router.push({path: "/report-Detail", query: {
        workId: row.id,
        status: row.status
      }})
    },
    searchClick() {
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    sysAccountList() {
      let params = {
        projectId: this.getStationCode,
        ...this.searchObj,
        ...this.paginationData
      }
      http(api.eventWorkOrderList, params).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  ::v-deep .search {
    display: flex;
    align-items: center;
  }
}
::v-deep .cell{
  display: block !important;
  min-height: auto !important;
}
.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  .breakInfo{
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }

  &.el-button {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}
</style>

