<template>
  <div class="container">
    <div class="search-box">
      <el-form inline>
        <el-form-item>
          <el-input
            type="text"
            v-model="filters.dictCode"
            class="search-input"
            clearable
            :maxlength="30"
            placeholder="请输入字典编码"
            suffix-icon="el-icon-search"
            @input="searchClick"
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="filters.dictName"
            class="search-input"
            clearable
            :maxlength="30"
            placeholder="请输入字典名称"
            suffix-icon="el-icon-search"
            @input="searchClick"
          >
          </el-input>
        </el-form-item>
      </el-form>
      <el-button type="primary" @click="openAdd">新增</el-button>
    </div>
    <dictionary-table
      :index="(pageNo - 1) * pageSize"
      :lists="lists"
      @switchChange="switchChange"
      @openSon="openSon"
      @openEdite="openEdite"
    />
    <el-pagination
      :current-page="pageNo"
      :page-size="pageSize"
      :total="total"
      background
      layout="total,sizes,prev, pager, next, jumper"
      :page-sizes="[10, 20, 50]"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </el-pagination>
    <IwModal
      :visible="isModalVisible"
      :title="formData.title"
      :width="'600px'"
      @close="closeModal"
    >
      <IsModal
        v-if="isModalVisible"
        :formData="formData"
        @onCancel="closeModal"
        @onSubmit="handleModalConfirm"
      />
    </IwModal>
    <IsDrawer :isDrawerVisible.sync="isDrawerVisible" :formData="formData" />
  </div>
</template>

<script>
import api from "api"
import http from "http"
import DictionaryTable from "./components/dictionaryTable"
import IsDrawer from "./components/isDrawer"
import IsModal from "./components/isModal"
import IwModal from "../../components/iw/iwModal"

export default {
  name: "dictionary",
  components: {
    DictionaryTable,
    IsModal,
    IwModal,
    IsDrawer
  },
  data() {
    return {
      pageNo: 1,
      pageSize: 10,
      total: 0,
      lists: [], // table列表
      formData: {}, // 弹窗信息
      filters: {}, // 搜索信息
      isModalVisible: false,
      isDrawerVisible: false
    }
  },
  mounted() {
    this.sysAccountList()
  },
  methods: {
    // 获取列表
    sysAccountList() {
      const params = {
        ...this.filters,
        pageNo: this.pageNo,
        pageSize: this.pageSize
      }
      http(api.getDictQueryPageList, params).then((res) => {
        this.lists = res.records
        this.total = res.total
      })
    },
    // 搜索
    searchClick() {
      this.pageNo = 1
      this.sysAccountList()
    },
    // 翻页
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
      this.sysAccountList()
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
      this.sysAccountList()
    },
    switchChange(row) {
      this.$confirm("此操作将更改字典状态, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.sysDictChangeStatus, {
          deleteFlag: Number(!row.flag),
          dictCode: row.dictCode
        }).then(() => {
          this.alertSuccess("更改")
          this.sysAccountList()
        })
      })
    },
    openAdd() {
      this.formData.title = "新增"
      this.formData.type = 1
      this.formData.form = {}
      this.isModalVisible = true
    },
    openSon(row) {
      this.formData.form = row
      this.isDrawerVisible = true
    },
    openEdite(row) {
      this.formData.title = "编辑"
      this.formData.type = 2
      this.formData.form = {
        dictCode: row.dictCode,
        dictName: row.dictName
      }
      this.formData.form.dictName = row.dictName
      this.isModalVisible = true
    },
    closeModal() {
      this.isModalVisible = false
    },
    // 确定
    handleModalConfirm(form) {
      let request
      request = this.formData.type == 1 ? api.addSysDict : api.updateSysDict
      http(request, {dictCode: form.dictCode, dictName: form.dictName})
        .then(() => {
          this.closeModal()
          this.alertSuccess(this.formData.type == 1 ? "新增成功" : "修改成功")
          this.sysAccountList()
        })
    },
    alertSuccess(msg) {
      this.$message({
        type: "success",
        message: msg
      })
    }
  }
}
</script>

<style lang="less" scoped>
.container {
  margin: 16px;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  height: 100%;
  padding: 16px;
  border-bottom: 1px solid var(--border);
  width: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;

  .search-box {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;

    /deep/ .el-form-item {
      margin-bottom: 0;
      margin-right: 16px;
    }
  }
}
.el-input {
  width: 240px;
}
.el-button {
  border-radius: 8px;
}
</style>
