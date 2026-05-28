<template>
  <IwModal :visible="isVisible" :title="title" @close="handleClose" width="57%" :close-on-click-modal="false">
    <div class="add-model-container">
      <div class="left-tree scrollWarrp" v-if="type==0">
        <assetsTree :loading="loading" :tree-props="treeProps" ref="assetsTree" class="searchTree" :data="sysdomainList"
                    :defaultExpandAll="defaultExpandAll" :checkStrictly="true"
                    :default-expanded-keys="defaultExpandKeys"
                    :default-check-keys="defaultCheckList" :showCheckbox="true" @getCheckeds="handleCheckChange1"/>
      </div>
      <div class="right-form">
        <div class="right-form-top">
          <el-table
              class="fixed-height top-table"
              ref="singleTable"
              height="252"
              highlight-current-row
              @current-change="handleRowChange"
              :data="checkList"
              style="width: 100%;">
            <el-table-column
                prop="breakerName"
                label="断路器名称"
                min-width="150px">
            </el-table-column>
            <el-table-column
                prop="controlGroup"
                label="控制策略"
                min-width="200px">
              <template slot-scope="scope">
                <el-select ref="controlGroupSelect" :popper-append-to-body="false" v-model="scope.row.controlGroup" popper-class="control-group-select" placeholder="请选择">
                  <el-option
                      v-for="item in controlStrategyList"
                      :key="item.dictKey"
                      :label="item.dictValue"
                      :value="item.dictKey">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column
                prop="openCloseCode"
                label="分合状态"
                min-width="150px">
              <template slot-scope="scope">
                <el-select v-model="scope.row.openCloseCode" placeholder="请选择">
                  <el-option
                      v-for="item in diStateList"
                      :key="item.dictKey"
                      :label="item.dictValue"
                      :value="item.dictKey">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column
                prop="faultWarnCode"
                label="故障状态"
                min-width="150px">
              <template slot-scope="scope">
                <el-select v-model="scope.row.faultWarnCode" placeholder="请选择">
                  <el-option
                      v-for="item in diStateList"
                      :key="item.dictKey"
                      :label="item.dictValue"
                      :value="item.dictKey">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column
                prop="bindBreakerName"
                label="绑定设备"
                min-width="200px">
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button type="text" @click="bindBreaker(scope.row)">绑定</el-button>
                  <el-button :disabled="scope.row.isBind==0" type="text red-text" @click="unBindBreaker(scope.row)">
                    解绑
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
              v-if="type==0"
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
        <div class="right-form-bot">
          <div class="top-select">
            <el-tabs v-model="activeTab" @tab-click="handleClick">
              <template v-for="item in tabList">
                <el-tab-pane :key="item.label" :label="item.label" :name="item.name"></el-tab-pane>
              </template>
            </el-tabs>
            <el-input clearable class="search-input" suffix-icon="el-icon-search" v-model="searchValue"
                      placeholder="请输入内容搜索"></el-input>
          </div>
          <div class="bot-table">
            <div class="bot-table-content">
              <el-table
                  class="fixed-height single-table"
                  height="252"
                  v-if="!hasDoubleTable"
                  :data="rightTable"
                  style="width: 100%">
                <el-table-column
                    prop="prop"
                    label="序号"
                    min-width="100">
                  <template slot-scope="scope">
                    {{ scope.row.index + (pageNoBot - 1) * pageSizeBot }}
                  </template>
                </el-table-column>
                <el-table-column
                    prop="breakerName"
                    label="断路器名称"
                    min-width="100px">
                </el-table-column>
                <el-table-column label="操作" width="200">
                  <template slot-scope="scope">
                    <el-checkbox :disabled="!canSelect" v-model="scope.row.isChecked"
                                 @change="handleCheckChange2($event,scope.row)"></el-checkbox>
                  </template>
                </el-table-column>
              </el-table>
              <div class="double-table" v-if="hasDoubleTable">
                <el-table
                    class="fixed-height double-table-content"
                    :data="rightTableLeft"
                    height="252"
                    style="width: 100%">
                  <el-table-column
                      prop="prop"
                      label="序号"
                      min-width="100">
                    <template slot-scope="scope">
                      {{ scope.row.index + (pageNoBot - 1) * pageSizeBot }}
                    </template>
                  </el-table-column>
                  <el-table-column
                      prop="breakerName"
                      label="断路器名称"
                      min-width="100px">
                  </el-table-column>
                  <el-table-column label="操作" width="100">
                    <template slot-scope="scope">
                      <el-checkbox :disabled="!canSelect" v-model="scope.row.isChecked"
                                   @change="handleCheckChange2($event,scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                </el-table>
                <el-table
                    class="fixed-height double-table-content"
                    :data="rightTableRight"
                    height="252"
                    style="width: 100%">
                  <el-table-column
                      prop="prop"
                      label="序号"
                      min-width="100">
                    <template slot-scope="scope">
                      {{ scope.row.index + (pageNoBot - 1) * pageSizeBot }}
                    </template>
                  </el-table-column>
                  <el-table-column
                      prop="breakerName"
                      label="断路器名称"
                      min-width="100px">
                  </el-table-column>
                  <el-table-column label="操作" width="100">
                    <template slot-scope="scope">
                      <el-checkbox :disabled="!canSelect" v-model="scope.row.isChecked"
                                   @change="handleCheckChange2($event,scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <el-pagination
                :current-page="pageNoBot"
                :page-size="pageSizeBot"
                :page-sizes="[10, 20, 50]"
                :total="totalBot"
                background
                layout="total,sizes,prev, pager, next, jumper"
                @current-change="handleCurrentChangeBot"
                @size-change="handleSizeChangeBot"
            ></el-pagination>
          </div>
        </div>
      </div>
    </div>
  </IwModal>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {Table, TableColumn, TabPane, Tabs} from "element-ui"
import IwModal from "../../../components/iw/iwModal"
import assetsTree from "../../common/tree/commonEquipmet/assetsTree.vue"
import {SUPPORT_OPEN_CLOSE_STRATEGY_DOMAINS} from "utils/constants"

export default {
  name: "addModel",
  props: {
    controlStrategyList: {
      type: Array,
      default: () => []
    },
    diStateList: {
      type: Array,
      default: ()=>[]
    },
    type: {
      type: Number,
      default: () => 0
    },
    editdata: {
      type: Object,
      default: () => {
      }
    }
  },
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    elTable: Table,
    elTableColumn: TableColumn,
    IwModal,
    assetsTree
  },
  data() {
    return {
      isVisible: true,
      title: "添加创建控制",
      model: {},
      loading: false,
      sysdomainList: [],
      defaultExpandAll: false,
      defaultExpandKeys: [],
      defaultCheckList: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: (data) => !SUPPORT_OPEN_CLOSE_STRATEGY_DOMAINS.includes(data.domainType)
      },
      leftCheckedKeys: [],
      checkList: [],
      rightTable: [],
      currentRow: null,
      rightTableLeft: [],
      rightTableRight: [],
      hasDoubleTable: false,
      searchValue: "",
      activeTab: "DB",
      tabList: [
        {label: "多功能仪表", name: "DB"},
        {label: "采集模块", name: "SC"}
      ],
      pageNo: 1,
      pageSize: 10,
      total: 0,
      pageNoBot: 1,
      pageSizeBot: 10,
      totalBot: 0,
      controlGroup: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"]),
    canSelect() {
      return this.currentRow
    }
  },
  mounted() {
    this.checkList = []
    if (this.type === 0) {
      this.getTreeData()
    } else if (this.type == 1) {
      this.title = "编辑控制"
      this.defaultCheckList = [this.editdata.breakerCode]
      this.leftCheckedKeys = this.defaultCheckList
      this.loadCheckList()
    }
    this.getInvoiceList()
    this.$nextTick(() => {
      let dom = document.querySelector(".top-table .el-table__body-wrapper")
      dom.addEventListener("scroll", this.handleScroll)
    })
  },
  watch: {
    searchValue() {
      this.pageNoBot = 1
      this.getInvoiceList()
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleScroll(event){
      console.log("table滚动", event)
      this.$refs.controlGroupSelect.blur()
    },
    bindBreaker(row) {
      this.cancelRequest(api.controlStrategyBind.url)
      if (!row.controlGroup) {
        this.$message.error("请选择控制策略")
        return
      }
      if (!row.openCloseCode) {
        this.$message.error("请选择分合状态")
        return
      }
      if (!row.faultWarnCode) {
        this.$message.error("请选择故障状态")
        return
      }
      if (!row.bindBreakerCode) {
        this.$message.error("请选择绑定设备")
        return
      }
      let obj = {
        "id": row.id,
        "projectId": this.getStationCode,
        "breakerCode": row.breakerCode,
        "domainCode": row.domainCode,
        "bindBreakerCode": row.bindBreakerCode,
        "openCloseCode": row.openCloseCode,
        "faultWarnCode": row.faultWarnCode,
        "bindDomainCode": row.bindDomainCode,
        "controlGroup": row.controlGroup
      }
      console.log(obj)
      http(api.controlStrategyBind, obj).then(() => {
        this.$message.success("绑定成功")
        const currentIndex = this.checkList.findIndex(item => item.breakerCode === row.breakerCode)
        this.$set(this.checkList[currentIndex], "isBind", 1)
      }).finally(() => {
        this.setCurrent()
      })
    },
    unBindBreaker(row) {
      this.cancelRequest(api.controlStrategyUnBind.url)
      let obj = {
        "projectId": this.getStationCode,
        "breakerCode": row.breakerCode
      }
      http(api.controlStrategyUnBind, obj).then(() => {
        this.$message.success("解绑成功")
        const currentIndex = this.checkList.findIndex(item => item.breakerCode === row.breakerCode)
        this.$set(this.checkList[currentIndex], "bindBreakerName", "")
        this.$set(this.checkList[currentIndex], "bindBreakerCode", "")
        this.$set(this.checkList[currentIndex], "bindDomainCode", "")
        this.$set(this.checkList[currentIndex], "controlGroup", "")
        this.$set(this.checkList[currentIndex], "isBind", 0)
      }).finally(() => {
        this.setCurrent()
      })
    },
    setCurrent(row) {
      this.$refs.singleTable.setCurrentRow(row)
    },
    handleRowChange(val) {
      this.currentRow = val
      console.log("🚀 ~ handleCurrentChange ~ this.currentRow:", this.currentRow)
    },
    getInvoiceList() {
      this.cancelRequest(api.getBindDevice.url)
      let obj = {
        "projectId": this.getStationCode,
        "type": this.activeTab,
        "pageNum": this.pageNoBot,
        "pageSize": this.pageSizeBot,
        "breakerName": this.searchValue
      }
      http(api.getBindDevice, obj).then(res => {
        this.rightTable = res.records.map((item, index) => ({...item, index: index + 1, isChecked: false}))
        this.totalBot = res.total
        this.hasDoubleTable = this.rightTable.length > 1 ? true : false
        if (this.rightTable.length > 0) {
          const middleIndex = Math.ceil(this.rightTable.length / 2)
          const isEvenOrOdd = this.rightTable.length % 2 === 0 ? true : false
          this.rightTableLeft = this.rightTable.slice(0, middleIndex)
          this.rightTableRight = this.rightTable.slice(isEvenOrOdd ? -middleIndex : -middleIndex + 1)
        }
      })
    },
    handleSizeChangeBot(newSize) {
      this.pageSizeBot = newSize
      this.pageNoBot = 1
      this.getInvoiceList()
    },
    handleCurrentChangeBot(newPage) {
      this.pageNoBot = newPage
      this.getInvoiceList()
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
      this.loadCheckList()
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
      this.loadCheckList()
    },
    handleClick(tab) {
      console.log(tab)
      this.activeTab = tab.name
      this.pageNoBot = 1
      this.getInvoiceList()
    },
    getTreeData() {
      this.cancelRequest(api.getSelectControlsDomainList.url)
      let params = {
        projectId: this.getStationCode,
        customId: this.getAccountNameCn?.customId
      }
      http(api.getSelectControlsDomainList, params).then((res) => {
        this.sysdomainList = res
        this.getDefaultCheckedKeys(res)
        this.loading = false
      }).catch(() => {
      }).finally(() => {
        this.loading = false
      })
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.cateDomainTreeVoList) ? this.flatten(item.cateDomainTreeVoList) : []
        )
      }, [])
    },
    getDefaultCheckedKeys(data) {
      const ids = this.flatten(data, [], "cateDomainTreeVoList")
      this.defaultCheckList = ids.filter(item => item.loadLine == 1).map(item => item.domainCode)
      this.leftCheckedKeys = ids.filter(item => item.loadLine == 1).map(item => item.breakerCode)
      this.loadCheckList()
    },
    handleClose() {
      this.$emit("onCancel")
    },
    handleCheckChange2(value, row) {
      console.log(value, row)
      if (value) {
        this.rightTable.map(item => item.index === row.index ? item.isChecked = value : item.isChecked = !value)
        this.rightTableLeft.map(item => item.index === row.index ? item.isChecked = value : item.isChecked = !value)
        this.rightTableRight.map(item => item.index === row.index ? item.isChecked = value : item.isChecked = !value)
        if (this.currentRow.breakerCode) {
          const currentIndex = this.checkList.findIndex(item => item.breakerCode === this.currentRow.breakerCode)
          this.currentRow.bindBreakerName = row.breakerName
          this.currentRow.bindBreakerCode = row.breakerCode
          this.currentRow.bindDomainCode = row.domainCode
          this.$set(this.checkList, currentIndex, this.currentRow)
        }
      } else {
        const currentIndex = this.checkList.findIndex(item => item.breakerCode === this.currentRow.breakerCode)
        this.currentRow.bindBreakerName = ""
        this.currentRow.bindBreakerCode = ""
        this.currentRow.bindDomainCode = ""
        this.$set(this.checkList, currentIndex, this.currentRow)
      }
      this.setCurrent()
      this.rightTable.map((item, index) => this.$set(this.rightTable[index], "isChecked", false))
      this.rightTableLeft.map((item, index) => this.$set(this.rightTableLeft[index], "isChecked", false))
      this.rightTableRight.map((item, index) => this.$set(this.rightTableRight[index], "isChecked", false))
    },
    // 综合用能选择节点树
    handleCheckChange1(data, flag) {
      console.log(data, flag)
      this.leftCheckedKeys = data.map(item => item.breakerCode)
      console.log(this.leftCheckedKeys)
      // this.checkList = data
      this.pageNo = 1
      this.loadCheckList()
    },
    loadCheckList() {
      this.cancelRequest(api.findControlStrategyByBreakerCodes.url)
      let obj = {
        "projectId": this.getStationCode,
        "breakerCodes": this.leftCheckedKeys,
        "pageNum": this.pageNo,
        "pageSize": this.pageSize
      }
      http(api.findControlStrategyByBreakerCodes, obj).then(res => {
        this.checkList = res.records
        this.total = res.total
      })
    }
  }
}
</script>

<style lang="less" scoped>
.add-model-container {
  height: 600px;
  width: 100%;
  display: flex;
  overflow: hidden;
  // align-items: center;
  .left-tree {
    width: 300px;
    height: 100%;
    overflow: auto;
    flex-shrink: 0;
    border: 1px solid #e4e4e4;
  }

  .right-form {
    margin-left: 16px;
    flex: 1;
    display: flex;
    flex-direction: column;
    padding-bottom: 16px;
    box-sizing: border-box;
    overflow: hidden;

    &-top {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      position: relative;

      .top-table {
        z-index: 10000;
        margin-bottom: 16px;
      }
    }

    &-bot {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      .bot-table {
        flex: 1;
        overflow: hidden;
        display: flex;
        flex-direction: column;

        &-content {
          margin-bottom: 16px;
          flex: 1;
          overflow: hidden;
          display: flex;

          .single-table {
            overflow: hidden;
            max-height: 100% !important;
          }

          .double-table {
            display: flex;
            overflow: hidden;
            flex: 1;

            &-content {
              overflow: hidden;
              max-height: 100% !important;
            }

            .el-table {
              width: 50%;

              & + .el-table {
                border-left: none;
              }
            }
          }
        }
      }

      .top-select {
        flex-shrink: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }

    .red-text {
      color: var(--error);
    }

    .search-input {
      width: 300px;
    }
  }

  // /deep/ .el-table.fixed-height .el-table__body-wrapper {
  //   height: 90% !important;
  //   overflow: auto;
  // }
}
</style>
