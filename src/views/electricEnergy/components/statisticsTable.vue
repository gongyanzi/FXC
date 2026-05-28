<template>
  <div class="statisticsTable">
    <div class="sear-head">
      <div>
        <span class="title">用电列表</span>
        <span>单位：kW·h</span>
      </div>
      <el-button
          icon="el-icon-download"
          class="eleBtnClass"
          @click="exportToExcel">
      </el-button>
    </div>

    <el-table
        v-if="isSimpleTable"
        :data="tableData"
        show-summary
        :summary-method="getSummaries"
    >
      <el-table-column
          v-for="(headItem, index) in tableHeadData"
          :key="index"
          :prop="index === 0 ? 'domainName' : 'col' + index"
          :label="headItem"
          :min-width="120"
          :show-overflow-tooltip="index === 0"
      />
    </el-table>
    <el-table
        v-else
        ref="table"
        v-loading="loading"
        :data="tableData"
        class="fixed-height complex-table"
        height="300"
        show-summary
        :summary-method="getSummariesComplex">
      <el-table-column
          v-for="(headItem, index) in tableHeadData"
          :key="index"
          :prop="index === 0 ? 'domainName' : 'col' + index"
          :label="headItem"
          :min-width="120"
          :fixed="index === 0 ? 'left' : false"
          :show-overflow-tooltip="index === 0"
          :class-name="index === 0 ? 'domain-col' : ''"
      />

    </el-table>


    <el-pagination class="pagination" :current-page="pageObj.pageNo" :page-size="pageObj.pageSize"
                   :page-sizes="[10, 20, 50]" :total="total" layout="total, sizes, prev, pager, next, jumper"
                   @current-change="handleCurrentChange" @size-change="handleSizeChange" background></el-pagination>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn, Tooltip} from "element-ui"

export default {
  name: "statisticsTable",
  components: {
    elTooltip: Tooltip,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      communicationStatus: [],
      largeGroups: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      loading: false,
      allLoaded: false,
      isLoadingMore: false,
      activeName: "0",
      runningState: "维护中",
      pageObj: {
        pageNo: 1,
        pageSize: 10
      },
      searchObj: {
        breakerName: "",
        offlineType: "",
        breakerLargeType: ""
      },
      total: 0,
      tableData: [],
      requestTimer: null,
      tableHeadData: [],
      totalRow: []
    }
  },
  props: {
    treeNodeData: Object,
    searchParams: Object
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationInfo"]),
    isSimpleTable() {
      return (this.tableHeadData.length - 1) <= 10
    }
  },
  watch: {
    treeNodeData: {
      handler() {
        if (this.treeNodeData && this.searchParams) {
          this.debounceGetDatas()
        }
      },
      immediate: false, // 避免初始触发
      deep: true
    },
    searchParams: {
      handler(newVal, oldVal) {
        if (newVal && (!oldVal ||
            newVal.dateType !== oldVal.dateType ||
            newVal.dateTime !== oldVal.dateTime)) {
          this.debounceGetDatas()
        }
      },
      deep: true,
      immediate: false
    }
  },
  mounted() {

  },
  beforeDestroy() {

  },
  methods: {
    formatDateTime(dateType, dateTime) {
      if (dateType === "year") {
        return dateTime + "-01-01"
      } else if (dateType === "month") {
        return dateTime + "-01"
      } else {
        return dateTime
      }
    },
    debounceGetDatas() {
      if (!this.treeNodeData.domainCode) return


      clearTimeout(this.requestTimer)
      this.requestTimer = setTimeout(() => {
        this.loadAssetTable()
      }, 400) // 防抖延迟
    },
    getCellData(row, columnIndex) {

      if (columnIndex === 0) {
        return row.domainName
      }

      const timeKey = this.tableHeadData[columnIndex]
      return row[timeKey] || "--"
    },


    handleScroll(e) {
      const target = e.target

      if (
          target.scrollTop + target.clientHeight >=
          target.scrollHeight - 20
      ) {
        this.loadMoreData()
      }
    },

    loadMoreData() {
      if (this.loading || this.allLoaded) {
        return
      }

      this.loading = true
      const nextPage = this.pageObj.pageNo + 1

      http(api.queryPageList, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        dateType: this.searchParams.dateType,
        dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime),
        pageNo: nextPage,
        pageSize: this.pageObj.pageSize
      }).then(res => {
        const records = res.records || []


        if (records.length) {
          const newData = this.buildUsageRow(
              res.records || [],
              this.searchParams.dateType,
              this.tableHeadData
          )
          this.tableData.push(...newData)
          this.pageObj.pageNo = nextPage
        }


        const total = res.total || 0
        const loadedCount = this.pageObj.pageNo * this.pageObj.pageSize

        // if (loadedCount >= total || records.length < this.pageObj.pageSize) {
        //   this.allLoaded = true
        // }

        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    exportToExcel() {
      http(api.queryTrendExport,
          {
            projectId: this.getStationCode,
            domainCode: this.treeNodeData.domainCode,
            dateType: this.searchParams.dateType,
            dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime)
          })
          .then(res => {

            const str = this.getStationInfo?.projectName
                + "_" + this.searchParams?.dateTime
                + "_" + "用电排名"
            const url = window.URL.createObjectURL(new Blob([res]))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", str + ".xlsx")
            document.body.appendChild(link)
            link.click()
          })
          .catch(error => {
            console.error("导出请求失败:", error)
            this.$message.error("导出请求失败，请重试")
          })
    },

    async loadTotalRow() {
      await http(api.queryListTotal, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        dateType: this.searchParams.dateType,
        dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime)
      }).then(res => {

        this.totalRow = this.buildUsageRow([res], this.searchParams.dateType, this.tableHeadData)[0] || []


      }).catch(() => {
        // 请求失败可置空
        this.totalRow = []
      })
    },
    async loadAssetTable() {
      this.loading = true
      this.allLoaded = false
      this.tableData = []

      this.$nextTick(async () => {
        await this.loadTableHead()
        await this.loadTableBody()
        await this.loadTotalRow()
      })
    },

    async loadTableHead() {
      // 表头数据组装
      await http(api.queryTimeList, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        dateType: this.searchParams.dateType,
        dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime),
        pageNo: this.pageObj.pageNo,
        pageSize: this.pageObj.pageSize
      }).then((res) => {
        // debugger
        if (this.searchParams.dateType === "day") {
          this.tableHeadData = this.extractTimeOnly(res)
          this.tableHeadData.unshift("区域名称")
        } else if (this.searchParams.dateType === "month") {
          this.tableHeadData = res
          this.tableHeadData.unshift("区域名称")
        } else if (this.searchParams.dateType === "year") {
          this.tableHeadData = res
          this.tableHeadData.unshift("区域名称")
        }
        console.log("=====", this.tableHeadData)
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    async loadTableBody() {
      // 表体数据
      await http(api.queryPageList, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        dateType: this.searchParams.dateType,
        dateTime: this.formatDateTime(this.searchParams.dateType, this.searchParams.dateTime),
        pageNo: this.pageObj.pageNo,
        pageSize: this.pageObj.pageSize
      }).then((res) => {
        this.total = res.total || 0
        // this.pageObj.pageNo = 1

        this.tableData = this.buildUsageRow(
            res.records || [],
            this.searchParams.dateType,
            this.tableHeadData
        )
      }).catch(() => {
      })
    },

    extractTimeOnly(dateTimeArray) {
      if (!dateTimeArray || !Array.isArray(dateTimeArray)) {
        return []
      }

      return dateTimeArray.map(dateTimeStr => {
        if (dateTimeStr && typeof dateTimeStr === "string") {
          const timePart = dateTimeStr.split(" ")[1]
          return timePart || ""
        }
        return ""
      })
    },
    buildUsageRow(list, dateType, tableHeadData) {
      if (!Array.isArray(list)) {
        return []
      }

      const timeHeaders = tableHeadData?.slice(1) || []

      return list.map(item => {
        const row = {domainName: item.domainName}

        timeHeaders.forEach((_, index) => {
          row[`col${index + 1}`] = 0
        })

        let usageMap = {}

        if (Array.isArray(item.usageData)) {
          item.usageData.forEach(obj => {
            if (obj && typeof obj === "object") {
              Object.assign(usageMap, obj)
            }
          })
        }

        Object.entries(usageMap).forEach(([timeKey, value]) => {
          let matchKey = ""

          if (dateType === "day") {
            // 2025-12-18 01:00 → 01:00
            matchKey = timeKey.split(" ")[1]
          } else if (dateType === "month") {
            // 2025-12-01 → 2025-12-01
            matchKey = timeKey
          } else if (dateType === "year") {
            matchKey = timeKey
          }

          const colIndex = timeHeaders.findIndex(
              header => header === matchKey
          )

          if (colIndex !== -1) {
            row[`col${colIndex + 1}`] = Number(value ?? 0)
          }
        })

        return row
      })
    },
    handleSizeChange(size) {
      this.pageObj.pageSize = size
      this.pageObj.pageNo = 1
      this.loadAssetTable()
    },
    handleCurrentChange(page) {
      this.pageObj.pageNo = page
      this.loadAssetTable()
    },
    getSummaries({ columns }) {
      return columns.map(column => {
        const rawValue = this.totalRow?.[column.property]

        const showValue =
          rawValue === null || rawValue === undefined || rawValue === ''
            ? '--'
            : String(rawValue)

        // 是否需要 tooltip（超过 6 个字符）
        const needTooltip = showValue.length > 5

        if (!needTooltip) {
          return <span>{showValue}</span>
        }

        return (
          <el-tooltip
            effect="dark"
            placement="top"
            content={showValue}
          >
        <span style="cursor:pointer">
          {showValue}
        </span>
          </el-tooltip>
        )
      })
    },
    getSummariesComplex({ columns }) {
      return columns.map((column, index) => {
        const rawValue = this.totalRow?.[column.property]
        const fullValue =
            rawValue == null || rawValue === ''
                ? '--'
                : String(rawValue)

        // 只处理合计行第一列
        if (index === 0) {
          const maxLen = 6
          const needEllipsis = fullValue.length > maxLen
          const shortValue = needEllipsis
              ? fullValue.slice(0, maxLen) + '…'
              : fullValue

          if (!needEllipsis) return shortValue

          return (
              <el-tooltip content={fullValue} placement="top">
          <span style="cursor:pointer;white-space:nowrap;">
            {shortValue}
          </span>
              </el-tooltip>
          )
        }

        return fullValue
      })
    }

  }
}
</script>

<style lang="less" scoped>
.statisticsTable {
  width: 100%;
  height: calc(100% - 16px);
  background: var(--eleWhiteStyl);
  border-radius: 24px;
  margin-top: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;

  ::v-deep .el-table {
    overflow: hidden;
    flex: none;
    max-height: 77%;

    .el-table__body-wrapper {
      max-height: 66.7% !important;
      overflow: auto;
    }

    // 设置表格为空时的背景颜色
    .el-table__empty-block {
      background-color: var(--eleTableBodyStyl) !important;
    }

    // 设置空数据文本的样式
    .el-table__empty-text {
      color: var(--fontColorSecondary) !important;
    }
  }

  ::v-deep .el-table td {
    background-color: var(--eleTableBodyStyl) !important;
  }

  ::v-deep .el-table .el-table__footer-wrapper,
  ::v-deep .el-table .el-table__fixed-footer-wrapper {
    tbody tr {
      td.el-table__cell {
        //background: var(--backgroundTransparent40) !important;
      }
    }
  }

  ::v-deep .el-drawer__header, ::v-deep.iw-drawer-footer {
    display: none;
  }

  ::v-deep .iw-drawer-body {
    padding: 0;
  }

  .sear-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    span {
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 16px;
      color: var(--fontColorTitle) !important;
      line-height: 16px;
      text-align: left;
      font-style: normal;
    }

    .title {
      font-weight: 600;
      font-size: 20px;
      margin-right: 24px;
    }
  }

  .products {
    display: flex;

    .products_left {
      width: 100px;
      margin-right: 16px;

      .img_box {
        width: 100px;
        height: 100px;
        border-radius: 4px;
        border: 1px solid var(--border);
        text-align: center;
        line-height: 160px;
        margin-bottom: 8px;

        .content_left_bg {
          width: 41px;
          height: 68px;
        }
      }
    }

    .products_right {
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .p2 {
        display: flex;
        align-items: center;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: var(--fontColorRegular);
        line-height: 16px;
        cursor: pointer;

        span {
          display: inline-block;
          width: 90px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}

.warnCont, .normalCont {
  width: 52px;
  height: 32px;
  background: var(--defaultButtonAlpha10Per);
  border-radius: 16px;
  border: 1px solid var(--defaultButtonAlpha20Per);
  line-height: 32px;
  border-radius: 16px;
  color: var(--fontColorSecondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 6px;
  font-size: 14px;
}

.normalCont {
  background: var(--decideButtonAlpha10Per);
  border: 1px solid var(--decideButtonAlpha20Per);
  color: var(--decideButton);
}

.warnCont {
  color: var(--fontColorSecondary);
}

.normalCont {
  color: var(--decideButton);
}

.warn1 {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.realTime {
  margin-top: 10px;
}

.faults {
  color: var(--error);
}

.warning {
  color: var(--warn);
}

.normal {
  color: #00D8C3;
}

.el-dropdown-link {
  cursor: pointer;
  color: var(--themeColor);
}

.pagination {
  margin-top: 10px;
}

::v-deep .el-table .cell.el-tooltip {
  display: inline-block !important;
  line-height: 45px;
  // height: 40px;
}

::v-deep .el-table {
  border-radius: 24px;
  border: 1px solid var(--border) !important;
}

::v-deep .el-table .el-table__body-wrapper {
  border-bottom: none !important;
  background: var(--eleTableBodyStyl) !important;
}

.signalicon {
  width: 25px;
  height: 25px;
}

.closing {
  width: 100px;
  color: #fff;
  background: #D92B38;
  box-shadow: inset -8px -12px 8px 0px rgba(20, 21, 24, 0.2), inset 8px 12px 8px 0px rgba(255, 255, 255, 0.05);
}

.opening {
  width: 100px;
  color: #fff;
  background: #00D8C3;
  box-shadow: inset -8px -12px 8px 0px rgba(20, 21, 24, 0.2), inset 8px 12px 8px 0px rgba(255, 255, 255, 0.05);
}

::v-deep .cell {
  display: block !important;
  min-height: auto !important;
}

.el-icon-question {
  cursor: pointer;
}

::v-deep .el-button--default {
  padding: 10px;
  border-radius: 8px;
  font-size: 16px;
}

.el-select {
  width: 240px;
}

::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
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

.fixed-bottom-row {
  display: flex;
  border-top: none;
  position: sticky;
  height: 56px;
  line-height: 32px;
  bottom: 16px;
  z-index: 100;
  border-radius: 0 0 24px 24px;
}

.fixed-cell {
  padding: 12px 8px;
  width: 120px;
  text-align: left;
  font-weight: bold;
}

.fixed-cell:last-child {
  border-right: none;
}

.eleBtnClass {
  width: 40px !important;
  height: 40px !important;
  background: rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  border: var(--btnBorder) !important;
}

:deep(.domain-col .cell) {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:deep(.el-table th.el-table__cell.is-leaf) {
  background: var(--backgroundTransparent40) !important;
}
:deep(.complex-table .el-table__footer-wrapper .cell),
:deep(.complex-table .el-table__fixed-footer-wrapper .cell) {
  white-space: nowrap !important;
}

:deep(.el-table__footer-wrapper .cell),
:deep(.el-table__fixed-footer-wrapper .cell) {
  white-space: nowrap !important;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
