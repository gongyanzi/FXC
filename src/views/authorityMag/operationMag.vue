<template>
  <div class="router-con scrollWarrp">
    <Warrp-temp>
      <template slot="search">
        <el-form inline class="search-form">
          <el-form-item>
            <el-date-picker class="dateTimes" v-model="loginTime" type="datetimerange" 
              @change="searchClick"  value-format="yyyy-MM-dd HH:mm:ss" format="yyyy-MM-dd HH:mm:ss"  
              start-placeholder="开始时间" end-placeholder="结束时间" :default-time="['00:00:00', '23:59:59']">
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-select v-model="searchObj.projectId" clearable filterable placeholder="项目名称" @change="searchClick">
              <el-option v-for="(item, index) in getStations" :value="item.projectId" :label="item.projectName"
                :key="index">{{ item.projectName }}</el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select filterable v-model="searchObj.title" clearable placeholder="操作模块" @change="searchClick">
              <el-option v-for="(item, index) in loginFlagList" :value="item" :label="item" :key="index">
                {{ item }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input placeholder="请输入用户账号或者姓名" v-model.trim="searchObj.user" @input="searchClick"
              maxlength="20" clearable suffix-icon="el-icon-search"></el-input>
          </el-form-item>
        </el-form>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="操作时间" sortable prop="operTime" width="200"></el-table-column>
          <el-table-column label="项目名称" prop="projectName" min-width="150px"></el-table-column>
          <el-table-column label="姓名" prop="operatorName" min-width="80px"></el-table-column>
          <el-table-column label="联系方式" prop="operator" min-width="130px"></el-table-column>
          <el-table-column label="操作模块" prop="title" min-width="200px"></el-table-column>
          <el-table-column label="操作类型" min-width="100px">
            <template slot-scope="scope">
              <span>{{ operationType(scope.row.businessType) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="请求IP" prop="operIp" min-width="120px"></el-table-column>
          <el-table-column label="请求方法" prop="requestMethod" min-width="120px"></el-table-column>
          <el-table-column label="请求URL" prop="operUrl" min-width="200px" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="spec-text" :class="scope.row.code!='200'?'error':''">{{ scope.row.operUrl }}</span>
            </template>
          </el-table-column>
          <el-table-column label="请求参数" min-width="300px">
            <template slot-scope="scope">
              <el-tooltip placement="bottom" effect="white">
                <div class="tooltip-text" :class="scope.row.code!='200'?'error':''" slot="content">
                  {{ scope.row.operParam }}
                </div>
                <div class="tooltip-text-content spec-text" :class="scope.row.code!='200'?'error':''">
                  {{ scope.row.operParam }}
                </div>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="返回参数" prop="jsonResult" min-width="150px">
            <template slot-scope="scope">
              <el-tooltip placement="bottom" effect="white">
                <div class="tooltip-text" :class="scope.row.code!='200'?'error':''" slot="content">
                  {{ scope.row.jsonResult }}
                </div>
                <div class="tooltip-text-content spec-text" :class="scope.row.code!='200'?'error':''">
                  {{ scope.row.jsonResult }}
                </div>
              </el-tooltip>
              <!-- <span class="spec-text over-ellipsis"
                    :class="scope.row.code!='200'?'error':''">{{ scope.row.jsonResult }}</span> -->
            </template>
          </el-table-column>
          <el-table-column label="请求状态" prop="status" min-width="100px">
            <template slot-scope="scope">
              <el-tag type="primary" v-if="scope.row.code == 200">{{ scope.row.code }}</el-tag>
              <el-tag v-else type="danger">{{ scope.row.code }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right" class-name="operationTable">
            <template slot-scope="scope">
              <el-button class="operation" type="text" @click="showDetail(scope.row)">
                <svg-icon icon-class="breakInfo" class-name="breakInfo"></svg-icon>
                详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum"
          @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
          layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
    <iwDrawer title="详情" :visible.sync="dialogVisible" size="40%">
      <p class="detail-item" :class="modelData.code!=200?'error':''">
        <span class="detail-label">请求URL：</span>
        <span class="detail-content">{{ modelData.operUrl }}</span>
      </p>
      <p class="detail-item" :class="modelData.code!=200?'error':''"> 
        <span class="detail-label">请求参数：</span>
        <span class="detail-content">{{ modelData.operParam }}</span>
      </p>
      <p class="detail-item" :class="modelData.code!=200?'error':''">
        <span class="detail-label">返回参数：</span>
        <span class="detail-content">{{ modelData.jsonResult }}</span>
      </p>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {DatePicker, Table, TableColumn, Tag, Tooltip} from "element-ui"
import {filter} from "lodash"
import {mapGetters} from "vuex"
import iwDrawer from "components/iw/iwDrawer.vue"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker,
    elTag: Tag,
    elTooltip: Tooltip,
    iwDrawer
  },
  data() {
    return {
      projectId: "428668336083013",
      loginTime: [],
      codeList: [],
      ableFlagList: [
        {
          label: "成功",
          value: "0"
        },
        {
          label: "失败",
          value: "1"
        }
      ],
      loginFlagList: [],
      selected: "1",
      dialogVisibleTree: false,
      myTree: {
        data: [],
        props: {children: "children", label: "label"}
      },
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      searchObj: {
        orderByColumn: "operTime",
        isAsc: "desc"
      },
      dialogVisible: false,
      dialog: false,
      namesele: "",
      name: "",
      tableList: [],
      activeName: "1",
      beginDate: "",
      endDate: "",
      modelData: {},
      modalType: 1,
      roleList: [],
      roleListCopy: [],
      roleIdFlag: "",
      treeUserId: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"]),
    operationType() {
      return (type) => {
        return filter(this.allTypeList, {"dictKey": type.toString()})[0].dictValue
      }
    }
  },
  mounted() {
    this.getAllType()
    this.operLogMode()
    this.sysAccountList()
  },
  methods: {
    operLogMode() {
      http(api.operLogListTitle).then(res => {
        this.loginFlagList = res
      })
    },
    getUserTree(userId) {
      let obj = {
        projectId: this.getStationCode,
        userId: userId
      }
      http(api.userTree, obj).then((res) => {
        this.$nextTick(() => {
          this.myTree.data = res
          this.codeList = this.matterTree(res)
        })
      })
    },
    getCheckedNodes(data, checked) {
      if (checked) {
        if (this.codeList.indexOf(data.domainCode) < 0) {
          this.codeList.push(data.domainCode)
        }
      } else {
        this.codeList.splice(this.codeList.indexOf(data.domainCode), 1)
      }
    },
    confirmAuth() {
      let obj = {
        projectId: this.getStationCode,
        userId: this.treeUserId,
        codeList: this.codeList
      }
      http(api.userAuth, obj).then(() => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        this.dialogVisibleTree = false
        this.codeList = []
      })
    },
    selectAll() {
      if (this.selected == 2) {
        // 	设置目前勾选的节点，使用此方法必须设置 node-key 属性
        this.$refs.organizationData.setCheckedNodes(this.myTree.data)
      } else {
        // 全部不选中
        this.$refs.organizationData.setCheckedNodes([])
      }
    },
    // 数据权限
    dataPermiss(row) {
      this.dialogVisibleTree = true
      this.treeUserId = row.userId
      this.getUserTree(row.userId)
      this.codeList = []
    },
    matterTree(data) {
      for (let i = 0; i < data.length; i++) {
        // 这里面就是你处理数据的地方
        if (data[i].isSelected == "1") {
          if (this.codeList.indexOf(data[i].domainCode) < 0) {
            this.codeList.push(data[i].domainCode)
          }
        }
        if (data[i].children && data[i].children.length > 0) {
          // children若不为空数组，则继续 递归调用 本方法
          this.matterTree(data[i].children)
        }
      }
      return this.codeList
    },
    // 禁启用
    changeStatus(val) {
      let obj = {
        userId: val.userId
      }
      http(api.userAble, obj).then(() => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        this.sysAccountList()
      })
    },
    search() {
      this.sysAccountList()
    },
    searchClick() {
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.search()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.search()
    },
    showDetail(item) {
      this.dialogVisible = true
      this.modelData = item
    },
    // 排序
    changeSort(val) {
      if (val.order == "ascending") {
        this.searchObj.orderByColumn = "operTime"
        this.searchObj.isAsc = "asc"
      } else {
        this.searchObj.orderByColumn = "operTime"
        this.searchObj.isAsc = "desc"
      }
      this.sysAccountList()
    },
    getAllType() {
      http(api.queryDictSubList, {dictCode: "Log_business_type"}).then(res => {
        this.allTypeList = res
        this.sysAccountList()
      })
    },
    //用户列表
    sysAccountList() {
      let obj = {
        ...this.searchObj,
        ...this.paginationData,
        operTimeEnd: this.loginTime?.[1] || "",
        operTimeStart: this.loginTime?.[0] || "",
        orderByColumn: this.searchObj.orderByColumn,
        isAsc: this.searchObj.isAsc,
        customId: this.getAccountNameCn.customId
      }
      http(api.operLogPage, obj).then((res) => {
        this.tableList = res.records
        for (let i in this.tableList) {
          this.tableList[i].index = Number(i) + 1
        }
        this.total = res.total
      })
    },
    //新增

    confirmAdd() {
      this.$refs["modelData"].validate((valid) => {
        if (valid) {
          if (this.modalType == 1) {
            this.sysAccountAdd()
          } else {
            this.sysAccountUpdate()
          }
        } else {
          return false
        }
      })
    },
    sysAccountAdd() {
      if (this.modelData.password1) {
        let pwd = ""
        // eslint-disable-next-line no-undef
        pwd = hex_md5(this.modelData.password1)
        this.modelData.password = pwd
      }
      this.modelData.roleId = this.modelData.roleId1
        ? Number(this.modelData.roleId1)
        : ""
      //判断用户是否存在
      http(api.projectPhoneCheck, {...this.modelData}).then((res) => {
        if (res == "0") {
          this.$confirm("用户已存在，确认添加？", "提示", {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning",
            cancelButtonClass: "el-button--info"
          })
            .then(() => {
              delete this.modelData.password1
              http(api.projectUserAdd, {...this.modelData}).then(() => {
                this.$message({
                  type: "success",
                  message: "新增成功"
                })
                this.dialogVisible = false
                this.search()
              })
            })
            .catch(() => {
            })
        } else {
          delete this.modelData.password1
          http(api.userSave, {...this.modelData}).then(() => {
            this.$message({
              type: "success",
              message: "新增成功"
            })
            this.dialogVisible = false
            this.search()
          })
        }
      })
    },
    changeRole(val) {
      this.roleIdFlag = ""
      this.$forceUpdate()
      this.modelData.roleId = val
    },
    //修改
    sysAccountUpdate() {
      this.modelData.roleId = this.roleIdFlag ? this.roleIdFlag : this.modelData.roleId1
        ? Number(this.modelData.roleId1)
        : ""
      this.modelData.projectId = this.getStationCode
      delete this.modelData.password
      delete this.modelData.roleId1
      http(api.userUpdate, {...this.modelData}).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.dialogVisible = false
        this.search()
      })
    },
    // 初始化密码
    resetPassword(item) {
      this.$confirm("确定初始化密码为Nader@123？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          let formData = new FormData()
          formData.append("userId", item.userId)
          http(api.initPwd, formData).then(() => {
            this.$message({
              type: "success",
              message: "初始化成功"
            })
            this.search()
          })
        })
        .catch(() => {
        })
    },
    //删除
    delOne(item) {
      this.$confirm("确定移除此用户？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          // var formData = new FormData()
          // formData.append('userId', item.userId)
          let obj = {
            projectId: Number(this.getStationCode),
            userId: Number(item.userId)
          }
          http(api.projectRemove, obj).then(() => {
            this.$message({
              type: "success",
              message: "删除成功"
            })
            this.search()
          })
        })
        .catch(() => {
        })
    }

  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  height: calc(100% - 32px);
  overflow: auto;
  border-radius: 8px;
}

.titles {
  padding: 26px 0;
}

.contents {
  .txt {
    color: var(--fontColorTitle);
    font-size: 16px;
    font-weight: 600;
    padding-bottom: 16px;
  }

  /deep/ .el-tree {
    color: var(--fontColorTitle);
  }

  /deep/ .el-tree-node__content {
    padding: 15px 0;
  }

  /deep/ .el-tree-node__content > .el-tree-node__expand-icon {
    position: absolute;
    right: 0;
  }
}

/deep/ .el-input--suffix .el-input__inner {
  padding-right: 15px !important;
}

.dateTimes {
  width: 312px;
}

.saveForm {
  display: flex;
  flex-wrap: wrap;
  // border: 1px solid red;
  .el-form-item {
    width: 45%;

    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }
  }
}

.passW {
  width: 45%;
  margin-right: 24px;

  .el-form-item {
    width: 100%;
  }

  .prompt {
    margin-top: -15px;
    padding-left: 80px;
    color: var(--fontColorRegular);
    line-height: 14px;

    .imgIcon {
      width: 14px;
      height: 14px;
      vertical-align: middle;
      margin-right: 2px;
    }
  }
}

/deep/ .el-form-item__label {
  color: var(--fontColorTitle) !important;
}

.input-with-select {
  width: 312px;
  border-radius: 4px;
  border: 1px solid var(--border);

  /deep/ .el-input__inner {
    border: none !important;
    padding-right: 20px !important;
  }

  .sels {
    width: 110px !important;
  }

  /deep/ .el-input-group__prepend {
    border: none !important;

    .el-select::after {
      content: '';
      width: 1px;
      height: 24px;
      background: var(--border);
      position: absolute;
      right: 0;
      top: 8px;
    }
  }

  /deep/ .el-select {
    background: var(--background1stLvContainer) !important;
    position: relative;
  }
}

.el-tag {
  margin-right: 5px;
}

.selectD .el-select {
  width: 300px !important;
}

.operation {
  font-size: 17px;
  padding: 5px 0;
}

.btn-icon {
  color: var(--themeColor) !important;
  width: 20px;
  object-fit: contain;
  vertical-align: middle;
}

.over-ellipsis {
  width: 135px;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  display: -webkit-box
}

.el-table .spec-text {
  color: #00D8C3;

  &.error {
    color: #D92B38;
  }
}

.tooltip-text {
  color: #00D8C3;
  width: 250px;
  background: var(--background1stLvContainer);
  box-shadow: 0px 0px 20px 0px rgba(0, 22, 26, 0.1);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--border);

  &.error {
    color: #D92B38;
  }

  &-content {
    width: 280px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;

    &.error {
      color: #D92B38;
    }
  }
}

.detail-item {
  width: 100%;
  padding-bottom: 8px;
  color: var(--fontColorRegular);
  margin-bottom: 16px;
  

  .detail-label{
    display: inline-block;
    width: 80px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: var(--fontColorRegular);
  }

  .detail-content{
    display: inline-block;
    width: calc(100% - 100px);
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 16px;
    color: var(--fontColorTitle);
    vertical-align: top;
    word-break: break-all;
  }

  &.error {
    color: #D92B38;
  }
}

.el-tag--light {
  color: var(--decideButton) !important;
  background-color: var(--decideButtonAlpha10Per) !important;
  border: 1px solid var(--decideButton);
}

.el-tag--danger {
  background: #FBE9EB !important;
  color: #D92B38 !important;
  border: none;
  border: 1px solid #D92B38;
}
.search-form{
  .el-select,.el-input {
    width: 240px !important;
  }
  ::v-deep .el-form-item{
    margin-right: 16px !important;
  }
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
}
.el-table {
  border-radius: 16px 16px 0 0;
}
</style>
