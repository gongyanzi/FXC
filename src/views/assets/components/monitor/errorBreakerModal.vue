<template>
  <el-dialog :close-on-click-modal="false" class="ep-modal" title="故障设备详情" visible width="800px"
             @close="$emit('cancel')">
    <div class="table-wrapper">
      <el-table :data="tableList" :header-cell-style="{background: 'none', padding: '4px 0', color: '#252631'}"
                :header-row-style="{background: 'rgba(245, 247, 249, 0.83)'}" :height="300" class="fixed-height"
                highlight-current-row
                style="width: 100%">
        <el-table-column :formatter="formatTableItem" label="设备编号" prop="breakerCode"/>
        <el-table-column :formatter="formatTableItem" label="设备名称" prop="breakerName"/>
        <el-table-column :formatter="formatTableItem" label="状态" prop="status"/>
        <el-table-column :formatter="formatTableItem" label="发生时间" prop="time" sortable/>
      </el-table>
    </div>
  </el-dialog>
</template>

<script>
import {Dialog, Table, TableColumn} from "element-ui"

export default {
  name: "errorBreakerModal",
  components: {
    elDialog: Dialog,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      tableList: []
    }
  },
  methods: {
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    }
  }
}
</script>

<style lang="less" scoped>
.table-wrapper {
  max-height: 500px;
  min-height: 180px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin: 10px -10px;
}
</style>
