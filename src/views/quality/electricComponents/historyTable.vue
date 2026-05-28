<template>
  <div class="history-content">
    <history-table-tem :powerParamType="powerParamType" :fullList="dataReportList" :time="time">
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="监测点" prop="domainName"
                         :width="powerParamType >= 4 ? '' : '120'"></el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="发生时间" prop="time"
                         :width="powerParamType >= 4  ? '' : '180'"></el-table-column>
      </template>
      <template v-if="powerParamType >= 4 " slot="tableItems">
        <el-table-column label-class-name="border-title" label="频率有效值（Hz）" prop="validValue"></el-table-column>
      </template>
      <template v-if="powerParamType >= 4 " slot="tableItems">
        <el-table-column label-class-name="border-title" label="频率偏差（Hz）" prop="mismatchFeq"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="电流不平衡度" prop="current" min-width="120">
          <template slot-scope="scope">
            <div :class="scope.row.current > 20 ? 'currentWarning' : ''">
              {{ scope.row.current }}<span>{{ scope.row.current ? "%" : "" }}</span>
            </div>
          </template>
        </el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="A相电流（A）" prop="currentA"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="B相电流（A）" prop="currentB"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="C相电流（A）" prop="currentC"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="电压不平衡度" prop="voltage"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="A相电压（V）" prop="voltageA"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="B相电压（V）" prop="voltageB"
                         min-width="120"></el-table-column>
      </template>
      <template v-if="powerParamType <= 3" slot="tableItems">
        <el-table-column label-class-name="border-title" label="B相电压（V）" prop="voltageC"
                         min-width="120"></el-table-column>
      </template>
    </history-table-tem>
  </div>
</template>

<script>
import {TableColumn} from "element-ui"
import historyTableTem from "./historyTableTem.vue"

export default {
  name: "analysisTable",
  components: {
    elTableColumn: TableColumn,
    historyTableTem
  },
  props: {
    powerParamType: Number,
    dataReportList: Array,
    time: {}
    // time: {
    //   type: this.powerParamType == 3 ? Array : String
    // }
  },
  data() {
    return {

    }
  },
  mounted() {

  },
  methods: {

  }
}
</script>

<style lang="less" scoped>
.history-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.currentWarning {
  color: var(--warn);
}
</style>
