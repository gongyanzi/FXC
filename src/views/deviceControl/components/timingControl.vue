<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-select v-model="searchObj.timingWeeks" placeholder="执行周期" clearable @change="searchClick">
          <el-option v-for="item in executionCycleList" :key="item.dictKey" :label="item.dictValue"
                     :value="item.dictKey"></el-option>
        </el-select>
        <el-select v-model="searchObj.switchType" placeholder="执行动作" clearable @change="searchClick">
          <el-option v-for="item in executionActionList" :key="item.dictKey" :label="item.dictValue"
                     :value="item.dictKey"></el-option>
        </el-select>
        <el-select v-model="searchObj.state" placeholder="状态" clearable @change="searchClick">
          <el-option v-for="item in excutionStatusList" :key="item.dictKey" :label="item.dictValue"
                     :value="item.dictKey"></el-option>
        </el-select>
        <el-input v-model.trim="searchObj.timingName" placeholder="任务名称" clearable
                  @input="searchClick" suffix-icon="el-icon-search"></el-input>
        <el-input v-model.trim="searchObj.breakerName" placeholder="设备名称" clearable
                  @input="searchClick" suffix-icon="el-icon-search"></el-input>
        <el-button type="primary" icon="el-icon-plus" @click="addTask({add:'add'})"
                   style="margin-left: auto">新增定时任务
        </el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height">
          <el-table-column label="任务名称" prop="timingName" show-overflow-tooltip min-width="150"/>
          <el-table-column label="执行动作" prop="switchType" show-overflow-tooltip min-width="150">
            <template slot-scope="scope">
              {{ performAction(scope.row) }}
            </template>
          </el-table-column>
          <el-table-column label="执行周期" prop="timingWeeks" show-overflow-tooltip min-width="150">
            <template slot-scope="scope">
              {{ formatTimingWeeks(scope.row.timingWeeks) }}
            </template>
          </el-table-column>
          <el-table-column label="设备" prop="breakerName" show-overflow-tooltip min-width="150">
            <template slot-scope="scope">
              <svg-icon icon-class="searchIcon" class="searchIcon"/>
              <span class="breaker-name" @click="checkDeviceList(scope.row)">查看</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" prop="state" show-overflow-tooltip min-width="150">
            <template slot-scope="scope">
              <el-switch
                  v-model="scope.row.state"
                  @change="toggleState(scope.row, $event)"
                  active-text="启用"
                  inactive-text="禁用"
                  :active-value="0"
                  :inactive-value="1">
              </el-switch>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="130">
            <template slot-scope="scope">
              <el-button class="operation" type="text" @click="openExecutionRecord(scope.row)">
                <svg-icon icon-class="breakInfo" class-name="breakInfo"></svg-icon>
                执行记录
              </el-button>
              <el-button class="operation" type="text" @click="addTask(scope.row)">
                <svg-icon icon-class="edit" class-name="breakInfo"></svg-icon>
                编辑
              </el-button>
              <el-button class="operation" type="text" @click="deleteTask(scope.row)">
                <svg-icon icon-class="del" class-name="breakInfo"></svg-icon>
                删除
              </el-button>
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
    <iwDrawer :visible.sync="isShowTimingTask" size="30%" @close="isShowTimingTask = false"
              :title="isEdit ? '编辑定时任务' : '新增定时任务'">
      <timingTaskDrawer ref="timingTaskDrawer"
                        v-if="isShowTimingTask"
                        :rowData="rowData"
                        :isEdit="isEdit"
                        @close-drawer="closeDrawer"
                        @refreshTableList="refreshTableList"/>
      <template slot="footer">
        <el-button type="info" @click="handleDrawerClose">取消</el-button>
        <el-button type="primary" @click="confirmDispatchWork">确定</el-button>
      </template>
    </iwDrawer>
    <iwDrawer :visible.sync="isShowCheckDeviceList" :title="rowData.timingName" size="50%"
              @close="isShowCheckDeviceList = false">
      <deviceList ref="deviceList" v-if="isShowCheckDeviceList" :isShowCheckDeviceList="isShowCheckDeviceList"
                  :rowData="rowData"/>
    </iwDrawer>
    <iwDrawer :visible.sync="isShowExecutionRecord" :title="rowData.timingName" size="50%"
              @close="isShowExecutionRecord = false">
      <executionRecord ref="executionRecord" v-if="isShowExecutionRecord" :isShowExecutionRecord="isShowExecutionRecord"
                       :rowData="rowData"/>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import iwDrawer from "components/iw/iwDrawer.vue"
import timingTaskDrawer from "./timingTaskDrawer.vue"
import deviceList from "./deviceList.vue"
import executionRecord from "./executionRecord.vue"

export default {
  name: "timingControl",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwDrawer,
    timingTaskDrawer,
    deviceList,
    executionRecord
  },
  data() {
    return {
      executionCycleList: [],
      executionActionList: [],
      excutionStatusList: [],
      isShowTimingTask: false,
      isShowCheckDeviceList: false,
      isShowExecutionRecord: false,
      isEdit: false,
      rowData: {},
      searchObj: {
        timingWeeks: [],
        switchType: "",
        state: "",
        timingName: "",
        breakerName: ""
        // timingId: "",
        // selected: 0
      },
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.getExecutionCycle()
    this.getExecutionAction()
    this.getExcutionStatus()
    this.sysAccountList()
  },
  methods: {
    // 执行周期
    getExecutionCycle() {
      http(api.queryDictList, {dictCode: "control_date"}).then(res => this.executionCycleList = res || [])
    },
    // 执行动作
    getExecutionAction() {
      http(api.queryDictList, {dictCode: "control_type"}).then(res => this.executionActionList = res || [])
    },
    // 状态
    getExcutionStatus() {
      http(api.queryDictList, {dictCode: "control_state"}).then(res => this.excutionStatusList = res || [])
    },
    // 查看设备列表
    checkDeviceList(row) {
      this.rowData = row
      this.rowData.see = "see"
      this.isShowCheckDeviceList = true
    },
    // 新增、编辑定时任务
    addTask(row) {
      if (row.add === "add") {
        this.isEdit = false
        this.rowData = row
      } else {
        this.loading = true
        http(api.queryDetail, {
          timingId: row.timingId,
          state: row.state
        }).then(res => {
          this.rowData = res || {}
          this.isEdit = true
          this.loading = false
        }).catch((error) => {
          this.$message.error("获取任务详情失败")
          this.loading = false
        })
      }
      this.isShowTimingTask = true
    },
    confirmDispatchWork() {
      this.$refs.timingTaskDrawer.confirmDispatch()
    },
    // 打开执行记录
    openExecutionRecord(row) {
      this.rowData = row
      this.isShowExecutionRecord = true
    },
    // 删除定时任务
    deleteTask(row) {
      this.$confirm("确定删除该定时任务吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.delTask, {timingId: row.timingId}).then(() => {
          this.$message.success("操作成功")
          this.sysAccountList()
        })
      })
    },
    searchClick() {
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    sysAccountList() {
      let buildParams = {
        projectId: this.getStationCode,
        ...this.paginationData,
        ...this.searchObj
      }
      // http(api.queryBreakerList, buildParams).then((res) => {
      http(api.queryTaskList, buildParams).then((res) => {
        this.tableList = res.records || []
        this.total = res.total
      })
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

      // 按数字顺序排序（1-7）
      return timingWeeks.split(",")
        .sort((a, b) => parseInt(a) - parseInt(b))
        .map(week => weekMap[week])
        .join("、")
    },
    performAction(row) {
      if (row.switchType === 0) {
        return "分闸 " + row.time
      } else {
        return "合闸 " + row.time
      }
      // {{ scope.row.switchType === 0 ? '分闸' : '合闸' }}
    },
    refreshTableList() {
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    closeDrawer() {
      // 通知子组件清除编辑状态
      if (this.$refs.timingTaskDrawer) {
        this.$refs.timingTaskDrawer.resetForm()
      }

      this.rowData = {} // 清除编辑数据
      this.isEdit = false // 重置编辑状态
      this.isShowTimingTask = false // 关闭抽屉

      console.log("抽屉已关闭，编辑状态已清除")
    },

    // 处理抽屉关闭事件
    handleDrawerClose() {
      this.closeDrawer()
    },
    handleSwitchChange(row) {
      // 处理开关状态变化
      const newState = row.state === 0 ? 1 : 0
      // 这里可以添加API调用来更新状态
      console.log(`切换任务 ${row.timingId} 状态: ${row.state} -> ${newState}`)
    },
    async toggleState(row) {
      try {

        await http(api.ableState, {
          timingId: row.timingId,
          state: row.state
        })
        await this.sysAccountList()

        this.$message.success("修改成功")
      } catch (error) {
        this.$message.error("修改失败")
        console.error("修改失败:", error)
      }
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

.el-input, .el-select {
  width: 240px;
  margin-right: 16px;
}

.el-date-editor--datetimerange.el-input__inner {
  margin-right: 16px;
}

::v-deep .cell {
  display: block !important;
  min-height: auto !important;
}

.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;

  .breakInfo {
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }

  &.el-button {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}

.breaker-name, .searchIcon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
  color: var(--themeColor);
  cursor: pointer;
}
</style>
