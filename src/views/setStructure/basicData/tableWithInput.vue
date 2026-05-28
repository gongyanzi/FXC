<template>
  <div class="table-with-input">
    <el-table :data="tableList" class="fixed-height" :height="200" ref="table">
      <el-table-column label="序号" type="index" :width="indexWidth" :index="index => index + 1"/>
      <el-table-column :label="nameColLabel" :width="nameWidth">
        <el-input slot-scope="{row, $index}" v-model.trim="row[nameColProp]" @blur="handleBlur(row, $index)"
                  size="small" class="name" :class="{error: isUniqInput && duplicateMap[$index]}" maxlength="20"/>
      </el-table-column>
      <el-table-column label="操作" :width="operateWidth">
        <div class="operation-col" slot-scope="{$index, row}">
          <el-tooltip content="删除" effect="dark" placement="top-end" v-if="row.type !== 'new'">
            <el-button class="operation" size="medium" type="text" @click="handleDelete($index, row)">
              <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
            </el-button>
          </el-tooltip>
        </div>
      </el-table-column>
    </el-table>
    <el-button type="info" @click="handleAdd" class="add-btn">新增</el-button>
  </div>
</template>

<script>
import {Table, TableColumn, Tooltip} from "element-ui"
import {cloneDeep, findIndex, findLastIndex} from "lodash"

export default {
  name: "tableWithInput",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elTooltip: Tooltip
  },
  props: {
    nameColLabel: String,
    nameColProp: {
      type: String,
      default: "name"
    },
    data: Array,
    indexWidth: String,
    nameWidth: String,
    operateWidth: String,
    isUniqInput: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      tableList: [],
      duplicateMap: {}
    }
  },
  mounted() {
    this.tableList = cloneDeep(this.data)
  },
  watch: {
    data() {
      this.tableList = cloneDeep(this.data)
    }
  },
  methods: {
    handleBlur(item, index) {
      if (!item[this.nameColProp]) {
        if (item.type === "new") {
          this.tableList.pop()
        } else {
          this.tableList[index][this.nameColProp] = this.data[index]?.[this.nameColProp]
        }
      } else {
        this.$emit("change", item, this.tableList)
        if (this.isUniqInput) {
          this.checkUniqInput()
        }
      }
    },
    checkUniqInput() {
      let hasDuplicate = false
      this.tableList.forEach((item, index) => {
        const firstIndex = findIndex(this.tableList, [this.nameColProp, item[this.nameColProp]])
        const lastIndex = findLastIndex(this.tableList, [this.nameColProp, item[this.nameColProp]])
        const isUniq = firstIndex === lastIndex
        if (!isUniq) {
          hasDuplicate = true
        }
        this.$set(this.duplicateMap, index, !isUniq)
      })
      hasDuplicate && this.$message.error(this.nameColLabel + "不能重复")
    },
    handleDelete(index, item) {
      this.$emit("delete", index, item)
    },
    handleAdd() {
      this.tableList.push({type: "new"})
      this.$nextTick(() => {
        const tableBodyDom = this.$refs.table.$el.getElementsByClassName("el-table__body")[0]
        const tableBodyWrapperDom = this.$refs.table.$el.getElementsByClassName("el-table__body-wrapper")[0]
        tableBodyWrapperDom.scrollTo(0, tableBodyDom.clientHeight)
      })
    }
  }
}
</script>

<style scoped lang="less">
.table-with-input {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .el-input.error {
    /deep/ .el-input__inner {
      border-color: var(--error) !important;
    }
  }
}

.name {
  width: 200px;
}

.add-btn {
  margin-top: 16px;
  width: fit-content;
}
</style>
