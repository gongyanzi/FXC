<template>
  <div>
    <div class="la-name">
      <span>
        {{ isFiveMode
              ? '以下设备已有5个定时任务，无法保存新的定时任务。请在其他定时任务中删除设备后重试。'
              : '以下设备已在同一时刻有定时任务。确定使用新任务，并将设备从其他定时任务中删除？'
            }}
      </span>
    </div>

    <el-table ref="table" :data="tableList"
              class="fixed-height"
              width="100%"
              max-height="400"
    >
      <el-table-column label="设备名称" prop="breakerName" show-overflow-tooltip min-width="100">
        <template slot-scope="scope">
          {{ scope.row.breakerName }}
        </template>
      </el-table-column>
      <el-table-column label="任务名称" prop="timingName" show-overflow-tooltip min-width="100" v-if="!isFiveMode">
        <template slot-scope="scope">
          {{ scope.row.timingName }}
        </template>
      </el-table-column>
      <el-table-column label="执行周期" prop="timingWeeks" show-overflow-tooltip min-width="100" v-if="!isFiveMode">
        <template slot-scope="scope">
          {{ formatTimingWeeks(scope.row.timingWeeks) }}
        </template>
      </el-table-column>
      <el-table-column label="执行动作" prop="switchType" v-if="!isFiveMode">
        <template slot-scope="scope">
          {{ performAction(scope.row) }}
        </template>
      </el-table-column>
      <el-table-column label="区域" prop="cascadeName" show-overflow-tooltip min-width="100"/>
    </el-table>
<!--    <el-pagination background :current-page="paginationData.pageNo" :page-size="paginationData.pageSize"-->
<!--                   :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper"-->
<!--                   @size-change="handlePageSizeChange" @current-change="handleCurrentPageChange"/>-->
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {Table, TableColumn} from "element-ui"

export default {
  name: "prohibitList",
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    isShowCheckDeviceList: Boolean, //
    isShowDeviceList: Boolean, //
    isFiveMode: Boolean, //
    prohibitTableList: Array
  },
  data() {
    return {
      activeDate: "0",
      dateTypes: [
        {id: "0", label: "全部"},
        {id: "1", label: "已选择"}
      ],
      searchObj: {
        timingId: "",
        selected: 0
      },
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
      tableData: [],
      multipleSelection: [],
      isPageChanging: false // multipleSelection锁
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo", "getStationCode"]),
    isAnyDeviceListShow() {
      return this.isShowCheckDeviceList || this.isShowDeviceList
    }
  },
  mounted() {
    this.tableList = this.prohibitTableList || []
  },
  watch: {
    isAnyDeviceListShow: {
      handler(val) {
        if (val) {
          this.paginationData.pageNo = 1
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
      this.searchObj.selected = item.id
      this.getEquipmentList()
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    getEquipmentList() {
      http(api.queryBreakerList, {
        projectId: this.getStationCode,
        ...this.paginationData,
        ...this.searchObj
        // ...this.rowData
      }).then((res) => {
        this.tableList = res.records
        this.total = res.total
      })
    },
    handleCurrentPageChange(current) {
      this.isPageChanging = true
      this.paginationData.pageNo = current
      this.getEquipmentList()
    },
    handlePageSizeChange(pageSize) {
      this.isPageChanging = true
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    formatTimingWeeks(timingWeeks) {
      if (!timingWeeks) {
        return ""
      }

      const weekMap = {
        "1": "周一",
        "2": "周二",
        "3": "周三",
        "4": "周四",
        "5": "周五",
        "6": "周六",
        "7": "周日"
      }

      return timingWeeks.split(",").map(week => weekMap[week]).join("、")
    },
    performAction(row) {
      if (row.switchType === 0) {
        return "分闸 " + row.time
      } else {
        return "合闸 " + row.time
      }
    },
  }
}
</script>

<style lang="less" scoped>

.el-pagination {
  margin-top: 16px;
}

.la-name {
  margin-bottom: 10px;
  color: var(--fontColorTitle);
}

</style>
