<template>
  <div class="router-con scrollWarrp">
    <Warrp-temp>
      <template slot="search">
        <el-form inline class="search-form">
          <el-form-item>
            <el-date-picker
                class="dateTimes"
                v-model="loginTime"
                type="datetimerange"
                @change="searchClick"
                :default-time="['00:00:00', '23:59:59']"
                value-format="yyyy-MM-dd HH:mm:ss"
                format="yyyy-MM-dd HH:mm:ss"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-select
                v-model="searchObj.client"
                clearable
                placeholder="登录方式"
                @change="searchClick"
            >
              <el-option
                  v-for="(item, index) in loginFlagList"
                  :value="item.value"
                  :label="item.label"
                  :key="index"
              >
                {{ item.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select
                v-model="searchObj.status"
                clearable
                placeholder="状态"
                @change="searchClick"
            >
              <el-option
                  v-for="(item, index) in ableFlagList"
                  :value="item.value"
                  :label="item.label"
                  :key="index"
              >
                {{ item.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
                maxlength="20"
                clearable
                placeholder="请输入用户账号或者姓名"
                v-model.trim="searchObj.user"
                @input="searchClick"
                suffix-icon="el-icon-search"
            >
            </el-input>
          </el-form-item>
        </el-form>
      </template>
      <template slot="table">
        <el-table
            :data="tableList"
            style="width: 100%"
            height="100%"
            class="fixed-height"
            @sort-change="changeSort"
        >
          <el-table-column
              label="登录时间"
              sortable
              prop="operatorTime"
              width="200"
          ></el-table-column>
          <!-- <el-table-column
            label="用户账号"
            prop="operator"
            min-width="100px"
          ></el-table-column> -->
          <el-table-column
              label="姓名"
              prop="operatorName"
              min-width="100px"
          ></el-table-column>
          <el-table-column
              label="联系方式"
              prop="operatorName"
              min-width="100px"
          ></el-table-column>
          <el-table-column
              label="IP地址"
              prop="ipaddr"
              min-width="150px"
          ></el-table-column>
          <el-table-column
              label="登录方式"
              prop="clientName"
              min-width="150px"
          >
            <template slot-scope="scope">
              {{ scope.row.clientName.toUpperCase() }}
            </template>
          </el-table-column>
          <el-table-column label="状态" prop="status" min-width="100px">
            <template slot-scope="scope">
              <el-tag type="primary" v-if="scope.row.status == 0">成功</el-tag>
              <el-tag v-else type="danger">失败</el-tag>
            </template>
          </el-table-column>
          <el-table-column
              label="详情"
              prop="msg"
              min-width="160"
          ></el-table-column>
          <!-- <el-table-column label="状态" min-width="100px">
            <template slot-scope="scope">
              <el-switch v-model="scope.row.ableFlag" :active-value="0" :inactive-value="1" 
                active-text="启用" inactive-text="禁用" @change="changeStatus(scope.row)" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" fixed="right">
            <template slot-scope="scope">
              <div class="operation-col">
                <el-button type="text" @click="editOne(scope.row)">编辑</el-button>
              </div>
            </template>
          </el-table-column> -->
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination
            background
            @current-change="handleCurrentChange"
            :current-page="paginationData.pageNum"
            @size-change="handleSizeChange"
            :page-size="paginationData.pageSize"
            :page-sizes="[10, 20, 50]"
            layout="total,sizes,prev, pager, next, jumper"
            :total="total"
        ></el-pagination>
      </template>
    </Warrp-temp>
  </div>
</template>
<script>
import api from "api"
import {DatePicker, Table, TableColumn, Tag} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker,
    elTag: Tag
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
      loginFlagList: [
        {
          label: "PC",
          value: "0"
        },
        {
          label: "MP",
          value: "1"
        },
        {
          label: "ANDROID",
          value: "2"
        },
        {
          label: "IOS",
          value: "3"
        }
      ],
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
        orderByColumn: "operatorTime",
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
      modelData: {
        userProjects: [
          {
            projectId: this.getStationCode
          }
        ]
      },
      modalType: 1,
      roleList: [],
      roleListCopy: [],
      roleIdFlag: "",
      treeUserId: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"])
  },
  created() {
  },
  mounted() {
    this.sysAccountList()
  },
  methods: {
    getChange(data){
      console.log(data)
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
      http(api.userAuth, obj).then((res) => {
        console.log(res)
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
      console.log(this.codeList)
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
    searchClick(data) {
      console.log(data)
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
    editOne(item) {
      let ctx = this
      let obj = {
        userId: item.userId
      }
      http(api.userDetails, obj).then((res) => {
        this.modelData = JSON.parse(JSON.stringify(res))
        for (let item in res.userProjects) {
          if (res.userProjects[item].projectId == this.getStationCode) {
            if (res.userProjects[item].roleId) {
              // 判断角色列表是否存在当前角色
              for (let i in ctx.roleListCopy) {
                if (ctx.roleListCopy[i].roleId.indexOf(res.userProjects[item].roleId) >= 0) {
                  this.modelData.roleId1 = res.userProjects[item].roleId
                } else {
                  this.modelData.roleId1 = res.userProjects[item].roleName
                  this.roleIdFlag = res.userProjects[item].roleId
                }
              }
            }
          }
        }
        delete this.modelData.password
        this.dialogVisible = true
        this.modalType = 2
      })
    },
    // 排序
    changeSort(val) {
      console.log(val.order)
      if (val.order == "ascending") {
        this.searchObj.orderByColumn = "operatorTime"
        this.searchObj.isAsc = "asc"
      } else {
        this.searchObj.orderByColumn = "operatorTime"
        this.searchObj.isAsc = "desc"
      }
      this.sysAccountList()
    },
    //用户列表
    sysAccountList() {
      let obj = {
        ...this.searchObj,
        ...this.paginationData,
        operatorTimeEnd: this.loginTime?.[1] || "",
        operatorTimeStart: this.loginTime?.[0] || "",
        orderByColumn: this.searchObj.orderByColumn,
        isAsc: this.searchObj.isAsc,
        projectId: this.getStationCode
      }
      http(api.loginLogPage, obj).then((res) => {
        console.log(res)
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
        console.log(res)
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
          http(api.userSave, {...this.modelData}).then((res) => {
            console.log(res)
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
      console.log(this.modelData)
      this.modelData.roleId = val
    },
    //修改
    sysAccountUpdate() {
      console.log(this.roleIdFlag, this.modelData.roleId1)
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

  },
  watch: {}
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
      content: "";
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

/deep/ .el-tag--warning {
  background: var(--themeColorAlpha10Per) !important;
  color: var(--themeColor) !important;
  border: none !important;
}

.el-tag--warning {
  background: var(--errorAlpha10Per) !important;
  color: var(--error) !important;
  border: none !important;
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
.el-table {
  border-radius: 16px 16px 0 0;
}
</style>
