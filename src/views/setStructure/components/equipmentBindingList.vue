<template>
  <div class="modal-breaker-list loading-target" ref="container">
    <energy-collection-filter v-model="filter" :tree-data="treeData" :energy-types="energyTypes" class="filter"
                              :domain="filterInstall" :energy-type="energyType"/>
    <div class="table-container" ref="tableContainer" :class="{ 'no-border': isTableContainerMaxHeight }">
      <el-table :height="200" class="fixed-height" :data="tableList" @selection-change="handleTableSelectionChange"
                ref="table" v-loading="isLoading">
        <el-table-column type="selection" width="40px"/>
        <el-table-column label="SN序列号" prop="propertyNumber"/>
        <el-table-column label="设备名称" prop="breakerName"/>
        <el-table-column label="安装位置" prop="cascadeName" min-width="150px"/>
        <el-table-column label="能源类型" prop="energyTypeName" width="80px"/>
        <el-table-column label="操作" :width="isBind ? '96px' : '68px'">
          <span class="operation-button" :class="[isBind ? 'red' : 'green']" slot-scope="{row}"
                @click="handleOperate(row)">
            {{ isBind ? "解除绑定" : "绑定" }}
          </span>
        </el-table-column>
      </el-table>
    </div>
    <div class="list-footer">
      <span class="total">已选 {{ selectedTableList.length }} 项，共 {{ total }} 项</span>
      <span class="page">第 {{ pageNum }} 页，共 {{ totalPage }} 页</span>
      <span class="operation-button" :class="[isBind ? 'red' : 'green']" @click="handleBatchOperate"
            v-show="selectedTableList.length">
        批量{{ isBind ? "解除绑定" : "绑定" }}
      </span>
    </div>
  </div>
</template>

<script>
import EnergyCollectionFilter from "./equipmentBindingFilter.vue"
import {Loading, Table, TableColumn} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import energyScript from "./bindScript"
import {difference} from "lodash"
import {mapMutations} from "vuex"


export default {
  name: "equipmentBindingList",
  props: {
    isBind: Boolean,
    treeData: Array,
    energyTypes: Array,
    energyType: String,
    queryType: {},
    apiMap: {} // {queryBinds, queryUnbinds, bathBind, batchUnbind}
  },
  mixins: [energyScript],
  components: {
    EnergyCollectionFilter,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      filter: {
        installAddress: this.isBind ? {} : this.domain,
        energyType: this.energyType || "",
        breakerCodeOrName: ""
      },
      tableList: [],
      isTableContainerMaxHeight: false,
      selectedTableList: [],
      pageNum: 0,
      pageSize: 50,
      total: 0,
      isLoading: false,
      isOperating: false,
      loadingService: null
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    filterInstall() {
      return this.isBind ? undefined : this.domain
    },
    totalPage() {
      return Math.ceil(this.total / this.pageSize)
    }
  },
  mounted() {
    this.listenTableScroll()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    listenTableScroll() {
      const tableBodyWrapperDom = this.$refs.table.$el.getElementsByClassName("el-table__body-wrapper")[0]
      tableBodyWrapperDom.addEventListener("scroll", () => {
        const halfHeight = tableBodyWrapperDom.clientHeight / 2
        if (this.isLoading || this.tableList.length >= this.total) {
          return
        }
        if (tableBodyWrapperDom.scrollTop >= halfHeight) {
          this.loadTableList()
        }
      })
    },
    handleOperate(breaker) {
      const successCallback = () => this.handleOperateSuccess([breaker])
      this.isOperating = true
      if (this.isBind) {
        if (this.queryType) {
          this.handleUnbind(breaker, successCallback, this.queryType)
        } else {
          this.handleUnbind(breaker, successCallback)
        }
      } else {
        if (this.queryType) {
          this.handleBind(breaker, successCallback, this.queryType)
        } else {
          this.handleBind(breaker, successCallback)
        }
      }
    },
    handleOperateSuccess(breakers) {
      this.tableList = difference(this.tableList, breakers)
      this.$emit("loadTwoBreakerList")
    },
    handleBatchOperate() {
      this.isOperating = true
      const successCallback = () => this.handleOperateSuccess(this.selectedTableList)
      if (this.isBind) {
        if (this.queryType) {
          this.handleBatchUnbind(this.selectedTableList, successCallback, "批量解绑设备成功", this.queryType)
        } else {
          this.handleBatchUnbind(this.selectedTableList, successCallback)
        }
      } else {
        if (this.queryType) {
          this.handleBatchBind(this.selectedTableList, successCallback, "批量绑定设备成功", this.queryType)
        } else {
          this.handleBatchBind(this.selectedTableList, successCallback)
        }
      }
    },
    loadTableList() {
      // if (this.isLoading) {
      //   return
      // }
      this.isLoading = true
      const apiUrl = this.isBind ? this.apiMap.queryBinds : this.apiMap.queryUnbinds
      this.cancelRequest(apiUrl.url)
      this.pageNum++
      const {pageNum, pageSize, getStationCode: projectId, domain: {domainCode}} = this
      const {energyType, breakerCodeOrName, installAddress: {domainCode: installLocation}} = this.filter
      const param = {pageNum, pageSize, projectId, installLocation, domainCode, energyType, breakerCodeOrName}
      http(apiUrl, this.queryType ? {...param, ...{queryType: this.queryType}} : param)
        .then(res => {
          if (this.pageNum <= 1) {
            this.tableList = []
          }
          this.tableList.push(...(res?.records || []))
          this.total = res?.total
        }).catch(() => {
          this.pageNum--
        }).finally(() => this.isLoading = false)
    },
    handleTableSelectionChange(selected) {
      this.selectedTableList = selected || []
    },
    loadFirstPage() {
      this.pageNum = 0
      this.isLoading = false
      this.loadTableList()
    },
    closeLoading() {
      if (this.loadingService) {
        this.loadingService.close()
        this.loadingService = null
      }
    },
    isEqFilter(filterA, filterB) {
      return filterA === filterB
          || (filterA?.energyType === filterB?.energyType
              && filterA?.breakerCodeOrName === filterB?.breakerCodeOrName
              && filterA?.installAddress?.domainCode === filterB?.installAddress?.domainCode)
    }
  },
  watch: {
    tableList() {
      this.$nextTick(() => {
        const tableBodyWrapper = this.$refs.tableContainer.getElementsByClassName("el-table__body-wrapper")[0]
        const tableBody = tableBodyWrapper?.getElementsByClassName("el-table__body")[0]
        this.isTableContainerMaxHeight = tableBody.clientHeight > tableBodyWrapper.clientHeight
      })
    },
    filter: {
      handler(newV, oldV) {
        if (!this.isEqFilter(newV, oldV)) {
          this.loadFirstPage()
        }
      },
      immediate: true
    },
    isOperating() {
      if (this.isOperating) {
        this.closeLoading()
        this.loadingService = Loading.service({
          target: this.$refs.container,
          fullscreen: false,
          background: document.documentElement.style.getPropertyValue("--backgroundTransparent30")
        })
      } else {
        this.closeLoading()
      }
    }
  }
}
</script>

<style scoped lang="less">
.modal-breaker-list {
  display: inline-flex;
  flex-direction: column;
  overflow: hidden;

  .filter {
    margin: 16px;
  }

  .table-container {
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &:not(.no-border) {
      border-bottom: 1px solid var(--border);
    }

    .fixed-height {
      border: none !important;

      /deep/ .el-table-column--selection {
        .cell .el-checkbox {
          margin-left: 6px;
        }
      }

      /deep/ .el-table__body-wrapper {
        border-bottom: none !important;
      }
    }
  }

  .list-footer {
    padding: 0 10px 0 16px;
    height: 40px;
    display: flex;
    align-items: center;
    border-top: 1px solid var(--border);
    margin-top: auto;
    flex-shrink: 0;

    .total,
    .page {
      font-size: 15px;
      font-weight: 400;
      color: var(--fontColorSecondary);
      line-height: 16px;
    }

    .total {
      margin-right: 16px;
    }

    .operation-button {
      margin-left: auto;
    }
  }
}

.operation-button {
  line-height: 32px;
  padding: 0 10px;
  font-size: 14px;
}
</style>
