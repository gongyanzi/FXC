<template>
  <div>
    <div class="header-left">
      <el-select v-model="searchObj.result" clearable @change="energyTypeChange" placeholder="指令下发结果">
        <el-option v-for="item in energyOptions" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-input v-model="searchObj.breakerName" placeholder="设备名称" suffix-icon="el-icon-search"
                clearable @input="breakerNameSearch"></el-input>
      <el-date-picker v-model="searchObj.dateList" type="datetimerange" @change="searchClick"
                      range-separator="至" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss"
                      start-placeholder="开始时间" end-placeholder="结束时间"/>
    </div>
    <el-table ref="table" :data="tableList" class="fixed-height" width="100%" max-height="750">
      <el-table-column v-if="!isShowExecutionRecord" type="selection" min-width="55"/>
      <el-table-column label="设备" prop="breakerName" min-width="100">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.breakerName" slot="content"></div>
            <span class="overHiddlen">{{ scope.row.breakerName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="区域" prop="cascadeName">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.cascadeName" slot="content"></div>
            <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="操作时间" min-width="100">
        <template slot-scope="scope">
          <span>{{ formatDate(scope.row.time) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="指令下发结果" prop="result" min-width="100">
        <template slot-scope="scope">
          <span>{{ translatedResult(scope.row.result) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="失败原因" prop="reason" min-width="100"/>
    </el-table>
    <el-pagination background :current-page="paginationData.pageNo" :page-size="paginationData.pageSize"
                   :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper"
                   @size-change="handlePageSizeChange" @current-change="handleCurrentPageChange"/>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {DatePicker, DatePicker as elDatePicker, Table, TableColumn} from "element-ui"

export default {
  name: "executionRecord",
  components: {
    elDatePicker: DatePicker,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    isShowExecutionRecord: Boolean,
    isShowDeviceList: Boolean,
    rowData: Object
  },
  data() {
    return {
      activeDate: "1",
      dateTypes: [
        {id: "2", label: "全部"},
        {id: "1", label: "已选择"}
      ],
      searchObj: {dateList: []},
      energyOptions: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      tableList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableData: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo", "getStationCode"]),
    isAnyDeviceListShow() {
      return this.isShowExecutionRecord || this.isShowDeviceList
    }
  },
  mounted() {
  },
  watch: {
    isAnyDeviceListShow: {
      handler(val) {
        if (val) {
          this.paginationData.pageNo = 1
          this.loadLargeTypeEnergyList()
          this.getEquipmentList()
        }
      },
      immediate: true
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    changeDate(item) {
      this.activeDate = item.id
      this.$emit("changeDate", item.id)
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    // 获取用电类型下拉框数据
    loadLargeTypeEnergyList() {
      http(api.queryDictList, {dictCode: "timed_operate_result"}).then(res => this.energyOptions = res || [])
    },
    breakerLargeTypeChange(value) {
      this.searchObj.breakerLargeType = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    energyTypeChange(value) {
      this.searchObj.result = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    cascadeNameSearch(value) {
      this.searchObj.cascadeName = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    searchClick() {
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    breakerNameSearch(value) {
      this.searchObj.breakerName = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    getEquipmentList() {
      http(api.queryRecordList, {
        timingId: this.rowData.timingId,
        ...this.paginationData,
        ...this.searchObj,
        startTime: this.searchObj.dateList ? this.searchObj.dateList[0] : null,
        endTime: this.searchObj.dateList ? this.searchObj.dateList[1] : null
      }).then((res) => {
        this.tableList = res.records || []
        this.total = res.total
      })
    },
    handleCurrentPageChange(current) {
      this.paginationData.pageNo = current
      this.getEquipmentList()
    },
    handlePageSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    formatDate(dateString) {
      if (!dateString) return ''
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return dateString // 如果日期无效，返回原始值

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    },
    translatedResult(result) {
      if (result == '0') {
        return "成功"
      } else {
        return "失败"
      }
    }
  }
}
</script>

<style lang="less" scoped>
.header-left {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;

  .el-input {
    width: 200px;
  }

  .el-select {
    width: 200px;
  }
}

.el-pagination {
  margin-top: 16px;
}

.overHiddlen {
  cursor: pointer;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}

.date-types {
  margin-left: auto;
  display: flex;
  align-items: center;
  width: 240px;
  height: 34px;
  background: var(--timeSwitchBg);
  border-radius: 17px;
  border: 1px solid var(--border);
  // margin-left: auto;
  .type {
    width: 50%;
    height: 32px;
    line-height: 32px;
    text-align: center;
    border-radius: 17px;
    color: #C9CDD4;
    cursor: pointer;
    font-size: 14px;
    color: var(--fontColorRegular);
    font-weight: 400;
    box-sizing: border-box;

    &.active {
      background: var(--themeColor);
      color: #FFFFFF !important;
      box-shadow: inset 0px -1px 8px 0px rgba(255, 255, 255, 0.25);
    }
  }
}
</style>
