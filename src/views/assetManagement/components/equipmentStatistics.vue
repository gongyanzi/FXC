<template>
  <div class="equipmentStatistics">
    <div class="equipmentStatistics_title">
      <span>设备统计</span>
    </div>
    <div class="table_container">
      <el-table :data="tableData" max-height="100%" class="fixed-height">
        <el-table-column prop="largeTypeName" label="设备"></el-table-column>
        <el-table-column label="在线/离线/总数">
          <template slot="header">
            <div class="header_title">总数/在线/离线</div>
          </template>
          <template slot-scope="scope">
            <span style="color: var(--fontColorTitle);">{{scope.row.total}}/</span>
            <span style="color: var(--themeColor);">{{scope.row.online}}/</span>
            <span style="color: var(--fontColorRegular);">{{scope.row.offline}}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"
export default {
  name: "equipmentStatistics",
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    treeNodeData: Object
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
    treeNodeData: {
      handler() {
        if(this.treeNodeData.domainCode){
          this.getTableList()
        }
      }
    }
  },
  methods: {
    getTableList() {
      // 获取设备列表数据
      http(api.breakerOnlineCount, {projectId: this.getStationCode, cascadeCode: this.treeNodeData.domainCode})
        .then(res => {
          this.tableData = res 
          if(res.length){
            const total = res.reduce((sum, item) => sum + item.total, 0)
            const online = res.reduce((sum, item) => sum + item.online, 0)
            const offline = res.reduce((sum, item) => sum + item.offline, 0)
            this.tableData.push({largeTypeName: "总计", total, online, offline})
          }
        })
    },
    getSummaries(param) {
      const {columns, data} = param
      const sums = []
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "总计"
        } else {
          const onlineTotal = data.reduce((sum, item) => sum + item.online, 0)
          const offlineTotal = data.reduce((sum, item) => sum + item.offline, 0)
          const totalTotal = data.reduce((sum, item) => sum + item.total, 0)
          // sums[index] = `${onlineTotal}/${offlineTotal}/${totalTotal}`
          // 创建带颜色的VNode
          sums[index] = this.$createElement("div", [
            this.$createElement("span", {style: {color: "var(--fontColorTitle)"}}, totalTotal + "/"),
            this.$createElement("span", {style: {color: "var(--themeColor)"}}, onlineTotal + "/"),
            this.$createElement("span", {style: {color: "var(--fontColorRegular)"}}, offlineTotal)
            
          ])
        }
      })
      return sums
    }
  }
}
</script>

<style lang="less" scoped>
.equipmentStatistics {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border-radius: 8px;

  .equipmentStatistics_title{
    display: flex;
    align-items: center;
    justify-content: flex-start;
    span{
      color: var(--fontColorTitle) !important;
      font-size: 18px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
      margin: 6px 0 15px 0;
    }
  }
}
::v-deep .el-table {
  border-radius: 16px;
  height: 100% !important;
}
::v-deep .el-table.fixed-height .el-table__body-wrapper {
  border-radius: 16px;
  height: 100% !important;
}
.table_container{
  width: 100%;
  height: calc(100% - 43px);
}

::v-deep .el-table__row:last-of-type{
  position: sticky;
  bottom: 0;
  width: 100%;
  height: 56px; 
}
::v-deep .el-table .el-table__body-wrapper .el-table__row:last-of-type td {
  border-top: 1px solid var(--border);
}
</style>
