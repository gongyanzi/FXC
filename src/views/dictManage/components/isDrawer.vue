<template>
  <iw-drawer @close="handleClose" title="编辑子项" :visible="isDrawerVisible" size="45%">
    <div class="box">
      <el-form class="ep-form" :model="form" size="middle">
        <el-form-item class="loadData">
          <el-input v-model.trim="name" clearable :maxlength="30" suffix-icon="el-icon-loadData" 
            placeholder="请输入字典值" @input="loadData" style="width:240px;" />
        </el-form-item>
        <el-button type="primary" @click="add">新增</el-button>
      </el-form>
      <div class="tableBox">
        <el-table class="fixed-height" :class="{'no-data': !lists.length}" :data="lists || []" height="300px">
          <el-table-column label="字典键" prop="dictKey"/>
          <el-table-column label="字典值" prop="dictValue"/>
          <el-table-column label="字典顺序" prop="sort"/>
          <!-- <el-table-column label="状态" width="100">
            <template slot-scope="scope">
              <el-switch :value="scope.row.flag" :active-value="1" :inactive-value="0"
              active-text="启用" inactive-text="禁用" @change="switchChange(scope?.row)"/>
            </template>
          </el-table-column> -->
          <el-table-column fixed="right" label="操作" width="80">
            <template slot-scope="scope">
              <el-button class="operation" type="text" @click="openEdite(scope.row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination :current-page="pageNo" :page-size="pageSize" :total="total" background 
        layout="total,sizes,prev, pager, next, jumper" :page-sizes="[10, 20, 50]" 
        @current-change="handleCurrentChange" @size-change="handleSizeChange">
      </el-pagination>
      <IwModal :visible="isModalVisible" :title="form.title" :width="'600px'" @close="closeModal">
        <IsModal v-if="isModalVisible" :formData="form" @onCancel="closeModal" @onSubmit="handleModalConfirm"/>
      </IwModal>
    </div>
  </iw-drawer>
</template>

<script>
import api from "api"
import IwDrawer from "components/iw/iwDrawer"
import {Table, TableColumn} from "element-ui"
import http from "http"
import IsModal from "./isModal"
import IwModal from "../../../components/iw/iwModal"

export default {
  name: "electricPriceDrawer",
  props: {
    isDrawerVisible: Boolean,
    formData: Object
  },
  components: {
    IwModal,
    IwDrawer,
    IsModal,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      isModalVisible: false,
      form: {},
      name: "",
      lists: [],
      pageNo: 1,
      pageSize: 10,
      total: 0
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:isDrawerVisible", false)
      this.$emit("close")
    },
    add(){
      this.form.title = "新增子项"
      this.form.type = 3
      this.form.form = {}
      this.isModalVisible = true
    },
    loadData(){
      const params = {
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        dictCode: this.formData.form.dictCode,
        dictValue: this.name
      }
      http(api.getSubQueryPageList, params).then((res) => {
        this.lists = res.records
        this.total = res.total
      })
    },
    handleCurrentChange(newPage){
      this.pageNo = newPage
      this.loadData()
    },
    handleSizeChange(newSize){
      this.pageSize = newSize
      this.pageNo = 1
      this.loadData()
    },
    openEdite(row){
      this.form.title = "编辑子项"
      this.form.type = 4
      this.form.form = {
        dictKey: row.dictKey,
        dictValue: row.dictValue,
        sort: row.sort
      }
      this.isModalVisible = true
    },
    closeModal(){
      this.isModalVisible = false
    },
    handleModalConfirm(form){
      let obj = {
        dictKey: form.dictKey,
        dictValue: form.dictValue,
        sort: form.sort,
        dictCode: this.formData.form.dictCode
      }
      const request = this.form.type == 3 ? api.addSub : api.updateSub
      http(request, obj).then(() => {
        this.closeModal()
        this.alertSuccess(this.form.type == 3 ? "新增成功" : "修改成功")
        this.loadData()
        this.resetTheWhitelistCache()
      })
    },
    resetTheWhitelistCache(){
      http(api.resetTheWhitelistCache, {})
    },
    alertSuccess(msg) {
      this.$message({
        type: "success",
        message: msg
      })
    },
    switchChange(row){
      this.$confirm("此操作将更改字典子项状态, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.subChangeStatus, {deleteFlag: Number(!row.flag), dictCode: row.dictCode, dictKey: row.dictKey})
          .then(() => {
            this.alertSuccess("更改成功")
            this.loadData()
            this.resetTheWhitelistCache()
          })
      })
    },
    resetDrawer() {
      this.form = {}
      this.lists = []
      this.total = 0
      this.pageNo = 1
      this.pageSize = 10
      this.name = ""
    }
  },
  watch: {
    isDrawerVisible() {
      if (this.isDrawerVisible) {
        this.loadData()
      } else {
        this.resetDrawer()
      }
    }
  }
}
</script>
<style lang="less" scoped>
.box{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  .ep-form {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    .loadData{
      margin-right: 16px;
    }

    /deep/ .el-form-item{
      margin-bottom: 0;
    }
  }
  .tableBox{
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    margin-bottom: 16px;
  }
}
.el-button {
  border-radius: 8px;
}
</style>
