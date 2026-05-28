<template>
  <div class="wrap_warning">
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <div class="head-search">
            <record-filter ref="filter" :alarmStatusList="alarmStatusList" :alarmLevelList="alarmLevelList"
             @filterChange="searchData" :routerLavel="routerLavel" @export="exportToExcel2"
             :moreFilterCopyObj="moreFilterCopyObj" @moreFilterRefresh="moreFilterRefresh" 
             @clearRouterLevel="handleClearRouterLevel" />
          </div>

        </template>
        <template slot="table">
          <el-table ref="table" :data="tableList" height="100%"  class="scrollWarrp fixed-height" 
          v-loading="tableLoading" @sort-change="changeSort">
            <el-table-column label="序号" type="index" width="60px" />
            <el-table-column label="报警设备" width="150px" prop="breakerName" show-overflow-tooltip />
            <el-table-column label="报警级别" sortable="custom" :formatter="formatTableItem" prop="level" width="120">
              <template slot-scope="scope">
                <div v-if="scope.row.level == '1'" class="red">{{ scope.row.levelDesc }}</div>
                <div v-else-if="scope.row.level == '2'" class="origin">{{ scope.row.levelDesc }}</div>
                <div v-else-if="scope.row.level == '3'" class="blue">{{ scope.row.levelDesc }}</div>
                <div v-else>--</div>
              </template>
            </el-table-column>
            <el-table-column label="报警类型" :formatter="formatTableItem" prop="eventTypeDesc" width="120"/>
            <el-table-column label="报警策略" width="150" show-overflow-tooltip prop="strategyName"/>
            <el-table-column label="报警原因" :formatter="formatTableItem" width="200" show-overflow-tooltip>
              <template slot-scope="scope">
                {{ scope.row.alarmReason?.join(", ") }}
              </template>
             </el-table-column>
            <el-table-column label="区域" prop="breakerPath">
              <template slot-scope="scope">
                <el-tooltip v-tipsDisplay placement="top">
                  <div style="max-width:480px" v-html="scope.row.breakerPath" slot="content" ></div>
                  <span class="overHiddlen">{{ scope.row.breakerPath }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column  label="发生时间" width="200" prop="createTime" sortable="custom" />
            <el-table-column label="状态" prop="eventStats" width="110">
              <template slot-scope="scope">
                <div class="reds" v-if="scope.row.eventStats === 0">未解除</div>
                <div class="greens" v-else-if="scope.row.eventStats === 1">自动恢复</div>
                <div class="blues" v-else-if="scope.row.eventStats === 2">手动解除</div>
                <div class="origins" v-else-if="scope.row.eventStats === 3">工单解除</div>
                <div v-else>--</div>
              </template>
            </el-table-column>
            <!-- <el-table-column label="通知结果" prop="eventStats">
              <template slot-scope="scope">
                <svg-icon icon-class="phone" class-name="screen1" v-if="scope.row.phone === 1" />
                <svg-icon icon-class="phoneAct" class-name="screen1" v-else />
                <svg-icon icon-class="info1" class-name="screen1" v-if="scope.row.message === 1" />
                <svg-icon icon-class="info1Act" class-name="screen1" v-else />
              </template>
            </el-table-column> -->
            <el-table-column label="操作" fixed="right" width="220">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" size="medium" type="text" @click="toDetail(scope.row)">
                    <svg-icon icon-class="info" class-name="screen" />详情
                  </el-button>
                  <el-button class="operation" size="medium" v-if="scope.row.eventStats === 0 
                    && scope.row.workId == null" type="text" 
                    @click="toLift(scope.row)"><svg-icon icon-class="lift" class-name="screen" />解除
                  </el-button>
                  <el-button class="operation" size="medium" v-if="scope.row.eventStats === 0 
                    && scope.row.workId == null" type="text" 
                    @click="turnToTicket(scope.row)"><svg-icon icon-class="turnToticket" class-name="screen" />转工单
                  </el-button>
                  <el-button class="operation" size="medium" v-if="scope.row.workId" type="text" 
                    @click="goEventTicket(scope.row)"><svg-icon icon-class="info" class-name="screen" />工单详情
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background @current-change="handleCurrentChange" :current-page.sync="paginationData.pageNo" 
          :page-size.sync="paginationData.pageSize" :page-sizes="[10, 20, 50]" :total="total" 
          layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange" />
        </template>
      </Warrp-temp>
      <iwDrawer :modal="false" :visible.sync="isShowDetail" size="40%" class="iw-drawer">
        <faultDetails :activeItem="activeItem" v-if="isShowDetail" @close="isShowDetail = false"/>
      </iwDrawer>
      <iwDrawer :modal="false" :visible.sync="isShowRelieve" size="40%" :title="activeItem.breakerName">
        <faultRelieve ref="faultRelieve" :activeItem="activeItem" v-if="isShowRelieve" 
          @close="isShowRelieve = false" @relieveRefresh="relieveRefresh" />
        <template slot="footer">
          <el-button type="info" @click="isShowRelieve = false">取消</el-button>
          <el-button type="primary" @click="confirmRelieve">确定</el-button>
        </template>
      </iwDrawer>
    </div>
  </div>
</template>
<script>
import api from "api"
import {Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import iwDrawer from "../../../components/iw/iwDrawer.vue"
import faultDetails from "./components/faultDetailNew.vue"
import faultRelieve from "./components/faultRelieve.vue"
import RecordFilter from "./components/recordFilter.vue"
import bus from "components/common/bus"
export default {
  name: "errorWarning",
  components: {
    RecordFilter,
    elTable: Table,
    elTableColumn: TableColumn,
    iwDrawer,
    faultRelieve,
    faultDetails
  },
  props: {
  },
  data() {
    return {
      moreFilterCopyObj: {},
      alarmLevelList: [],
      alarmStatusList: [],
      activeItem: {},
      isShowDetail: false,
      isShowRelieve: false,
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      tableLoading: false,
      lastTableRequest: null,
      filters: {
        sortingFields: [{
          field: "createTime",
          order: "desc"
        }]
      },
      routerLavel: ""
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (to.params.activeName) {
        vm.routerLavel = to.params.activeName
        // vm.getListData()
      }
    })
  },
  mounted() {
    this.getList() // 获取下拉数据
    if (this.routerLavel == "") {
      this.getListData()
    }
    bus.$on("changeAlarm", data => {
      this.routerLavel = data
    })
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"])
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getList(){
      http(api.queryDictList, {dictCode: "alarm_level"}).then(res => this.alarmLevelList = res)
      http(api.queryDictList, {dictCode: "event_stats"}).then(res => this.alarmStatusList = res)
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    // 排序
    changeSort({prop, order}) {
      this.filters.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.getListData()
    },
    // 获取列表
    getListData() {
      this.tableList = []
      const apiUrl = api.eventList
      let params = {
        projectId: this.getStationCode,
        ...this.filters,
        ...this.paginationData
      }
      this.tableLoading = true
      if (this.lastTableRequest) {
        this.cancelRequest(this.lastTableRequest)
      }
      this.lastTableRequest = apiUrl?.url
      http(apiUrl, params).then((res) => {
        this.total = res.total
        this.tableList = res.records
      }).catch(() => {
      }).finally(() => this.tableLoading = false)
    },
    searchData(filerForm) {
      this.filters = {...this.filters, ...filerForm}
      this.paginationData.pageNo = 1
      this.getListData()
    },
    moreFilterRefresh(val) {
      this.moreFilterCopyObj = {...val}
      const tempFilters = {...this.filters}
      const filterFields = ["occurTime", "startTime", "endTime", "eventType", "breakerPath"]
      filterFields.forEach(field => delete tempFilters[field])
      this.filters = {...tempFilters, ...val}
      this.paginationData.pageNo = 1
      this.getListData()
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
    exportToExcel2(filerForm) {
      let params = {
        projectId: this.getStationCode,
        ...filerForm,
        ...this.filters,
        ...this.paginationData
      }
      http(api.eventExport, params).then((res) => {
        let str = this.getStationInfo.projectName + "报警列表"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".zip")
        document.body.appendChild(link)
        link.click()
      })
    },
    // 解除
    toLift(item) {
      this.activeItem = item
      this.isShowRelieve = true
      // let message = "确定解除报警？"
      // this.$confirm(message, "解除报警").then(() => {
      //   let params = {
      //     id: item.id
      //   }
      //   http(api.eventTerminated, params).then(() => {
      //     this.$message.success("解除成功")
      //     this.getListData()
      //   })
      // })
    },
    // 解除
    confirmRelieve() {
      this.$refs.faultRelieve.confirmFaultRelieve()
    },
    relieveRefresh() {
      this.isShowRelieve = false
      this.paginationData.pageNo = 1
      this.getListData()
    },
    // 点击详情
    toDetail(item) {
      this.activeItem = item
      this.isShowDetail = true
    },
    turnToTicket(row) {
      let message = "确定将报警转为工单？"
      this.$confirm(message, "转工单").then(() => {
        http(api.eventListToWork, {eventId: row.id})
          .then(() => {
            this.$message.success("转工单成功")
            this.getListData()
          })
      })
    },
    // 工单详情
    goEventTicket(row) {
      this.$router.push({path: "/repairMag/repairList-warningDetail", query: {workId: row.workId}})
    },
    // 处理清除路由级别事件
    handleClearRouterLevel() {
      this.routerLavel = ""
    }
  }
}
</script>

<style lang="less" scoped>
.el-message-box__content {
  color: var(--fontColorTitle) !important;
}

.el-message-box__title {
  font-weight: bold;
  color: var(--fontColorTitle);
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}
.wrap_warning {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/deep/.el-table {
  border-bottom: 1px solid var(--border) !important;
  overflow: hidden !important;
  border-radius: 16px 16px 0 0 !important;
  tr{
    height: 56px;
    line-height: 56px;
  }
  .red,.origin,.blue{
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

  .reds,.origins,.blues,.greens{
    width: 82px;
    height: 32px;
    line-height: 32px;
    border-radius: 32px;
    text-align: center;
    font-size: 14px;
    background: var(--errorAlpha10Per);
    color: var(--error);
    border: 1px solid var(--error);
  }
  .origins{
    background: var(--warnAlpha10Per);
    color: var(--warn);
    border: 1px solid var(--warn);
  }
  .blues{
    background: var(--blue10Per);
    color: var(--blue);
    border: 1px solid var(--blue);
  }
  .greens{
    background: var(--decideButtonAlpha10Per);
    color: var(--decideButton);
    border: 1px solid var(--decideButton);
  }
}

.router-con {
  margin: 16px;
  width: auto;
  overflow: auto;
  border-radius: 24px;
  /deep/.search {
    width: 100%;
  }
  // .head-search {
  //   display: flex;
  //   justify-content: space-between;
  // }
}
// /deep/.el-drawer .el-drawer__header {
//   display: none;
// }
/deep/ .el-table td .cell {
  display: block !important;
  min-height: fit-content !important;
  line-height: 20px !important;
  height: fit-content !important;
}
.operation-col{
  display: flex;
  align-items: center;
  .operation {
    font-size: 16px;
    color: var(--fontColorTitle);
    .screen{
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    &.el-button {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }
  }
}
.green{
  padding: 4px;
  background: var(--decideButtonAlpha10Per);
  color: var(--decideButton);
  border-radius: 20px;
  width: 80px;
  text-align: center;
}
/deep/ .iw-drawer .iw-drawer-footer{
  padding: 0 !important;
}
.screen1{
  width: 16px;
  height: 16px;
  margin-right: 24px;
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
::v-deep .iw-drawer .el-drawer .el-drawer__header {
  display: none;
}
::v-deep .iw-drawer .iw-drawer-body{
  padding: 0 !important;
}
</style>
