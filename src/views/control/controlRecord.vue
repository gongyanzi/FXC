<template>
  <div class="router-con">
    <div class="box">
      <div>
        <iw-input-with-select class="input-with-select" v-model="searchObj" :options="openCloseList" 
        input-placeholder="请输入设备名称" select-placeholder="请选择" clearable :max-length="30" 
        suffix-icon="none" prefix-icon="el-icon-search" @change="searchClicks" />
        <el-date-picker class="input-with-select" type="daterange" @input="searchClicks" v-model="dateList" 
        range-separator="至" style="width: 100%;" format="yyyy-MM-dd" value-format="yyyy-MM-dd" 
        start-placeholder="开始时间" end-placeholder="结束时间" />
      </div>
      <div class="tableBox">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
         <el-table-column label="序号" prop="index" width="100" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="操作时间" prop="controlTime" sortable="custom"></el-table-column>
          <el-table-column label="设备名称" prop="breakerName"></el-table-column>
          <el-table-column label="类型">
            <template slot-scope="scope">
              <div class="openclose">
                <div class="close" v-if="scope.row.controlType == 1">
                  <svg-icon icon-class="on-off-red" class-name="onOff" />
                  合闸
                </div>
                <div class="open" v-if="scope.row.controlType == 0">
                  <svg-icon icon-class="on-off-green" class-name="onOff" />
                  分闸
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="区域" prop="domainStr" show-overflow-tooltip></el-table-column>
        </el-table>
        <div class="paginationBox">
          <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum" 
          @size-change="handleSizeChange" :page-size="paginationData.pageSize" 
          :page-sizes="[10, 20, 50]" layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import {DatePicker, Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import iwInputWithSelect from "components/iw/iwInputWithSelect.vue"


export default {
  components: {
    iwInputWithSelect,
    elTable: Table,
    elDatePicker: DatePicker,
    elTableColumn: TableColumn
  },
  data() {
    return {
      searchObj: {
        input: "",
        select: ""
      },
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      dateList: [],
      openCloseList: [
        {
          label: "分闸",
          value: "0"
        },
        {
          label: "合闸",
          value: "1"
        }
      ]
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  created() {
  },
  mounted() {
    this.searchClick()
  },
  watch: {},
  methods: {
    changeSort(val) {
      this.searchObj.orderByColumn = "controlTime"
      if (val.order == "ascending") {
        this.searchObj.isAsc = "asc"
      } else {
        this.searchObj.isAsc = "desc"
      }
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
    searchClicks(){
      this.paginationData.pageNum = 1
      this.searchClick()
    },
    //控制日志列表
    searchClick() {
      let obj = {
        ...this.paginationData,
        breakerName: this.searchObj.input,
        controlType: this.searchObj.select,
        projectId: this.getStationCode,
        ...this.searchObj,
        controlTimeStart: this.dateList?.[0] ? this.dateList?.[0] + " 00:00:00" : "",
        controlTimeEnd: this.dateList?.[1] ? this.dateList?.[1] + " 23:59:59" : ""
      }
      http(api.queryLockEventLogPage, obj).then((res) => {
        for (let i in res.records) {
          res.records[i].index = Number(i) + 1
        }
        this.tableList = res.records
        this.total = res.total
      })
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px 16px 0;
  width: auto;
  height: calc(100% - 32px);
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;

  .box {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .tableBox {
      width: 100%;
      flex: 1;
      display: flex;
      flex-direction: column;
      margin-top: 16px;
      overflow: hidden;
    }
    .paginationBox {
      margin: 16px 0;
    }
  }
}

/deep/ .el-select {
  width: 110px !important;
}

.filter-form {
  display: flex;
  flex-direction: column;
}

.input-with-select {
  width: 312px !important;
  height: 40px;
  margin-right: 16px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

/deep/ td {
  padding: 7px 0 !important;
}

.screens {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 11px 12px;
  border-radius: 4px;
  border: 1px solid var(--border);
  cursor: pointer;

  .screen {
    width: 16px;
    height: 16px;
  }
}

.openclose {
  .open {
    display: flex;
    color: #00d8c3;
    align-items: center;
  }

  .close {
    display: flex;
    color: var(--error);
    align-items: center;
  }

  .onOff {
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }
}
</style>
