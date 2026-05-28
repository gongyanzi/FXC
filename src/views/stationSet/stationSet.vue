<template>
  <div class="router-con">
    <div class="right">
      <el-input v-model="searchObj.projectName" placeholder="项目名称" suffix-icon="el-icon-search"
        clearable @input="projectNameSearch"></el-input>
      <el-select v-model="searchObj.projectFlag" clearable @change="projectStatusChange" placeholder="状态">
        <el-option v-for="item in projectStatusList" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-button style="margin-left: auto; border-radius: 8px;" icon="el-icon-plus" type="primary" 
        @click="handleAdd">新增</el-button>
    </div>
    <el-table :data="tableList" class="fixed-height" :height="200">
      <el-table-column label="序号" type="index" width="60"/>
      <el-table-column label="项目名称" prop="projectName" width="200" show-overflow-tooltip/>
      <el-table-column label="项目编码" prop="projectCode" width="100" show-overflow-tooltip/>
      <el-table-column label="项目类型" width="100">
        <span slot-scope="{row}">{{ findProjectType(row?.projectType)?.dictValue }}</span>
      </el-table-column>

      <!-- <el-table-column label="所在地区">
        <span slot-scope="{row}">{{ formatProjectRegion(row) }}</span>
      </el-table-column>
      <el-table-column label="详细地址" prop="detailsAddress"/>

      <el-table-column label="经纬度" prop="stationAddress" width="230" :formatter="formatPosition"/> -->
      <el-table-column label="项目位置" prop="projectLocation" show-overflow-tooltip/>
      <el-table-column label="服务开始时间" prop="serviceStartTime" width="150"/>
      <el-table-column label="服务结束时间" prop="serviceEndTime" width="150"/>
      <el-table-column label="状态" width="100">
        <template slot-scope="{row}">
          <el-switch :value="!row?.projectFlag" @change="handleStatusSwitch(row)"
                     active-text="启用" inactive-text="禁用"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template slot-scope="scope">
          <!-- <el-button class="operation" size="medium" type="text" @click="goMap(scope.row)">打点</el-button> -->
          <el-button class="operation" size="medium" type="text" @click="handleEdit(scope.row)">
            <svg-icon icon-class="edit" class-name="breakInfo"></svg-icon>编辑
          </el-button>
          <el-button class="operation" size="medium" type="text" @click="handleDuties(scope.row)">
            <svg-icon icon-class="leader" class-name="breakInfo"></svg-icon>项目成员
          </el-button>
          <el-button class="operation" size="medium" type="text" @click="updatePwd(scope.row)">
            <i class="el-icon-lock" style="margin-right: 5px;"></i>控制密码
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo"
                   @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
                   layout="total,sizes,prev, pager, next, jumper" :total="total"/>

    <project-drawer :visible.sync="drawerVisible" direction="rtl" size="50%" :is-edit="isEdit"
                    :project-types="projectTypes" :form-data="editProject" @success="handleEditSuccess"/>

    <duty-drawer :visible.sync="dutyDrawerVisible" size="50%" :form-data="editProject" @success="handleEditSuccess"/>
    <controlPassword :isShowControlPassword="isShowControlPassword" 
      :editProject="editProject" @onCancel="closeControlPassword"/>
  </div>
</template>
<script>
import api from "api"
import {Table, TableColumn} from "element-ui"
import http from "http"
import projectDrawer from "./components/projectDrawer.vue"
import {find} from "lodash"
import DutyDrawer from "view/stationSet/components/dutyDrawer"
import controlPassword from "./components/controlPassword.vue"
import {setCurrentProject} from "view/stationSet/js/map"
import {mapMutations} from "vuex"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    controlPassword,
    projectDrawer,
    DutyDrawer
  },
  data() {
    return {
      searchObj: {},
      projectStatusList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      drawerVisible: false,
      imageUrl: "",
      projectTypes: [],
      editProject: {},
      isEdit: false,
      isShowControlPassword: false,
      dutyDrawerVisible: false
    }
  },
  mounted() {
    this.getProjectStatusList()
    this.loadProjectList()
    this.loadProjectTypes()
  },
  methods: {
    ...mapMutations("login", ["setStations"]),
    getProjectStatusList() {
      http(api.queryDictList, {dictCode: "project_flag"}).then(res => this.projectStatusList = res)
    },
    projectNameSearch(value) {
      this.searchObj.projectName = value
      this.paginationData.pageNo = 1
      this.loadProjectList()
    },
    projectStatusChange(value) { 
      this.searchObj.projectFlag = value
      this.paginationData.pageNo = 1
      this.loadProjectList()
    },
    handleDuties(project) {
      this.editProject = project
      this.dutyDrawerVisible = true
    },
    formatPosition(row) {
      return [row?.positionX ?? "", row?.positionY ?? ""].filter(pos => pos !== "").join(", ")
    },
    formatProjectRegion(project) {
      const {provinceName, cityName, countyName} = project
      return `${provinceName || ""}${cityName || ""}${countyName || ""}`.replace("市辖区", "")
    },
    loadProjectList() {
      http(api.queryProjectListPage, {
        ...this.searchObj,
        ...this.paginationData
      })
        .then(res => {
          this.tableList = res?.records || []
          this.total = res?.total
        })
    },
    handleEditSuccess() {
      this.drawerVisible = false
      this.dutyDrawerVisible = false
      this.loadProjectList()
    },
    findProjectType(typeValue) {
      return find(this.projectTypes, ["dictKey", typeValue])
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.loadProjectList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.loadProjectList()
    },
    goMap(project) {
      const {projectId} = project
      setCurrentProject(project)
      this.$router.push({path: "/stationMap", query: {projectId}})
    },
    //编辑
    handleEdit(item) {
      this.isEdit = true
      this.editProject = item
      this.drawerVisible = true
    },
    //新增
    handleAdd() {
      this.isEdit = false
      this.editProject = {}
      this.drawerVisible = true
    },
    //关闭修改弹框
    closeDialog(val) {
      this.drawerVisible = val
    },
    //停用
    handleStatusSwitch(project) {
      const {projectFlag, projectId} = project
      const msg = projectFlag ? "启用" : "停用"
      this.$confirm("确定" + msg + "此项目？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.switchProjectStatus, {projectFlag: Number(!projectFlag), projectId})
          .then(() => {
            this.$message({type: "success", message: msg + "项目成功"})
            this.loadProjectList()
          })
      })
    },
    updatePwd(obj) {
      this.isShowControlPassword = true
      this.editProject = obj
    },
    closeControlPassword() {
      this.isShowControlPassword = false
    },
    loadProjectTypes() {
      http(api.queryDictList, {dictCode: "project_type"}).then(res => this.projectTypes = res || [])
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.proIcon {
  width: 20px;
  height: 20px;
}

.titleStyle {
  vertical-align: middle;
}

.selectSpace {
  padding-right: 9px;
}

.right {
  // text-align: right;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;
  .el-input {
    width: 240px;
  }
  .el-select {
    width: 240px;
  }
}

.warn {
  margin-left: 120px;
  line-height: 25px;
  color: #999;
}

.avatar-uploader {
  img {
    width: 100%;
  }

  width: 200px;
  height: 200px;
}

.group-label {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
  color: var(--fontColorRegular);

  &.contactor {
    margin-top: 10px;
  }
}

.el-pagination {
  margin-top: 16px;
}


.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  .breakInfo{
    width: 16px;
    height: 16px;
    margin-right: 4px;
    color: var(--fontColorTitle) !important;
  }
  i{
    font-size: 20px;
  }
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
</style>

