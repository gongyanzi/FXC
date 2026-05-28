<template>
  <el-table class="fixed-height" :class="{'no-data': !lists.length}" :data="lists || []" height="100%">
    <el-table-column :index="indexAdd" label="序号" type="index" width="100"/>
    <el-table-column label="字典编码" prop="dictCode"/>
    <el-table-column label="字典名称" prop="dictName"/>
    <!-- <el-table-column label="状态" width="200">
      <template slot-scope="scope">
        <el-switch :value="scope.row.flag" :active-value="1" :inactive-value="0" active-text="启用"
          inactive-text="禁用" @change="switchChange(scope.row)">
        </el-switch>
      </template>
    </el-table-column> -->
    <el-table-column label="操作" width="120">
      <template slot-scope="scope">
        <el-button class="operation" type="text" @click="openSon(scope.row)">子项</el-button>
        <el-button class="operation" type="text" @click="openEdite(scope.row)">编辑</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
import {Table, TableColumn} from "element-ui"
export default {
  name: "equipmentTable",
  props: {
    index: {
      type: Number
    },
    lists: {
      type: Array
    }
  },
  data() {
    return {
      listData: []
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  computed: {

  },
  mounted() {

  },
  methods: {
    indexAdd(index) {
      return index + 1 + this.index
    },
    warningConfirm(message) {
      return this.$confirm(message, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
    },
    // 子项
    openSon(row) {
      this.$emit("openSon", row)
    },
    // 编辑
    openEdite(row) {
      this.$emit("openEdite", row)
    },
    switchChange(row){
      this.$emit("switchChange", row)
    }
  }
}
</script>

<style lang="less" scoped>
.operation {
  font-size: 16px;
  padding: 5px 0;
  color: var(--fontColorTitle);

  &.placeholder {
    width: 20px;
  }

  & + .operation {
    margin-left: 10px;
  }

  .btn-icon {
    color: var(--themeColor) !important;
    width: 16px;
    object-fit: contain;
    vertical-align: baseline;
  }
}

.no-data {
  /deep/ .el-table__fixed-right, /deep/ .el-table__fixed {
    height: 199px !important;
  }
}

.fixed-height {
  flex: unset;
  margin-bottom: 16px;
  border-radius: 24px;

  .breaker-name {
    cursor: pointer;
    color: var(--themeColor)
  }
}
::v-deep .el-table.fixed-height .el-table__body-wrapper {
  border-radius: 24px !important;
}
</style>
