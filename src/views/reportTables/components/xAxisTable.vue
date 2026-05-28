<template>
  <div>
    <el-table :data="tableData" border :span-method="objectSpanMethod" style="width: 100%" 
      class="fixed-height" :max-height="600">
      <!-- 区域块名称列（合并行） -->
      <el-table-column prop="name" fixed="left" label="区域名称" min-width="120" />
      <!-- 类型列（抄表数值/实际用量） -->
      <el-table-column label="类型" fixed="left" min-width="100">
        <template slot-scope="scope">
          {{ scope.row.type === 'reading' ? '抄表数值' : '实际用量' }}
        </template>
      </el-table-column>
      <!-- 总计列 -->
      <el-table-column prop="total" fixed="left" label="总计" min-width="80"/>
      <!-- 时间列（动态生成） -->
      <el-table-column v-for="(time, index) in timeList" :key="index" :label="time" min-width="170">
        <template slot-scope="scope">
          {{ scope.row[time] || 0 }}
        </template>
      </el-table-column>
    </el-table>
    <el-pagination class="pagination" :current-page="pageObj.pageNo" :page-size="pageObj.pageSize" background
      :page-sizes="[10, 20, 50]" :total="total"  layout="total,sizes,prev, pager, next, jumper"
      @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
  </div>
</template>

<script>
import {Table, TableColumn} from "element-ui"
export default {
  name: "xAxisTable",
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    mockRawData: Array,
    timeList: Array,
    pageObj: Object,
    total: Number
  },
  data() {
    return {
      tableData: [], // 前端组合后的扁平数据
      spanMap: {}    // 存储每行的合并规则
    }
  },
  watch: {
    mockRawData: {
      handler(newVal) {
        this.combineData(newVal)
      },
      deep: true
    }
  },
  methods: {
    handleSizeChange(size) {
      this.$emit("sizeChange", size)
    },
    handleCurrentChange(page) {
      this.$emit("pageChange", page)
    },
    // 组合后端数据为 el-table 扁平结构
    combineData(rawData) {
      const tableData = []
      rawData.forEach(block => {
        tableData.push({
          type: "reading",
          name: block.name,
          total: block.readingTotal,
          // ...block.readingData
          ...Object.values(block.readingData).reduce((acc, monthObj) => ({...acc, ...monthObj}), {})
        })
        tableData.push({
          type: "usage",
          name: block.name,
          total: block.usageTotal,
          ...Object.values(block.usageData).reduce((acc, monthObj) => ({...acc, ...monthObj}), {}) //去除{}
          // ...block.usageData
        })
      })
      this.tableData = tableData
      
      // 计算合并规则
      this.calculateSpan()
    },
    // 计算“区域名称”列的合并规则（每行的rowspan和colspan）
    calculateSpan() {
      const spanMap = {}
      let currentBlock = ""
      let rowspan = 0
      this.tableData.forEach((row, index) => {
        if (row.name !== currentBlock) {
          currentBlock = row.name
          rowspan = 2 // 每个区域块占2行（抄表+用量）
          spanMap[index] = {rowspan, colspan: 1}
        } else {
          spanMap[index] = {rowspan: 0, colspan: 0} // 隐藏当前行的“区域名称”列
          rowspan--
        }
      })
      this.spanMap = spanMap
    },
    // el-table 合并方法
    // eslint-disable-next-line no-unused-vars
    objectSpanMethod({row, column, rowIndex, columnIndex}) {
      if (columnIndex === 0) {
        return this.spanMap[rowIndex] || {rowspan: 1, colspan: 1}
      }
      return {rowspan: 1, colspan: 1}
    }
  }
}
</script>
