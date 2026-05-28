<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-select v-model="searchObj.triggerMode"  placeholder="请选择触发机制" clearable @change="searchClick">
          <el-option v-for="item in triggerMechanismList" :key="item.dictKey" :label="item.dictValue"
            :value="item.dictKey"></el-option>
        </el-select>
        <el-select v-model="searchObj.controlResult" placeholder="请选择指令下发结果" clearable @change="searchClick">
          <el-option v-for="item in distributeResultsList" :key="item.dictKey" :label="item.dictValue"
            :value="item.dictKey"></el-option>
        </el-select>
        <el-date-picker v-model="searchObj.dateList" type="datetimerange" @change="searchClick"
          range-separator="至" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" 
          start-placeholder="开始时间" end-placeholder="结束时间" />
        <el-input  v-model.trim="searchObj.domainStr" placeholder="请输入区域" clearable
          @input="searchClick" suffix-icon="el-icon-search"></el-input>
        <el-input v-model.trim="searchObj.breakerName" placeholder="请输入设备名称" clearable
          @input="searchClick" suffix-icon="el-icon-search"></el-input>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="序号" prop="index" width="100" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="设备名称" prop="breakerName" show-overflow-tooltip min-width="150"/>
          <el-table-column label="触发机制" prop="triggerModeDesc" show-overflow-tooltip min-width="100"/>
          <el-table-column label="类型" prop="controlTypeDesc" show-overflow-tooltip min-width="100">
            <template slot-scope="scope">
              <div :class="[scope.row.controlTypeDesc == '合闸' ? 'close' : 'open']">
                <svg-icon class-name="onOff"
                  :icon-class="scope.row.controlTypeDesc == '合闸' ? 'onoffred' : 'onoffgreen'"/>
                {{scope.row.controlTypeDesc}}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="区域" prop="domainStrDesc" show-overflow-tooltip min-width="200px"/>
          <el-table-column label="操作人" prop="operator" min-width="150" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.operator  }}
              <span v-if="scope.row.operatorTel">{{ "（" +  scope.row.operatorTel + "）"  }}</span>
            </template>
          </el-table-column>
          <el-table-column label="时间" prop="createTime" min-width="180" sortable="custom"/>
          <el-table-column label="指令下发结果" prop="controlResultDesc" min-width="100">
            <template slot-scope="scope">
              <div :class="[scope.row.controlResultDesc == '失败' ? 'defeat' : 'success']">
                {{scope.row.controlResultDesc}}
              </div>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo" 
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
      searchObj: {dateList: []},
      sortingFields: [
        {field: "createTime", order: "desc"}
      ],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      triggerMechanismList: [],
      distributeResultsList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  mounted() {
    this.triggerMechanism()
    this.distributeResults()
    this.loadControlRecordList()
  },
  methods: {
    triggerMechanism() {
      http(api.queryDictList, {dictCode: "trigger_mode"}).then(res => {
        this.triggerMechanismList = res
      })
    },
    distributeResults() {
      http(api.queryDictList, {dictCode: "distribute_results"}).then(res => {
        this.distributeResultsList = res
      })
    },
    changeSort({prop, order}) {
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.loadControlRecordList()
    },
    searchClick() {
      this.paginationData.pageNo = 1
      this.loadControlRecordList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.loadControlRecordList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.loadControlRecordList()
    },
    loadControlRecordList() {
      let obj = {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        ...this.paginationData,
        ...this.searchObj,
        startTime: this.searchObj.dateList ? this.searchObj.dateList[0] : null,
        endTime: this.searchObj.dateList ? this.searchObj.dateList[1] : null
      }
      delete obj.dateList
      http(api.controlRecordList, obj).then((res) => {
        this.tableList = res.records
        this.total = res.total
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
.el-input,.el-select{
  width: 240px;
  margin-right: 16px;
}
.el-date-editor--datetimerange.el-input__inner {
  margin-right: 16px;
}
::v-deep .cell{
  display: block !important;
  min-height: auto !important;
}
.open {
  display: flex;
  color: var(--themeColor);
  align-items: center;
}
.close {
  display: flex;
  color: var(--error);
  align-items: center;
}
.success,.defeat{
  width: 52px;
  height: 32px;
  font-size: 14px;
  text-align: center;
  line-height: 32px;
  border-radius: 8px;
  margin-top: 3px;
}
.success{
  color: var(--themeColor);
  background: var(--themeColorAlpha10Per);
  border: 1px solid var(--themeColorAlpha20Per);
}
.defeat{
  color: var(--error);
  background: var(--errorAlpha10Per);
  border: 1px solid var(--errorAlpha20Per);
}
.onOff {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}
</style>

