<template>
  <div class="checkInfo">
    <el-table :data="configList" border style="width: 100%">
      <el-table-column prop="eventTypeDesc" label="报警类型" width="150"></el-table-column>
      <el-table-column label="流程">
        <template slot-scope="scope">
          <!-- <el-checkbox v-model="scope.row.dispatchEnable" label="自动派工" :true-label="0" :false-label="1"/> -->
          <el-checkbox v-model="scope.row.auditEnable" label="自动审核" :true-label="0" :false-label="1"/>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn, Checkbox} from "element-ui"

export default {
  name: "configWorkOrder",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elCheckbox: Checkbox
  },
  data() {
    return {
      configList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.getConfigList()
  },
  methods: {
    getConfigList() {
      http(api.eventWorkConfigList, {projectId: this.getStationCode}).then(res => {
        this.configList = res
      })
    },
    confirmConfig() {
      http(api.eventWorkConfigUpdate, this.configList).then(() => {
        this.$message.success("配置工单流程成功")
        this.$emit("comfirmConfigRefresh")
      })
    }
  }
}
</script>
