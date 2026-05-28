<template>
  <iw-modal title="报警原因" :visible="visible" @close="handleCancel" :width="'35%'">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="alarmReason" label="报警原因" width="150"/>
      <el-table-column prop="reason" label="原因">
        <template slot-scope="scope">
          <el-input v-model="scope.row.reason" type="textarea" style="width: 100%;"></el-input>
        </template>
      </el-table-column>
      <el-table-column prop="guidance" label="指导意见">
        <template slot-scope="scope">
          <el-input v-model="scope.row.guidance" type="textarea" style="width: 100%;"></el-input>
        </template>
      </el-table-column>
    </el-table>
    <template slot="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确认</el-button>
    </template>
  </iw-modal>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"
import iwModal from "components/iw/iwModal"

export default {
  components: {
    iwModal,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    visible: Boolean,
    currentMonthDate: String,
    classSetting: Array
  },
  data() {
    return {
      tableData: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    visible(val) {
      if (val) {
        this.getAlarmReasonList()
      }
    }
  },
  methods: {
    // 查询所有班次
    getAlarmReasonList() {
      http(api.getAlarmReason, {
        projectId: this.getStationCode
      }).then((res) => {
        this.tableData = res
      })
    },
    handleConfirm() {
      http(api.saveAlarmReason, {
        projectId: this.getStationCode,
        alarmReasonGuidanceVos: this.tableData
      }).then((res) => {
        this.tableData = res
        this.$message.success("修改成功")
        this.$emit("update:visible", false)
      })
    },
    handleCancel() {
      this.$emit("update:visible", false)
    }
  }
}
</script>

<style scoped lang="less">
::v-deep .el-form-item  {
  margin-bottom: 0 !important;
}
</style>
