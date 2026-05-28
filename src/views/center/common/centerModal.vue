<template>
  <el-dialog :close-on-click-modal="false" :title="title" :visible="visible" class="center-modal"
             width="50%" @close="close">
    <template v-if="visible">
      <div class="filters">
        <slot name="filter-slot"/>
      </div>
      <el-table v-if="hasTable" :data="tableList" :default-sort="defaultSort"
                :header-cell-style="{ background: 'none'}" :header-row-style="{ background: 'none'}"
                :height="300" class="fixed-height center-modal-table" highlight-current-row @cell-click="handleCellClick"
                row-class-name="table-row" row-key="breakerCode" style="width: 100%"
                @sort-change="handleTableSortChange">
        <slot name="table-items"/>
      </el-table>
      <el-pagination v-if="hasPagination" :current-page="pageNo" :page-size="pageSize" :page-sizes="[10, 20, 50]"
                     :total="total" background layout="total,sizes,prev, pager, next, jumper"
                     popper-class="center-dropdown"
                     @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
    </template>
  </el-dialog>
</template>

<script>
import {Dialog, Table} from "element-ui"

export default {
  name: "centerModal",
  components: {
    elDialog: Dialog,
    elTable: Table
  },
  props: {
    title: String,
    visible: Boolean,
    hasTable: Boolean,
    tableList: Array,
    hasPagination: Boolean,
    pageNo: Number,
    pageSize: Number,
    total: Number,
    defaultSort: {}
  },
  methods: {
    handleTableSortChange(params) {
      this.$emit("tableSortChange", params)
    },
    close() {
      this.$emit("close")
    },
    handleSizeChange(newSize) {
      this.$emit("changeSize", newSize)
    },
    handleCurrentChange(newPage) {
      this.$emit("changePage", newPage)
    },
    handleCellClick(row, column, cell, event) {
      this.$emit("cellClick", row, column, cell, event)
    }
  }
}
</script>

<style lang="less" scoped>
.el-select-dropdown.el-popper {
  z-index: 999999999;
}

.center-modal {
  display: flex;

  /deep/ .el-dialog {
    background: url('../../../assets/dark/centerModalbg2.png') no-repeat;
    background-size: 100% 100%;
    height: calc(100% - 28rem);
    display: flex;
    flex-direction: column;
    margin-top: 11rem !important;

    .el-dialog__header {
      padding: 5px 0;

      .el-dialog__title {
        font-size: 18px !important;
        font-weight: 600;
        color: #FFFFFF;
        line-height: 60px;
        text-shadow: 0 2px 20px #00FFCE;
      }

      .el-dialog__close {
        color: #00FED4;
        background: fade(#18AB9A, 20%);
        font-size: 23px;
        margin-top: 10px;
      }
    }

    .el-dialog__body {
      padding: 5px 20px 20px;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .filters {
        background: linear-gradient(90deg, fade(#00FFE7, 12%) 0%, rgba(0, 255, 231, 0) 100%);
        padding: 10px 20px;
        display: flex;

        .el-input__inner {
          background: rgba(0, 255, 230, 0.06) !important;
          border-radius: 4px !important;
          border: 1px solid #00FFE6 !important;
          color: #00FFCE !important;
          text-shadow: 0px 3px 29px #00FFCE;

          &::placeholder {
            color: #829099 !important;
          }
        }
      }

      .el-table {
        background: none !important;
        margin-top: 10px;
        flex: unset;

        .el-table__header-wrapper {
          background: transparent !important;
        }

        .el-table__body-wrapper, .el-table__header-wrapper {
          border-bottom: 1px solid fade(#00FFE6, 20%) !important;
        }

        .el-table__body-wrapper, .el-table__empty-block, tr {
          background: none !important;
        }

        th {
          border-bottom: none !important;
          text-align: start;
          font-size: 16px !important;
          font-weight: 400;
          color: #00FFE6 !important;
          line-height: 22px !important;
        }

        td {
          border-bottom: none !important;
          text-align: start;
          font-size: 14px;
          font-weight: 500;
          color: #FFFFFF !important;
          line-height: 20px;
          background: none !important;
        }

        .sort-caret.ascending {
          border-bottom-color: rgba(13, 95, 89, 1) !important;
        }

        .ascending .sort-caret.ascending {
          border-bottom-color: rgba(0, 255, 230, 1) !important;
        }

        .sort-caret.descending {
          border-top-color: rgba(13, 95, 89, 1) !important;
        }

        .descending .sort-caret.descending {
          border-top-color: rgba(0, 255, 230, 1) !important;
        }

        .el-table__body-wrapper {
          tr.current-row td, tr.hover-row td {
            background: fade(#00FFE6, 6%) !important;
          }

          .el-table__row:nth-of-type(odd) {
            background: fade(#00FFE6, 6%) !important;
          }

          &::-webkit-scrollbar {
            width: 5px !important;
            height: 5px !important;
          }

          /*正常情况下滑块的样式*/

          &::-webkit-scrollbar-thumb {
            background-color: rgba(23, 173, 156, 1) !important;
            border-radius: 10px !important;
            -webkit-box-shadow: inset1px1px0rgba(0, 0, 0, 0.1) !important;
          }

          /*鼠标悬浮在该类指向的控件上时滑块的样式*/

          &:hover::-webkit-scrollbar-thumb {
            background-color: rgba(23, 173, 156, 1) !important;
            border-radius: 10px !important;
            -webkit-box-shadow: inset1px1px0rgba(0, 0, 0, 0.1) !important;
          }

          /*正常时候的主干部分*/

          &::-webkit-scrollbar-track {
            border-radius: 10px !important;
            -webkit-box-shadow: inset006pxrgba(0, 0, 0, 0) !important;
            background-color: rgba(23, 173, 156, 0.2) !important;
          }
        }

      }

      .el-pagination {
        margin-top: 10px;
        color: #829099 !important;
        font-size: 14px !important;

        li {
          &.active {
            background-color: var(--decideButton) !important;
          }

          &:hover {
            color: #fff !important;
          }
        }

        .el-input__inner {
          border: 1px solid #00FFE6 !important;
          background: rgba(0, 255, 230, 0.06) !important;
          font-size: 14px;
          border-radius: 4px !important;
          color: #FFFFFF !important;
          line-height: 20px;
        }

        .el-pagination__total, .el-pagination__jump {
          color: rgba(135, 144, 149, 0.8) !important;
        }
      }
    }
  }
}

/deep/ .el-dialog__header {
  padding-left: 20px !important;
}

/deep/ .el-dialog__header {
  border: none !important;
}

/deep/ .el-table {
  border: none !important;
}

/deep/ .center-modal-table th.el-table__cell {
  background: transparent !important;
}
</style>
