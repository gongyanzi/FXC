<template>
  <div class="danger-event">
    <div class="operation-row">
      <el-input v-model.trim="filter.breakerName" placeholder="请输入设备名称搜索" clearable/>
      <el-date-picker v-model="filter.dateRange" type="daterange" range-separator="至"
                      start-placeholder="开始日期" end-placeholder="结束日期"
                      clearable value-format="yyyy-MM-dd" :picker-options="{disabledDate}"/>
      <el-dropdown @command="exportToExcel">
        <el-button size="medium">
          <svg-icon icon-class="export1" class-name="export-icon"/>
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="0">当前页</el-dropdown-item>
          <el-dropdown-item command="1">全部</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <el-table :data="list" class="fixed-height">
      <el-table-column :index="indexAdd" label="序号" type="index" width="90px"/>
      <el-table-column label="报警类型" prop="eventType" width="150px"/>
      <el-table-column label="设备名称" prop="breakerName"/>
      <el-table-column label="告警数量" prop="warningNum" width="120px">
        <el-button slot-scope="{row}" class="operation" size="medium" type="text" @click="goToWarningRecords(row)">
          {{ row?.warningNum }}
        </el-button>
      </el-table-column>
      <el-table-column label="区域" prop="domainNameStr"/>
      <el-table-column label="开始时间" prop="startTime" width="170px"/>
      <el-table-column label="结束时间" prop="endTime" width="170px"/>
      <el-table-column label="报警说明" prop="eventContent"/>
    </el-table>
    <el-pagination background @current-change="handleCurrentChange" :current-page="page.pageNum"
                   :page-size="page.pageSize" :page-sizes="[10, 20, 50]" :total="total"
                   layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"/>
  </div>
</template>

<script>
import {DatePicker, Dropdown, DropdownItem, DropdownMenu, Table, TableColumn} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import http from "http"
import api from "api"
import {join} from "lodash"

export default {
  name: "dangerEvent",
  components: {
    elDropdown: Dropdown, elDropdownMenu: DropdownMenu, elDropdownItem: DropdownItem,
    elTable: Table,
    elTableColumn: TableColumn,
    ElDatePicker: DatePicker
  },
  data() {
    return {
      list: [],
      page: {
        pageSize: 10,
        pageNum: 1
      },
      total: 0,
      filter: {
        breakerName: "",
        dateRange: ""
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"])
  },
  mounted() {
    this.loadEvents()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    goToWarningRecords(dangerEvent) {
      this.$router.push({path: "/faultMag", query: {activeName: "1", warningIds: dangerEvent.warningIds}})
    },
    exportToExcel(exportType) {
      const {breakerName, dateRange} = this.filter
      const [startTime, endTime] = dateRange || []
      http(api.exportDangerEvents, {
        projectId: this.getStationCode,
        exportType, ...this.page,
        breakerName,
        startTime,
        endTime
      })
        .then(res => {
          const filename = this.getStationInfo.projectName + "危险用电报警表" + join(this.filter.dateRange, "-")
          const url = window.URL.createObjectURL(new Blob([res]))
          const link = document.createElement("a")
          link.href = url
          link.setAttribute("download", filename + ".xlsx")
          document.body.appendChild(link)
          link.click()
        })
    },
    disabledDate(date) {
      return date.getTime() > new Date().getTime()
    },
    loadEvents() {
      this.cancelRequest(api.queryDangerEvents.url)
      const {breakerName, dateRange} = this.filter
      const [startTime, endTime] = dateRange || []
      http(api.queryDangerEvents, {projectId: this.getStationCode, ...this.page, breakerName, startTime, endTime})
        .then(res => {
          this.total = res?.total || 0
          this.list = res.records || []
        })
    },
    indexAdd(index) {
      return index + 1 + this.page.pageSize * (this.page.pageNum - 1)
    },
    handleCurrentChange(current) {
      this.page.pageNum = current
      this.loadEvents()
    },
    handleSizeChange(pageSize) {
      this.page.pageSize = pageSize
      this.page.pageNum = 1
      this.loadEvents()
    }
  },
  watch: {
    filter: {
      deep: true,
      handler() {
        console.log("filter change", this.filter)
        this.loadEvents()
      }
    }
  }
}
</script>

<style scoped lang="less">
.danger-event {
  margin: 16px;
  border: 1px solid var(--border);
  flex: 1;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  padding: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .operation-row {
    display: flex;
    margin-bottom: 16px;
    justify-content: flex-end;

    .el-button {
      width: 40px;
      height: 40px;
      box-sizing: border-box;
    }

    .export-icon {
      width: 16px;
      height: 16px;
    }

    .el-input {
      width: auto;
    }

    & > div {
      margin-left: 16px;
    }
  }

  .el-pagination {
    margin-top: 16px;
  }
}

</style>
