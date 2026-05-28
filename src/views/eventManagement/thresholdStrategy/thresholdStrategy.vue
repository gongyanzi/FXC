<template>
  <div class="thresholdStrategy-content">
    <div class="header-left">
      <el-select v-model="searchObj.strategyLevel" clearable @change="alarmLevelChange" placeholder="报警级别">
        <el-option v-for="item in alarmLevel" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-select v-model="searchObj.strategyType" clearable @change="alarmTypeChange" placeholder="报警类型">
        <el-option v-for="item in alarmType" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-select v-model="searchObj.strategyReason" clearable @change="alarmReasonChange" placeholder="报警原因">
        <el-option v-for="item in alarmReason" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-input v-model="searchObj.strategyName" placeholder="策略名称" suffix-icon="el-icon-search"
        clearable @input="strategyNameSearch"></el-input>
      <el-tooltip content="报警原因" placement="top">
        <el-button icon="el-icon-setting" @click="openAlarmReasonDialog"
          style="padding: 12px; margin-left: auto; border-radius: 8px;"/>
      </el-tooltip>
      <el-button type="primary" icon="el-icon-plus"  @click="addStrategy"
        style="margin-left: 0 !important; border-radius: 8px;">新增策略</el-button>
    </div>
    <el-table ref="table" :data="tableList" @sort-change="changeSort" class="fixed-height" max-height="648">
      <el-table-column label="序号" type="index" width="60"/>
      <el-table-column label="策略名称" prop="strategyName" min-width="80" show-overflow-tooltip/>
      <el-table-column label="报警类型" prop="strategyType"/>
      <el-table-column label="报警原因" prop="strategyReason" show-overflow-tooltip/>
      <el-table-column label="报警级别" prop="strategyLevelName" width="110">
        <template slot-scope="scope">
          <div v-if="scope.row.strategyLevelName === '高'" class="red">{{ scope.row.strategyLevelName }}</div>
          <div v-else-if="scope.row.strategyLevelName === '中'" class="origin">{{ scope.row.strategyLevelName }}</div>
          <div v-else-if="scope.row.strategyLevelName === '低'" class="blue">{{ scope.row.strategyLevelName }}</div>
          <div v-else>--</div>
        </template>
      </el-table-column>
      <el-table-column label="设备" prop="breakerName" width="100">
        <template slot-scope="scope">
          <svg-icon icon-class="searchIcon" class="searchIcon" />
          <span class="breaker-name" @click="openBreakerDetail(scope.row)">查看</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" prop="createBy"/>
      <el-table-column label="创建时间" prop="createTime" :formatter="formatTableItem" width="200" sortable/>
      <el-table-column label="更新人" prop="updateBy"/>
      <el-table-column label="更新时间" prop="updateTime" :formatter="formatTableItem" width="200" sortable/>
      <el-table-column label="状态" width="100">
        <template slot-scope="scope">
          <el-switch :value="scope.row.status" @change="(status) => changeStrategyFlag(status, scope.row)"
          active-text="启用" inactive-text="禁用" :active-value="0" :inactive-value="1">
          </el-switch>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" class-name="operationTable">
        <template slot-scope="scope">
            <el-button class="operation" type="text" @click="editStrategy(scope.row)">
              <i class="el-icon-edit" style="margin-right: 5px;"></i>编辑
            </el-button>
            <el-button class="operation" size="small" type="text" @click="delStrategy(scope.row)">
              <i class="el-icon-delete" style="margin-right: 5px;"></i>删除
            </el-button>
         
        </template>
      </el-table-column>
    </el-table>
    <el-pagination background :current-page="paginationData.pageNo" :page-size="paginationData.pageSize"
        :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper" 
      @size-change="handlePageSizeChange" @current-change="handleCurrentPageChange"/>
    <alarmReason :visible.sync="alarmReasonDialogVisible" :equipmentRow="equipmentRow" @close="alarmReasonCancel"/>
    <equipmentDetails :visible="equipmentDetailsVisible" :equipmentRow="equipmentRow" @close="equipmentDetailsCancel"/>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn, Tooltip} from "element-ui"
import alarmReason from "./common/alarmReason.vue"
import equipmentDetails from "./common/equipmentDetails.vue"

export default {
  name: "thresholdStrategy",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elTooltip: Tooltip,
    alarmReason,
    equipmentDetails
  },
  data() {
    return {
      searchObj: {},
      alarmLevel: [],
      alarmType: [],
      alarmReason: [],
      sortingFields: [
        {
          field: "updateTime",
          order: "desc"
        }
      ],
      tableList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      equipmentRow: {},
      alarmReasonDialogVisible: false,
      equipmentDetailsVisible: false
    }
  },
  mounted() {
    this.getAlarmLevel()
    this.getAlarmType()
    this.getAlarmReason()
    this.thresholdStrategyList()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    // 获取报警级别下拉列表
    getAlarmLevel() {
      http(api.queryDictList, {dictCode: "strategy_level"}).then(res => this.alarmLevel = res)
    },
    // 获取报警类型下拉列表
    getAlarmType() {
      http(api.queryDictList, {dictCode: "strategy_type"}).then(res => this.alarmType = res)
    },
    // 获取报警原因下拉列表 
    getAlarmReason() {
      http(api.queryDictList, {dictCode: "strategy_reason"}).then(res => this.alarmReason = res)
    },
    alarmLevelChange(value){
      this.searchObj.strategyLevel = value
      this.paginationData.pageNo = 1
      this.thresholdStrategyList()
    },
    alarmTypeChange(value){
      this.searchObj.strategyType = value
      this.paginationData.pageNo = 1
      this.thresholdStrategyList()
    },
    alarmReasonChange(value){
      this.searchObj.strategyReason = value
      this.paginationData.pageNo = 1
      this.thresholdStrategyList()
    },
    strategyNameSearch(value){
      this.searchObj.strategyName = value
      this.paginationData.pageNo = 1
      this.thresholdStrategyList()
    },
    changeStrategyFlag(e, item) {
      const strategyFlag = Number(!e)
      // const action = !strategyFlag ? "禁用" : "启用"
      // this.$confirm("确定" + action + "此阈值策略？", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "warning"
      // }).then(() => {
      //   this.thresholdStrategyUpdate(strategyFlag, item)
      // }).catch(() => {})
      this.thresholdStrategyUpdate(strategyFlag, item)
    },
    thresholdStrategyUpdate(strategyFlag, item) {
      let obj = {
        projectId: this.getStationCode,
        strategyId: item.strategyId,
        flag: item.status == 0 ? 1 : 0
      }
      http(api.strategyChangeStatus, obj).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.thresholdStrategyList()
      })
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    changeSort({prop, order}){
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.thresholdStrategyList()
    },
    // 获取报警策略列表
    thresholdStrategyList() {
      http(api.strategyTableList, {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        ...this.paginationData,
        ...this.searchObj
      }).then((res) => {
        this.tableList = res.records
        this.total = res.total
      })
    },
    handleCurrentPageChange(current) {
      this.paginationData.pageNo = current
      this.thresholdStrategyList()
    },
    handlePageSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.thresholdStrategyList()
    },
    openAlarmReasonDialog() {
      this.alarmReasonDialogVisible = true
    },
    alarmReasonCancel() {
      this.alarmReasonDialogVisible = false
    },
    openBreakerDetail(row) {
      this.equipmentRow = row
      this.equipmentDetailsVisible = true
    },
    equipmentDetailsCancel() {
      this.equipmentDetailsVisible = false
    },
    addStrategy() {
      this.$router.push("/thresholdStrategy-create")
    },
    editStrategy(item) {
      this.$router.push({
        path: "/thresholdStrategy-create",
        query: {
          id: item.strategyId
        }
      })
    },
    delStrategy(item) {
      let alertMsg = "确定删除策略：" + item.strategyName + "？"
      this.$confirm(alertMsg, "删除策略", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(() => {
          this.deleteById(item)
        })
        .catch(() => {
        })
    },
    deleteById(item) {
      http(api.strategyDelete, {
        projectId: this.getStationCode,
        strategyId: item.strategyId
      }).then(() => {
        this.$message({
          type: "success",
          message: "删除成功"
        })
        this.thresholdStrategyList()
      })
    }
  }
}
</script>

<style lang="less" scoped>
.thresholdStrategy-content{
  background: var(--background1stLvContainer);
  margin-right: 16px;
  padding: 16px;
  border-radius: 24px;
  border: 1px solid var(--border)!important;
  overflow: hidden;
  height: 100%;
  /deep/.wrap{
    margin: 0;
    padding: 0;
    margin: 16px;
    overflow: hidden;
  }
}
.header-left {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;
  .el-input {
    width: 240px;
    margin-right: 16px;
  }
}

.operation {
  font-size: 17px;
  padding: 5px 0;

  .btn-icon {
    color: var(--themeColor) !important;
    width: 16px;
    object-fit: contain;
    vertical-align: middle;
  }
}

.el-pagination{
  margin-top: 16px;
}

.breaker-name{
  cursor: pointer;
  color: var(--themeColor)
}

.searchIcon{
  width: 14px;
  height: 14px;
  margin-right: 4px;
  color: var(--themeColor);
  cursor: pointer;
}

.el-select{
  width: 240px;
}
.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
}

.red,.origin,.blue{
  margin-top: 5px;
  font-size: 14px;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border-radius: 32px;
  text-align: center;
  background: var(--errorAlpha10Per);
  color: var(--error);
  border: 1px solid var(--error);
}

.origin{
  background: var(--warnAlpha10Per);
  color: var(--warn);
  border: 1px solid var(--warn);
}

.blue{
  background: var(--blue10Per);
  color: var(--blue);
  border: 1px solid var(--blue);
}

::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
</style>
