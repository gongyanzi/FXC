<template>
  <table-with-input name-col-label="类型" :data="roomTypes" index-width="400px" operate-width="100px"
                    @change="handleChange" @delete="handleDelete" name-col-prop="domainTypeName"/>
</template>

<script>
import TableWithInput from "./tableWithInput"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "roomTypes",
  components: {
    TableWithInput
  },
  data() {
    return {
      roomTypes: []
    }
  },
  mounted() {
    this.loadTableList()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    loadTableList() {
      http(api.queryRoomTypes, {projectId: this.getStationCode})
        .then(res => this.roomTypes = res || [])
    },
    handleChange(item) {
      if (item.type === "new") {
        this.handleAdd(item)
      } else {
        this.handleEdit(item)
      }
    },
    handleAdd(item) {
      this.handleSave(item, "新增房间类型成功")
    },
    handleEdit(item) {
      this.handleSave(item, "编辑房间类型成功")
    },
    handleSave(item, msg) {
      http(api.saveProjectRoomType, {projectId: this.getStationCode, ...item})
        .then(() => {
          this.$message({type: "success", message: msg})
          this.loadTableList()
        })
    },
    handleDelete(index, item) {
      this.$confirm("确认删除？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      }).then(() => {
        console.log("item.id", item)
        http(api.removeProjectRoomType, {roomTypeId: item.id})
          .then(() => {
            this.$message({type: "success", message: "删除房间类型成功"})
            this.loadTableList()
          })
      })
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .el-input {
  width: 320px;
}
</style>
