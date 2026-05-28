<template>
  <div>
    <div class="header-left">
      <el-select v-model="searchObj.energyType" clearable @change="energyTypeChange" placeholder="用电类型">
        <el-option v-for="item in energyOptions" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-input v-model="searchObj.domainName" placeholder="区域名称" suffix-icon="el-icon-search"
                clearable @input="cascadeNameSearch"></el-input>
      <el-input v-model="searchObj.breakerName" placeholder="设备名称" suffix-icon="el-icon-search"
                clearable @input="breakerNameSearch"></el-input>
      <div v-if="!isShowCheckDeviceList" class="date-types">
        <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
              @click="changeDate(item)">
          {{ item.label }}
        </span>
      </div>
    </div>
    <el-table ref="table" :data="tableList"
              class="fixed-height"
              width="100%"
              max-height="400"
              @select="handleRowSelect"
              @select-all="handleSelectAll"
              @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="!isShowCheckDeviceList" type="selection" min-width="55"/>
      <el-table-column label="设备名称" prop="breakerName" show-overflow-tooltip min-width="120">
      </el-table-column>
      <el-table-column label="区域" prop="cascadeName" show-overflow-tooltip min-width="150">
        
      </el-table-column>
      <el-table-column label="用电类型" prop="type" min-width="100"/>
    </el-table>
    <el-pagination background :current-page="paginationData.pageNo" :page-size="paginationData.pageSize"
                   :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper"
                   @size-change="handlePageSizeChange" @current-change="handleCurrentPageChange"/>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {Table, TableColumn} from "element-ui"

export default {
  name: "deviceList",
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    isShowCheckDeviceList: Boolean, // 查看设备
    isShowDeviceList: Boolean, // 选择设备
    rowData: Object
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
      filteredSelectedList: [],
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
  },
  watch: {
    isAnyDeviceListShow: {
      handler(val) {
        if (val) {
         this.paginationData.pageNo = 1
          // 设置timingId从父组件传递的rowData
          if (this.rowData.see) {
            this.searchObj.timingId = this.rowData.timingId || ""
          }
          this.loadLargeTypeEnergyList()
          this.queryList()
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
      this.paginationData.pageNo = 1

      this.isPageChanging = true
      if (item.id === "1") {
        // this.renderSelectedList()
        this.querySelectedList(true)
      } else {
        this.queryList()
      }
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    // 获取用电类型下拉框数据
    loadLargeTypeEnergyList() {
      http(api.queryDictList, {dictCode: "electric_type"}).then(res => this.energyOptions = res || [])
    },
    energyTypeChange(value) {
      this.isPageChanging = true
      this.searchObj.energyType = value
      this.paginationData.pageNo = 1
      this.queryList()
    },
    cascadeNameSearch(value) {
      this.isPageChanging = true
      this.searchObj.domainName = value
      this.paginationData.pageNo = 1
      this.queryList()
    },
    breakerNameSearch(value) {
      this.isPageChanging = true
      this.searchObj.breakerName = value
      this.paginationData.pageNo = 1
      this.queryList()
    },
    getEquipmentList() {
      http(api.queryBreakerList, {
        projectId: this.getStationCode,
        ...this.paginationData,
        ...this.searchObj,
        // timingId: this.searchObj.timingId || (this.rowData && this.rowData.timingId) || ""
        timingId: this.rowData.see ? this.rowData.timingId || (this.rowData && this.rowData.timingId) || "" : ""
        // ...this.rowData
      }).then((res) => {
        this.tableList = res.records
        this.total = res.total

        this.$nextTick(() => {
          if (this.activeDate === "0") {
            this.updateSelections()
          }
          this.isPageChanging = false
        })
      })
    },
    handleCurrentPageChange(current) {
      this.paginationData.pageNo = current
      if (this.activeDate === "1") {
        this.renderSelectedList()
      } else {
        this.isPageChanging = true
        this.queryList()
      }
    },
    handlePageSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      if (this.activeDate === "1") {
        this.renderSelectedList()
      } else {
        this.isPageChanging = true
        this.queryList()
      }
    },
    handleSelectionChange(currentPageSelection) {
      if (this.isPageChanging) return

      if (this.activeDate === "1") {
        return
      }

      const currentPageCodes = this.tableList.map(row => row.breakerCode)

      this.multipleSelection = this.multipleSelection.filter(
          item => !currentPageCodes.includes(item.breakerCode)
      )

      currentPageSelection.forEach(row => {
        if (!this.multipleSelection.some(item => item.breakerCode === row.breakerCode)) {
          this.multipleSelection.push(row)
        }
      })
    },

    handleRowSelect(selection, row) {
      if (this.activeDate !== "1") return

      const exists = selection.some(
          item => item.breakerCode === row.breakerCode
      )

      if (!exists) {
        this.multipleSelection = this.multipleSelection.filter(
            item => item.breakerCode !== row.breakerCode
        )

        this.filteredSelectedList = this.filteredSelectedList.filter(
            item => item.breakerCode !== row.breakerCode
        )

        this.renderSelectedList()
      }
    },
    handleSelectAll(selection) {
      if (this.activeDate !== "1") return

      if (selection.length === 0) {
        const currentCodes = this.tableList.map(i => i.breakerCode)

        this.multipleSelection = this.multipleSelection.filter(
            item => !currentCodes.includes(item.breakerCode)
        )

        this.renderSelectedList()
      }
    },
    setInitialSelection(selectedCodes) {
      this.$nextTick(() => {
        // 根据breakerCode匹配数据并设置选中状态
        if (selectedCodes && selectedCodes.length > 0) {
          this.multipleSelection = selectedCodes

          this.$refs.table.clearSelection()

          this.updateSelections()
        }
      })
    },
    updateSelections() {
      const selectedBreakerCodes = new Set(
          this.multipleSelection
              .map(item => typeof item === "string" ? item : item?.breakerCode)
              .filter(code => code !== undefined && code !== null)
      )

      this.tableList.forEach(row => {
        if (selectedBreakerCodes.has(row.breakerCode)) {
          this.$refs.table.toggleRowSelection(row, true)
        }
      })
    },
    renderSelectedList() {
      this.isPageChanging = true

      const source = this.filteredSelectedList || this.multipleSelection
      const pageSize = this.paginationData.pageSize

      const maxPage = Math.max(1, Math.ceil(source.length / pageSize))

      if (this.paginationData.pageNo > maxPage) {
        this.paginationData.pageNo = maxPage
      }

      const pageNo = this.paginationData.pageNo

      const start = (pageNo - 1) * pageSize
      const end = start + pageSize

      this.tableList = source.slice(start, end)
      this.total = source.length

      this.$nextTick(() => {
        this.$refs.table.clearSelection()
        this.updateSelections()
        this.isPageChanging = false
      })
    }
    ,
    queryList() {
      if (this.activeDate === "1") {
        this.querySelectedList()
      } else {
        this.getEquipmentList()
      }
    },
    querySelectedList(resetPage = false) {
      if (resetPage) {
        this.paginationData.pageNo = 1
      }

      this.isPageChanging = true

      let list = [...this.multipleSelection]

      const { energyType, domainName, breakerName } = this.searchObj

      if (energyType) {
        list = list.filter(i => i.energyType === energyType)
      }

      if (domainName) {
        list = list.filter(i => i.cascadeName?.includes(domainName))
      }

      if (breakerName) {
        list = list.filter(i => i.breakerName?.includes(breakerName))
      }

      list = this.sortByBreakerName(list)

      this.filteredSelectedList = list

      this.total = list.length

      this.renderSelectedList()
    },
    /**
     * 按设备名称 breakerName 排序
     * 规则：
     * 1. 首字符是数字的排前面
     * 2. 同类中按中文拼音排序
     * 3. 类型权重：数字 0，英文 1，中文 2
     */
    sortByBreakerName(list = []) {
      return [...list].sort((a, b) => {
        const nameA = a.breakerName || ''
        const nameB = b.breakerName || ''

        const firstA = nameA.charAt(0)
        const firstB = nameB.charAt(0)

        const getTypeWeight = (char) => {
          if (/^\d$/.test(char)) return 0
          if (/^[a-zA-Z]$/.test(char)) return 1
          return 2
        }

        const typeA = getTypeWeight(firstA)
        const typeB = getTypeWeight(firstB)

        if (typeA !== typeB) {
          return typeA - typeB
        }

        if (typeA === 0) {
          const numA = Number(firstA)
          const numB = Number(firstB)

          if (numA !== numB) {
            return numA - numB
          }
        }
        
        return nameA.localeCompare(nameB, 'zh-Hans-CN', {
          numeric: true,
          sensitivity: 'base'
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.header-left {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;

  .el-input {
    width: 200px;
  }

  .el-select {
    width: 200px;
  }
}

.el-pagination {
  margin-top: 16px;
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

.date-types {
  margin-left: auto;
  display: flex;
  align-items: center;
  width: 240px;
  height: 34px;
  background: var(--timeSwitchBg);
  border-radius: 17px;
  border: 1px solid var(--border);
  // margin-left: auto;
  .type {
    width: 50%;
    height: 32px;
    line-height: 32px;
    text-align: center;
    border-radius: 17px;
    color: #C9CDD4;
    cursor: pointer;
    font-size: 14px;
    color: var(--fontColorRegular);
    font-weight: 400;
    box-sizing: border-box;

    &.active {
      background: var(--themeColor);
      color: #FFFFFF !important;
      box-shadow: inset 0px -1px 8px 0px rgba(255, 255, 255, 0.25);
    }
  }
}
</style>
