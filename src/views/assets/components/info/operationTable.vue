<template>
  <div class="assets-table-wrapper">
    <el-table :data="tableList" ref="docTable" style="width: 100%" height="100%" 
       @sort-change="changeSort" class="assets-doc-table fixed-height  repairList">
      <el-table-column label="序号" type="index" :index="indexAdd" width="80px"/>
      <el-table-column label="等级" prop="level" sortable width="100px">
        <template slot-scope="scope">
          <data :class="'tag level_' + scope.row.level">{{ formatCategory(criticalityArr,
            scope.row.level) }}</data>
        </template>
      </el-table-column>
      <el-table-column label="工单编号" min-width="150px" prop="workNo"></el-table-column>
      <el-table-column label="类型" min-width="80px">
        <template slot-scope="scope">
          {{ scope.row.workType == "warning" ? "告警" : "故障" }}
        </template>
      </el-table-column>
      <el-table-column label="工单名称" min-width="200px" prop="workName"></el-table-column>
      <el-table-column class-name="repairCenter" align="center" header-align="center" label="工单状态" min-width="150px">
        <template slot-scope="scope">
          <div class="info-content">
              <svg-icon v-if="scope.row.reject&&scope.row.status == 300" icon-class="order-reject" class-name="img-icon"></svg-icon>
              <span v-else class="img-icon"></span>
            <span v-if="scope.row.status == 100" class="info-state wpg">
              <svg-icon icon-class="order-wpg" class-name="img-icon"></svg-icon>
              未派工
            </span>
            <span v-if="scope.row.status == 200" class="info-state dcl">
              <svg-icon icon-class="order-dcl" class-name="img-icon dcl"></svg-icon>
              待处理
            </span>
            <span v-if="scope.row.status == 300" class="info-state clz">
              <svg-icon icon-class="order-clz" class-name="img-icon clz"></svg-icon>
              处理中
            </span>
            <span v-if="scope.row.status == 400" class="info-state dsh">
              <svg-icon icon-class="order-dsh" class-name="img-icon dsh"></svg-icon>
              <img :src="$loadImg('/icon/order-dsh.svg')" alt="">
              待审核
            </span>
            <span v-if="scope.row.status == 500" class="info-state ycl">
              <svg-icon icon-class="order-ycl" class-name="img-icon ycl"></svg-icon>
              已处理
            </span>
          </div>
        </template>
      </el-table-column>
      <el-table-column min-width="150px" label="执行人" prop="executorName">
        <template slot-scope="scope">
          {{scope.row.actualExecutorName?scope.row.actualExecutorName: $formatUiValue(scope.row.executorName) }}
        </template>
      </el-table-column>
      <el-table-column :formatter="formatTableItem" label="计划执行时间" prop="planExecutionStartTime" sortable
        min-width="320px">
        <template slot-scope="scope">
          <span :class="{ 'overdue': scope.row.overdue }">
            {{ scope.row.planExecutionStartTime }}
            {{ scope.row.planExecutionStartTime && scope.row.planExecutionEndTime ? "至" : "--" }}
            {{ scope.row.planExecutionEndTime }}
          </span>
        </template>
      </el-table-column>
      <el-table-column v-if="activeName != 0" :formatter="formatTableItem" label="实际执行时间" sortable
        prop="handleTimeStart" min-width="320px">
        <template slot-scope="scope">
          <span :class="{ 'overdue': scope.row.overdue }">
            {{ scope.row.handleTimeStart }}
            {{ scope.row.handleTimeStart && scope.row.handleTimeEnd ? "至" : "--" }}
            {{ scope.row.handleTimeEnd }}
          </span>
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
        if (arr[item].value === cellValue) {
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
      const apiUrl = api.findBreakerWork
      this.cancelRequest(api.findBreakerWork.url)
      let params = {
        breakerCode: this.domain.breakerCode, //"1705440326772645888"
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
    }

  },
  watch: {
    fromType: {
      deep: true,
      immediate: true,
      handler(){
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
.info-content{
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-right: 15px;
  .img-icon {
    width: 20px;
    height: 20px;
    color: #829199;
  }
}

.wpg {
  color: #829199 !important;
}

.dcl {
  color: #f2a230 !important;
}

.clz {
  color: #f2a230 !important;
}

.dsh {
  color: #f2a230 !important;
}

.ycl {
  color: #14cc48 !important;
}
.repairCenter{
  .th{
    text-align: center!important;
  }
}
.repairList {
  /deep/ .el-table{
    &__cell{
      &.is-center{
      text-align: center!important;
    }
    }
  } 
}
.info-state {
  display: flex;
  align-items: center;
  padding: 0px 8px;
  // justify-content: center;
  width: fit-content;
  border-radius: 4px;

  .img-icon {
    width: 14px;
    height: 14px;
    margin-right: 5px;
    color: #829199;
    flex-shrink: 0;
  }

}
</style>
