<template>
  <div class="install-company-manage">
    <div class="search-box">
      <el-input v-model="searchParam" placeholder="请输入搜素内容" style="width: 300px;" 
        clearable @input="handleSearch"/>
      <el-button type="primary" icon="el-icon-plus" @click="handleAddCompany">新增</el-button>
    </div>
    <div class="table-box">
      <el-table :data="tableData"  max-height="650">   
        <el-table-column prop="id" label="ID"></el-table-column>    
        <el-table-column prop="companyName" label="公司名称"></el-table-column>    
        <el-table-column prop="companyAddress" label="公司地址"></el-table-column>    
        <el-table-column prop="contacts" label="联系人"></el-table-column>    
        <el-table-column prop="phoneNum" label="联系电话"></el-table-column>   
        <el-table-column prop="notes" label="备注"></el-table-column>   
        <el-table-column label="操作" width="130">
          <template slot-scope="scope">
            <el-button type="text" @click="handleEditCompany(scope.row)">编辑</el-button>
          </template>
        </el-table-column>  
      </el-table>
      <el-pagination background @current-change="handleCurrentChange" :current-page="pageObj.pageNum"
        @size-change="handleSizeChange" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]"
        layout="total,sizes,prev, pager, next, jumper" :total="total" style="margin-top: 20px;"></el-pagination>
    </div>
    <addCompany :visible.sync="dialogVisible" ref="addCompany" :title="title"></addCompany> 
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn} from "element-ui"
import addCompany from "./components/addCompany"
export default {
  name: "installCompanyManage",
  components: {
    addCompany,
    // iwModal,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      dialogVisible: false,
      title: "新增公司",
      searchParam: "",
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableData: []
    }
  },
  mounted() {
    this.loadData()
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"])
  },
  methods: {
    loadData() {
      http(api.installation, {
        projectId: this.getStationCode,
        pageNum: this.pageObj.pageNum,
        pageSize: this.pageObj.pageSize,
        searchParam: this.searchParam
      })
        .then(res => {
          this.tableData = res.records
          this.total = res.total
        })
    },
    handleSearch() {
      this.loadData()
    },
    handleAddCompany() {
      this.dialogVisible = true
      this.title = "新增公司"
      this.$nextTick(() => {
        this.$refs.addCompany.setFormData({})
      })
    },
    handleEditCompany(row) {
      this.dialogVisible = true
      this.title = "编辑公司"
      this.$nextTick(() => {
        this.$refs.addCompany.setFormData(row)
      })
    },
    handleCurrentChange(current) {
      this.pageObj.pageNum = current
      this.loadData()
    },
    handleSizeChange(pageSize) {
      this.pageObj.pageSize = pageSize
      this.pageObj.pageNum = 1
      this.loadData()
    },
    closeDialog() { 
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="less" scoped>
.install-company-manage {
  margin: 16px;
  padding: 16px;
  height: 100%;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--background1stLvContainer);
  overflow: hidden;
}
.search-box {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.table-box {
  margin-bottom: 20px;
}
</style>
