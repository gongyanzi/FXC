<template>
  <div class="error-warning-wrapper">
    <div class="head">
      <slot name="filter-left"/>
      <record-filter v-bind="$attrs"
                     v-if="moreFilterFormItems"
                     :more-filter-form="moreFilterForm"
                     :more-filter-form-items="moreFilterFormItems"
                     :moreFilterPlaceholder="moreFilterPlaceholder"
                     @submit="(form) => $emit('search', form)"
      >
      </record-filter>
    </div>
    <div class="wrap">
      <slot name="batchBtn"></slot>
      <div class="main-content scrollWarrp">
        <el-table id="hidden-table" :data="tableList" style="width: 100%" :max-height="height" class="fixed-height"
                  @selection-change="handleSelectionChange" @sort-change="changeSort">
          <slot name="table-items"/>
        </el-table>
        <div class="footer-wrapper">
          <slot name="footer"/>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import {Table} from "element-ui"
import RecordFilter from "./filter/recordFilter.vue"

export default {
  name: "recordLayout",
  components: {
    RecordFilter,
    elTable: Table
  },
  data() {
    return {
      multipleSelection: []
    }
  },
  props: {
    moreFilterForm: {
      type: Object
    },
    moreFilterFormItems: {
      type: Array
    },
    tableList: {
      type: Array
    },
    moreFilterPlaceholder: {
      type: String
    },
    height: {
      type: String,
      default: "100%"
    }
  },
  methods: {
    handleSelectionChange(val) {
      this.multipleSelection = []
      val.forEach(item => {
        this.multipleSelection.push(item.id)
      })
      this.$emit("handleSelectChange", this.multipleSelection)
    },
    // 排序
    changeSort(val) {
      this.$emit("handleSortChange", val)
    }
  }
}
</script>
<style lang="less" scoped>
#hidden-table{
  display: inline-block;
}
.error-warning-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 0;

  .head {
    padding: 0 16px;
    display: flex;
    justify-content: space-between;
  }

  .wrap {
    background: var(--background1stLvContainer);
    margin: 16px;
    padding: 16px;
    border-radius: 8px;
    flex: 1;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .main-content {
    display: flex;
    max-height: 100%;
    flex-direction: column;
    overflow: hidden;
    flex: 1;
    margin-top: 16px;

    .footer-wrapper {
      flex-shrink: 0;
      display: flex;
      margin-top: 20px;
      justify-content: center;
    }
  }
}
.el-table .el-table__body-wrapper {
    border-bottom: none;
}
.el-table{
    border-bottom: 1px solid var(--border);
}
</style>
