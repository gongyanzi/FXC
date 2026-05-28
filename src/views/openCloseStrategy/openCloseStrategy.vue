<template>
  <div class="openCloseStrategy-wrapper">
    <div class="control-box">
      <div class="control-box-top">
        <span class="title">断路器分闸远控策略</span>
        <el-button type="primary" @click="addDialog()" icon="el-icon-plus">创建控制策略</el-button>
      </div>
      <div class="control-show-tab">
        <p class="show-tab-title">
          请选择显示方式
        </p>
        <div class="show-tab-content">
          <div :class="['show-tab-item', {'is-actived': controlType === '0','disabled': !canChangeControlType }]"
           @click.stop.prevent="updateBindType('0')">
            <el-radio :disabled="!canChangeControlType" v-model="controlType" label="0">控制方式1</el-radio>
            <div class="show-tab-item-detail">
              <div class="control-tab-item">
                <div class="control-tab-item-left">
                  <img class="icon" :src="$loadImg('/icon/on-off-turquoise.svg')"/>
                  <span>合闸</span>
                </div>
                <div class="control-tab-item-right">
                  <span>DO2/DO4/DO6</span>
                </div>
              </div>
              <div class="control-tab-item">
                <div class="control-tab-item-left error">
                  <img class="icon" :src="$loadImg('/icon/on-off-red.svg')"/>
                  <span>分闸</span>
                </div>
                <div class="control-tab-item-right">
                  <span>DO1/DO3/DO5</span>
                </div>
              </div>
            </div>
          </div>
          <div :class="['show-tab-item', {'is-actived': controlType === '1','disabled':!canChangeControlType }]" @click.stop.prevent="updateBindType('1')">
            <el-radio :disabled="!canChangeControlType" v-model="controlType" label="1">控制方式2</el-radio>
            <div class="show-tab-item-detail">
              <div class="control-tab-item">
                <div class="control-tab-item-left error">
                  <img class="icon" :src="$loadImg('/icon/on-off-red.svg')"/>
                  <span>分闸</span>
                </div>
                <div class="control-tab-item-right">
                  <span>DO2/DO4/DO6</span>
                </div>
              </div>
              <div class="control-tab-item">
                <div class="control-tab-item-left">
                  <img class="icon" :src="$loadImg('/icon/on-off-turquoise.svg')"/>
                  <span>合闸</span>
                </div>
                <div class="control-tab-item-right">
                  <span>DO1/DO3/DO5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="control-list-box">
      <div class="top-control-box">
        <p class="title">远程策略清单</p>
        <el-input clearable class="search-input" suffix-icon="el-icon-search" v-model="searchText"
                  placeholder="请输入内容搜索"></el-input>
      </div>
      <div class="control-list-content">
        <el-table
            :data="tableData"
            height="292"
            class="fixed-height control-table"
            style="width: 100%;">
          <el-table-column
              prop="prop"
              label="序号"
              min-width="100">
            <template slot-scope="scope">
              {{ scope.$index + 1 + (pageNo - 1) * pageSize }}
            </template>
          </el-table-column>
          <el-table-column
              prop="domainStr"
              label="区域"
              min-width="160">
          </el-table-column>
          <el-table-column
              prop="breakerName"
              label="设备名称"
              min-width="160">
          </el-table-column>
          <el-table-column
              prop="bindBreakerName"
              label="绑定设备"
              min-width="160">
          </el-table-column>
          <el-table-column
              prop="controlStrategy"
              label="策略"
              min-width="160">
            <template slot-scope="scope">
              {{ controlStrategyMap[scope.row.controlGroup][0]["dictValue"]||"--" }}
            </template>
          </el-table-column>
          <el-table-column
              prop="openCloseCode"
              label="分合状态"
              min-width="160">
            <template slot-scope="scope">
              {{ diStateMap[scope.row.openCloseCode][0]["dictValue"]||"--" }}
            </template>
          </el-table-column>
          <el-table-column
              prop="faultWarnCode"
              label="故障状态"
              min-width="160">
            <template slot-scope="scope">
              {{ diStateMap[scope.row.faultWarnCode][0]["dictValue"]||"--" }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="scope">
              <div class="operation-col">
                <el-button type="text" @click="editItem(scope.row)">修改</el-button>
                <el-button type="text" @click="deleteList(scope.row)">
                  <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/></el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
            :current-page="pageNo"
            :page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            :total="total"
            background
            layout="total,sizes,prev, pager, next, jumper"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
        ></el-pagination>
      </div>
    </div>
    <add-model :controlStrategyList="controlStrategyList" :diStateList="diStateList"
     :type="dialogType" :editdata="dialogData" @onCancel="closeBreakerModal" v-if="showAddDialog"></add-model>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {groupBy} from "lodash"
import {Table, TableColumn} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import AddModel from "./components/addModel"

export default {
  name: "openCloseStrategy",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    AddModel
  },
  data() {
    return {
      showAddDialog: false,
      controlType: "",
      tableData: [],
      searchText: "",
      pageNo: 1,
      pageSize: 10,
      total: 0,
      dialogType: 0,
      dialogData: {},
      controlStrategyMap: {},
      controlStrategyList: [],
      diStateMap: {},
      diStateList: [],
      canChangeControlType: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.loadDictTypes()
    this.getBindType()
    this.getBindList()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadDictTypes() {
      Promise.all([
        http(api.queryDictSubList, {dictCode: "multiple_control_point"}),
        http(api.queryDictSubList, {dictCode: "control_group"})
      ]).then(([res1, res2])=>{
        this.controlStrategyList = res2 || []
        this.diStateList = res1 || []
        this.controlStrategyMap = groupBy(this.controlStrategyList, "dictKey")
        this.diStateMap = groupBy(this.diStateList, "dictKey")
      }).catch(() => {
        this.controlStrategyList = []
        this.diStateList = []
      })
    },
    closeBreakerModal() {
      this.dialogType = 0
      this.dialogData = {}
      this.pageNo = 1
      this.showAddDialog = false
      this.getBindList()
    },
    getBindType() {
      this.cancelRequest(api.getControlByProjectId.url)
      let obj = {
        projectId: this.getStationCode
      }
      http(api.getControlByProjectId, obj).then(res => {
        this.canChangeControlType = true
        this.controlType = res == 0 ? "0" : "1"
      }).catch(() => {
        this.canChangeControlType = false
      })
    },
    getBindList() {
      this.cancelRequest(api.findControlList.url)
      let obj = {
        projectId: this.getStationCode,
        "pageNum": this.pageNo,
        "pageSize": this.pageSize,
        "keyword": this.searchText
      }
      http(api.findControlList, obj).then(res => {
        this.tableData = res.records
        this.total = res.total
      })
    },
    updateBindType(type) {
      if(!this.canChangeControlType){
        return 
      }
      this.cancelRequest(api.updateControlByProjectId.url)
      let obj = {
        projectId: this.getStationCode,
        controlModel: parseInt(type)
      }
      http(api.updateControlByProjectId, obj).then(res => {
        console.log(res)
        this.controlType = type
      })
    },
    addDialog() {
      this.showAddDialog = true
      console.log("🚀 ~ addDialog ~ this.showAddDialog:", this.showAddDialog)
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
      this.getBindList()
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
      this.getBindList()
    },
    deleteList(row) {
      this.$confirm("确认删除远程策略？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let obj = {
            id: row.id,
            projectId: this.getStationCode
          }
          http(api.controlDeleteById, obj).then(res => {
            console.log(res)
            this.getBindList()
          })
        })
    },
    editItem(row) {
      this.dialogType = 1
      this.dialogData = row
      this.showAddDialog = true
    }
  },
  watch: {
    searchText() {
      this.pageNo = 1
      this.getBindList()
    }
  }
}
</script>

<style lang="less" scoped>
.openCloseStrategy-wrapper {
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 16px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;

  .control-box {
    background: var(--background1stLvContainer);
    border-radius: 8px;

    &-top {
      display: flex;
      border-bottom: 1px solid var(--border);
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;

      .title {
        font-size: 24px;
        font-weight: 400;
        color: var(--fontColorTitle);
      }
    }
  }

  .control-show-tab {
    padding: 24px;

    .show-tab-title {
      font-size: 18px;
      font-weight: 400;
      color: var(--fontColorTitle);
    }

    .show-tab-content {
      display: flex;
      align-items: center;
      margin-top: 16px;

      .show-tab-item {
        display: flex;
        flex-direction: column;
        border: 1px solid var(--border);
        border-radius: 4px;
        padding: 16px;
        cursor: pointer;

        & + .show-tab-item {
          margin-left: 32px;
        }

        &.is-actived {
          border: 1px solid var(--themeColor);
        }
        &.disabled{
          cursor: not-allowed;
        }

        &-detail {
          display: flex;
          align-items: center;
          margin-top: 16px;

          .control-tab-item {
            border: 1px solid var(--backgroundWhole);
            display: flex;
            align-items: center;

            &-left {
              padding: 9px 16px;
              border-right: 1px solid var(--backgroundWhole);
              background: var(--decideButtonAlpha10Per);
              color: var(--decideButton);
              display: flex;
              align-items: center;

              &.error {
                background: var(--errorAlpha10Per);
                color: var(--error);
              }

              .icon {
                width: 14px;
                height: 14px;
                margin-right: 4px;
              }
            }

            &-right {
              max-width: 242px;
              padding: 9px 16px;
              background: linear-gradient(to bottom, var(--background1stLvContainer), var(--background2ndLvContainer));
            }

            & + .control-tab-item {
              margin-left: 23px;
            }
          }
        }
      }
    }
  }

  .control-list-box {
    width: 100%;
    flex: 1;
    background: var(--background1stLvContainer);
    margin-top: 16px;
    overflow: hidden;
    border-radius: 8px;
    display: flex;
    flex-direction: column;

    .top-control-box {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;

      .title {
        font-size: 18px;
        font-weight: 400;
        color: var(--fontColorTitle);
      }

      .search-input {
        width: 300px;
      }

      .el-input__inner {
        height: 32px;
        padding: 0 12px;
        border-radius: 4px;
        border: 1px solid var(--border);
        background: var(--background2ndLvContainer);
        color: var(--fontColor);
      }
    }

    .control-list-content {
      margin: 0 24px 16px;
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .control-table {
      margin-bottom: 16px;
    }
  }
}
</style>
