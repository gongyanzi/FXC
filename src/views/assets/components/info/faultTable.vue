<template>
  <div class="assets-table-wrapper">
    <el-table :data="tableList" ref="docTable" style="width: 100%" height="100%" 
       @sort-change="changeSort" class="assets-doc-table fixed-height">
      <el-table-column label="序号" type="index" :index="indexAdd" width="80px"/>
      <el-table-column label="等级" prop="criticality" sortable width="100px">
        <template slot-scope="scope">
          <data :class="'tag level_' + scope.row.criticality">{{ formatCategory(criticalityArr,
            scope.row.criticality) }}</data>
        </template>
      </el-table-column>
      <el-table-column v-if="isWarningPage" label="告警类别" min-width="80px">
        <template slot-scope="scope">
          {{ formatCategory(faultCategory, scope.row.warningCategory) }}
        </template>
      </el-table-column>
      <el-table-column v-else label="故障类别" min-width="60px">
        <template slot-scope="scope">
          {{ formatCategory(faultCategory, scope.row.faultCategory) }}
        </template>
      </el-table-column>
      <el-table-column v-if="isWarningPage" label="告警类型" min-width="180px">
        <template slot-scope="scope">
          <span class="info">
            {{ scope.row.warningType }}
          </span>
        </template>
      </el-table-column>
      <el-table-column v-else label="故障类型" min-width="80px">
        <template slot-scope="scope">
          <span class="info">
            {{ scope.row.faultType }}
          </span>
        </template>
      </el-table-column>

      <el-table-column v-if="isWarningPage" label="告警信息" min-width="220px">
        <!-- <template slot-scope="scope">
          <span class="recover" v-if="scope.row.isRecover=='1'">告警自恢复</span>
          <span class="info">
            {{ scope.row.warningContent }}
            {{ scope.row.breakerName +" "}}
            {{ scope.row.paramName }}
            {{ scope.row.alarmValue }}
            {{ scope.row.limitValue }}
          </span>
        </template> -->
        <template slot-scope="scope">
                <span class="recover" v-if="scope.row.isRecover=='1'">告警自恢复</span>
                <span v-if="scope.row.warningType=='负荷偏高'||scope.row.warningType=='负荷偏低'">
                  
                  {{ scope.row.breakerName +" "}}
                  触发
                   {{ scope.row.warningType +" "}}
                  {{ scope.row.paramName }} 
                  <span v-if=" scope.row.alarmValue">: {{ scope.row.alarmValue }}</span>
                  {{ scope.row.limitValue }}

                </span>
                <span class="info" v-else>
                  {{ scope.row.warningContent }}
                  {{ scope.row.breakerName +" "}}
                  {{ scope.row.paramName }}
                  <span v-if=" scope.row.alarmValue">: {{ scope.row.alarmValue }}</span>
                  {{ scope.row.limitValue }}
                </span>
                
              </template>
      </el-table-column>
      <el-table-column v-else label="故障信息" min-width="200px">
        <template slot-scope="scope">
          <span class="recover" v-if="scope.row.isRecover=='1'">故障自恢复</span>
          <span class="info">
            {{ scope.row.breakerName +" "}}
            {{ scope.row.paramName }}
            {{ scope.row.alarmValue }}
            {{ scope.row.limitValue }}
          </span>
        </template>
      </el-table-column>
      <el-table-column v-if="isWarningPage" label="发生时间" prop="warningTime" sortable min-width="160px" />
      <el-table-column v-else label="发生时间" prop="faultTime" sortable min-width="130px" />
      <el-table-column label="区域" min-width="220px" prop="domainNameStr" show-overflow-tooltip>

      </el-table-column>
      <el-table-column v-if="isWarningPage" label="状态" min-width="100px">
        <template slot-scope="scope">
          <div class="handle-status">
            <span class="secures" :class="scope.row.isRelieve == '0' ? 'info' : 
            scope.row.isRelieve == '1' ? 'succ':''">
              <svg-icon :icon-class="'warn' + scope.row.isRelieve" class-name="status-icon"></svg-icon>{{
                formatCategory(statusOptions, scope.row.isRelieve) }}
            </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column v-else label="状态" min-width="100px">
        <template slot-scope="scope">
          <div class="handle-status">
            <span class="secures" :class="scope.row.faultStatus == '0' ? 'info' : 
            scope.row.faultStatus == '1' ? 'succ':''">
              <svg-icon :icon-class="'warn' + scope.row.faultStatus" class-name="status-icon"></svg-icon>{{
                formatCategory(statusOptions, scope.row.faultStatus) }}
            </span>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
      @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
      layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {map} from "lodash"
import {Table, TableColumn} from "element-ui"
import qs from "qs"
import {mapMutations} from "vuex"
export default {
  name: "faultWarnTable",
  inject: ["domain"],
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    fromType: {
      type: Number
    }

  },
  data() {
    return {
      tableList: [],
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      faultCategory: [], //故障预警类别
      faultTypes: [], //故障预警类型
      criticalityArr: [], //等级
      statusOptions: [],
      filters: {
        orderByColumn: "",
        isAsc: "desc"
      },
      total: 0
    }
  },
  computed: {
    isWarningPage() {
      return this.fromType == 0 ? true : false
    }
  },
  mounted() {
    this.loadFormItems()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    formatCategory(arr, cellValue) {
      for (let item in arr) {
        if (arr[item].value == cellValue) {
          return arr[item].label
        }
      }
    },
    // 排序
    changeSort(val) {
      if (val.order == "ascending") {
        this.filters.orderByColumn = val.prop
        this.filters.isAsc = "asc"
      }if(!val.order){
        this.filters.orderByColumn = "planExecutionStartTime"
        this.filters.isAsc = "desc"
      } else {
        this.filters.orderByColumn = val.prop
        this.filters.isAsc = "desc"
      }
      this.loadData()
    },
    loadData(){
      const apiUrl = !this.isWarningPage ? api.findPageOamFault : api.findBreakerWarning
      this.cancelRequest(apiUrl.url)
      let params = {
        breakerCode: this.domain.breakerCode, //"1705440328093851648",  
        ...this.filters,
        ...this.paginationData
      }
      const filUrl = {
        ...apiUrl,
        url: apiUrl.url + "?" + qs.stringify(params, {arrayFormat: "repeat"})
      }
      console.log(params)
      http(filUrl).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
        this.total = 0
        this.tableList = []
      })
    },
    indexAdd(index) {
      return index + 1
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.loadData()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.loadData()
    },
    // 获取筛选条件数据
    loadFormItems() {
      const criticalityState = {
        dictCode: "warning_status"
      }
      http(api.subList, criticalityState).then((res) => {
        this.statusOptions = map(res.records, (type) => ({
          value: type.dictKey,
          label: type.dictValue
        }))
      })
      // 等级
      const criticality = {
        dictCode: "criticality"
      }
      http(api.subList, criticality).then(criticalitys => {
        this.criticalityArr = map(criticalitys.records, (type) => ({
          value: type.dictKey,
          label: type.dictValue
        }))
      })

      const faultCategory = {
        dictCode: "fault_warn_category" // 故障预警类别
      }
      // 事件类型
      const eventType = {
        dictCode: "event_type"
      }
      // const treeBody = {
      //   projectId: this.getStationCode
      // }
      Promise.all([
        http(api.subList, faultCategory), // 故障预警类别
        http(api.subList, eventType)
      ])
        .then(([faultCategory, eventTypes]) => {
          let arr = []
          let typeArr = []
          faultCategory.records.forEach(item => {
            // 预警
            if (this.isWarningPage) {
              if (item.remark == "1") {
                arr.push(item)
                typeArr.push(item.dictKey)
              }
            } else {
              // 故障
              if (item.remark == "0") {
                arr.push(item)
                typeArr.push(item.dictKey)
              }
            }
          })
          this.faultCategory = map(arr, (type) => ({
            value: type.dictKey,
            label: type.dictValue
          }))

          // 事件类型
          this.eTypes = map(eventTypes.records, (type, index) => ({
            key: index,
            value: type.dictKey,
            label: type.dictValue
          })).reverse()
          // 故障类型
          const faultType = {
            searchTypes: typeArr
          }
          http(api.eventTypeList, faultType).then(faultTypeRes => {
            this.faultTypes = map(faultTypeRes, (type, index) => ({
              key: index,
              value: type.eventName,
              label: type.eventName// + "(" + type.largeType + ")"
            }))
          })
        })
        .catch(
          () => {}
        )
    }

  },
  watch: {
    fromType: {
      deep: true,
      immediate: true,
      handler(){
        this.filters.orderByColumn = this.fromType == 0 ? "warning_time" : "fault_time"
        this.loadFormItems()
        this.loadData()
      }
    }
  }
}
</script>

<style lang="less" scoped>
.assets-table-wrapper{
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  width: 100%;
}
.assets-doc-table {
  margin-bottom: 20px;
}
/deep/ .el-tag--normal {
  color: #409eff;
  background-color: #ecf5ff;
  border-color: #d9ecff;
}

.tag {
  display: inline-block;
  width: 64px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 4px;
  font-size: 14px;

  &.level_1 {
    color: #d92b38;
    background: rgba(217, 43, 56, 0.1);
    // border: 1px solid rgba(217, 43, 56, 0.2);
  }

  &.level_2 {
    color: #f2a230;
    background: rgba(242, 162, 48, 0.1);
    // border: 1px solid rgba(242, 162, 48, 0.2);
  }

  &.level_3 {
    color: #3377ff;
    background: rgba(51, 119, 255, 0.1);
    // border: 1px solid rgba(51, 119, 255, 0.2);
  }
}
.handle-status {
  display: flex;

  .secures {
    padding: 0 10px 0 5px;
    cursor: pointer;
    width: fit-content;
    height: 28px;
    line-height: 28px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .info {
    color: var(--error);
    border: 1px solid var(--error);
  }

  .succ {
    color: var(--decideButton);
    border: 1px solid var(--decideButton);
  }

  .status-icon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
    display: block;
  }

  .status-text {
    margin-left: 6px;
  }
}
</style>
