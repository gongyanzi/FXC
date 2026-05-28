<template>
  <div class="wrap_warning">
    <div class="header-left">
      <el-tabs class="tabs" v-model="activeName" @tab-click="changeActiveName">
        <el-tab-pane label="未解除" name="0"></el-tab-pane>
        <el-tab-pane label="已解除" name="1"></el-tab-pane>
      </el-tabs>
    </div>
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <div class="filter-form-wrapper">
            <el-select v-model="filters.communicationType" placeholder="请选择类型" clearable 
              collapse-tags filterable @change="handleChange">
              <el-option v-for="option in typeArray" :key="option.dictKey" :label="option.dictValue" 
                :value="option.dictKey"/>
            </el-select>
            <el-input class="input-normal" v-model.trim="filters.breakerPath" clearable maxlength="50"
              placeholder="请输入区域" suffix-icon="el-icon-search" @input="breakerPathSearch"/>
            <el-date-picker v-model="filters.timeRange" type="datetimerange" value-format="yyyy-MM-dd HH:mm:ss"
              format="yyyy-MM-dd HH:mm:ss" @change="handleTimeRange" style="margin-left: 10px;"
              range-separator="至" end-placeholder="结束时间" start-placeholder="开始时间" />
            <el-input class="input-normal" v-model.trim="filters.breakerName" clearable maxlength="30"
              placeholder="请输入设备名称" suffix-icon="el-icon-search" @input="breakerNameSearch"/>
            <el-button v-if="activeName == 0" icon="el-icon-download" @click="exportToExcel"
              style="margin-left: auto; padding: 12px; border-radius: 8px;"></el-button>
          </div>
        </template>
        <template slot="table">
          <el-table ref="table" :data="tableList" class="scrollWarrp fixed-height" @sort-change="changeSort"
            max-height="600">
            <el-table-column :index="indexAdd" label="序号" type="index" width="90px"/>
            <el-table-column label="设备名称" prop="breakerName" width="150">
              <template slot-scope="scope">
                <el-tooltip v-tipsDisplay placement="top">
                  <div style="max-width:480px" v-html="scope.row.breakerName" slot="content" ></div>
                  <span class="overHiddlen">{{ scope.row.breakerName }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column label="类型" prop="communicationTypeDesc" width="120"/>
            <el-table-column label="发生时间" prop="occurTime" sortable width="250" :formatter="formatTableItem"/>
            <el-table-column v-if="activeName == 1" label="解除时间" prop="relieveTime" sortable 
              width="250px" :formatter="formatTableItem"/>
            <el-table-column label="持续时间" prop="sustainTime" width="250px" :formatter="formatTableItem"/>
            <el-table-column label="区域" prop="breakerPath">
              <template slot-scope="scope">
                <el-tooltip v-tipsDisplay placement="top">
                  <div style="max-width:480px" v-html="scope.row.breakerPath" slot="content" ></div>
                  <span class="overHiddlen">{{ scope.row.breakerPath }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination :current-page="paginationData.pageNo" :page-size="paginationData.pageSize" 
            :page-sizes="[10, 20, 50]" :total="total" background layout="total,sizes,prev, pager, next, jumper"
            @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
        </template>
      </Warrp-temp>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn, TabPane, Tabs, DatePicker} from "element-ui"

export default {
  name: "errorWarning",
  components: {
    elTabs: Tabs,
    elTable: Table,
    elTabPane: TabPane,
    elTableColumn: TableColumn, 
    elDatePicker: DatePicker
  },
  data() {
    return {
      activeName: 0,
      filters: {},
      typeArray: [],
      tableList: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"])
  },
  watch: {
    activeName() {
      this.paginationData.pageNo = 1
      this.getListData()
    }
  },
  mounted() {
    this.getCommunicationStatus()
  },
  methods: {
    // 获取通讯状态下拉框数据
    getCommunicationStatus() {
      http(api.queryDictList, {dictCode: "communication_type"}).then(res => this.typeArray = res)
    },
    // 排序
    changeSort({prop, order}) {
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.getListData()
    },
    alertSuccess(msg) {
      this.$message({type: "success", message: msg + "成功"})
    },
    indexAdd(index) {
      return index + 1 + this.paginationData.pageSize * (this.paginationData.pageNo - 1)
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    // 切换未/已解除
    changeActiveName({name}) {
      this.activeName = name
      this.paginationData.pageNo = 1
      this.getListData()
    },
    // 获取列表
    getListData() {
      if (this.activeName == 0) {
        this.sortingFields = [
          {
            field: "occurTime",
            order: "desc"
          }
        ]
      }else{
        this.sortingFields = [
          {
            field: "relieveTime",
            order: "desc"
          }
        ]
      }
      let params = {
        projectId: this.getStationCode,
        isRelieve: Number(this.activeName),
        sortingFields: this.sortingFields,
        ...this.filters,
        ...this.paginationData
      }
      http(api.communicationList, params)
        .then((res) => {
          this.total = res.total
          this.tableList = res.records
        })
        .catch(() => {
          this.total = 0
          this.tableList = []
        })
    },
    breakerNameSearch(value) {
      this.filters.breakerName = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    breakerPathSearch(value) {
      this.filters.breakerPath = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    handleChange(value) {
      this.filters.communicationType = value
      this.paginationData.pageNo = 1
      this.getListData()
    },
    handleTimeRange(value) {
      if (value == null) {
        this.filters.startTime = ""
        this.filters.endTime = ""
        this.paginationData.pageNo = 1
        this.getListData()
        return
      }else{
        this.filters.startTime = value[0]
        this.filters.endTime = value[1]
        this.paginationData.pageNo = 1
        this.getListData()
      }
    },
    handleCurrentChange(current) {
      this.paginationData.pageNo = current
      this.getListData()
    },
    handleSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getListData()
    },
    // 导出
    exportToExcel() {
      let params = {
        projectId: this.getStationCode,
        isRelieve: Number(this.activeName),
        sortingFields: this.sortingFields,
        ...this.filters,
        ...this.paginationData
      }
      http(api.communicationExport, params).then((res) => {
        let str = this.getStationInfo.projectName + "通讯异常"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".zip")
        document.body.appendChild(link)
        link.click()
      })
    }
  }
}
</script>

<style lang="less" scoped>
.wrap_warning {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.router-con {
  margin: 16px;
  width: auto;
  overflow: auto;
  border-radius: 24px;
}
.header-left {
  padding: 0 16px;
  margin-bottom: -3px;
}
::v-deep .el-tabs__item {
  font-size: 16px;
}
.filter-form-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
}
.el-input {
  width: 250px;
  margin-left: 10px;
}
.el-select {
  width: 250px;
}
::v-deep .el-button {
  margin-left: 12px;
  padding: 12px !important;
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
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
</style>
