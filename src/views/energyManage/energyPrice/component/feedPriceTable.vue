<template>
  <el-table class="fixed-height" :height="200" :data="data" @sort-change="handleSortChange">
    <el-table-column label="序号" type="index" width="100" :index="index => (pageNum - 1) * pageSize + index + 1"/>
    <el-table-column label="计费周期">
      <template slot-scope="{row}">
        {{ row.startTime?.replace("-", "/") }} - {{row.endTime?.replace("-", "/") }}
      </template>
    </el-table-column>
    <el-table-column :label="activeStage?'单价（元/kW·h）':'单价'" prop="projectPrice">
    </el-table-column>
    <el-table-column label="创建人" prop="createUserName">
      <template slot-scope="scope">
        {{ $formatUiValue(scope.row.createUserName) }}
      </template>
    </el-table-column>
    <el-table-column label="创建时间" prop="createTime" sortable width="180px">
      <template slot-scope="scope">
        {{ $formatUiValue(scope.row.createTime) }}
      </template>
    </el-table-column>
    <el-table-column label="更新人" prop="updateUserName">
      <template slot-scope="scope">
        {{ $formatUiValue(scope.row.updateUserName) }}
      </template>
    </el-table-column>
    <el-table-column label="更新时间" prop="updateTime" width="180px" sortable>
      <template slot-scope="scope">
        {{ $formatUiValue(scope.row.updateTime) }}
      </template>
    </el-table-column>
    <el-table-column label="操作">
      <div class="operation-col" slot-scope="{row}">
        <el-button class="operation" size="medium" type="text" @click="handleUpdate(row)">编辑</el-button>
        <el-button class="operation" size="medium" type="text" @click="handleDelete(row)">
          <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
        </el-button>
      </div>
    </el-table-column>
  </el-table>
</template>

<script>
import {Table, TableColumn} from "element-ui"

export default {

  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {}
  },
  props: {
    data: Array,
    pageSize: Number,
    pageNum: Number,
    activeStage: String
  },
  mounted() {

  },
  computed: {},
  methods: {
    handleSortChange({prop, order}) {
      // if (order) {
      //   this.sorts = [{column: prop, isAsc: order === "ascending"}]
      // } else {
      //   this.sorts = []
      // }
      const filter = {orderByColumn: prop, isAsc: order == "ascending" ? "asc" : "desc"}
      // this[this.apiList[this.activeStage]]()
      this.$emit("handleRefresh", filter)
    },
    handleUpdate(row) {
      this.$emit("handleUpdate", row)
    },
    handleDelete(row) {
      this.$emit("handleDelete", row)
    }
  },
  watch: {}

}
</script>

<style scoped lang="less">
.operation-col{
  display: flex;
  align-items: center;
}
</style>
