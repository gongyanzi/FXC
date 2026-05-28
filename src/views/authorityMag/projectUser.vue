<template>
  <div class="router-con scrollWarrp">
    <Warrp-temp>
      <template slot="search">
        <el-form inline class="searchForm">
          <el-form-item>
            <el-input placeholder="请输入搜索内容" v-model.trim="searchObj.name" class="input-with-select"
                      @input="searchClick"
                      :maxlength="30" suffix-icon="el-icon-search">
              <el-select v-model="searchObj.roleId" slot="prepend" clearable placeholder="用户角色"
                         @change="searchClick"
                         class="sels">
                <el-option v-for="item in roleList" :key="item.value" :value="item.roleId" :label="item.roleName">
                </el-option>
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-date-picker class="dateTimes" v-model="loginTime" type="datetimerange" @change="searchClick"
              value-format="yyyy-MM-dd HH:mm:ss" format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始时间"
              :default-time="['00:00:00', '23:59:59']" end-placeholder="结束时间">
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-select v-model="searchObj.ableFlag" clearable placeholder="状态" @change="searchClick" class="statussle">
              <el-option v-for="(item, index) in ableFlagList" :value="item.value" :label="item.label" :key="index">
                {{ item.label }}
              </el-option>
            </el-select>
          </el-form-item>
          <!-- <el-form-item>
            <el-input v-model.trim="searchObj.phone" @input="searchClick" clearable placeholder="请输入联系电话"/>
          </el-form-item>
          <el-form-item>
            <el-input v-model.trim="searchObj.email" @input="searchClick" clearable placeholder="请输入邮箱"/>
          </el-form-item> -->
        </el-form> 
      </template>
      <template slot="created">
        <el-button v-permission="10020" type="primary" @click="addOne" icon="el-icon-plus">新增</el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="序号" prop="index" width="80"></el-table-column>
          <el-table-column label="姓名" prop="nickName" min-width="120px" show-overflow-tooltip/>
          <el-table-column label="联系电话" prop="phone" min-width="120px" show-overflow-tooltip/>
          <el-table-column label="邮箱" prop="email" min-width="120px" show-overflow-tooltip/>
          <el-table-column label="角色" prop="roleName" min-width="120px">
            <template slot-scope="scope">
              <span v-for="(item, index) in scope.row.userProjects" :key="index">
                <span v-if="getStationCode == item.projectId">{{ item.roleName }}</span>
              </span>
            </template>
          </el-table-column>
          <el-table-column label="最后登录" prop="lastLoginTime" sortable="custom" min-width="150px" show-overflow-tooltip/>
          <el-table-column label="状态" min-width="80px">
            <template slot-scope="scope">
              <el-switch v-model="scope.row.ableFlag" :active-value="0" :inactive-value="1" active-text="启用"
                         inactive-text="禁用" @change="changeStatus(scope.row)"/>
            </template>
          </el-table-column>
          <el-table-column v-if="hasOperation" label="操作" width="180" fixed="right">
            <template slot-scope="scope">
              <div class="operation-col">
                <el-button v-permission="10021" class="operation" type="text" @click="editOne(scope.row)">
                  编辑</el-button>
                <el-button v-permission="10030" class="operation" type="text" @click="dataPermiss(scope.row)">
                  数据权限</el-button>
                <el-dropdown v-if="hasAnyPermission" @command="handleCommand($event,scope.row)">
                  <svg-icon icon-class="omitMore" class="more-icon"/>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item command="edit" v-permission="10031">初始化密码</el-dropdown-item>
                    <el-dropdown-item command="dele" v-permission="10022">删除</el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
                <!-- <el-tooltip :content="scope.row.isLock?'解锁':'锁定'" 
                  effect="dark" placement="top-end">
                  <el-button class="operation" size="medium" type="text" @click="handleLock(scope.row)">
                    <svg-icon :icon-class="!scope.row.isLock ?'unlocked':'locked'" class-name="proIcon"></svg-icon>
                  </el-button>
                </el-tooltip> -->
              </div>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo"
                       @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]"
                       layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
    <iwDrawer :title="modalType == 1 ? '新增用户' : '编辑用户'" :visible.sync="dialogVisible" direction="rtl" 
      size="40%" custom-class="demo-drawer" ref="drawer">
      <div class="demo-drawer__content" v-if="dialogVisible">
        <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelData">
          <el-form-item label="用户姓名" prop="nickName">
            <el-input v-model.trim="modelData.nickName" :maxlength="30"></el-input>
          </el-form-item>
          <div class="passW" v-if='modalType == 1'>
            <el-form-item label="登录密码" prop="password1">
              <el-input type="password" autocomplete="new-password" show-password :maxlength="50"
                        v-model.trim="modelData.password1">
              </el-input>
            </el-form-item>
            <div class="prompt" v-if="!modelData.password1">
              <svg-icon icon-class="prompt"
                        class-name="imgIcon"></svg-icon>
              初始化密码：Nader@123
            </div>
          </div>
          <el-form-item label="联系电话" prop="phone">
            <el-input v-model.trim="modelData.phone" :disabled="modalType == 1 ? false : true"
                      :maxlength="30"></el-input>
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model.trim="modelData.email" :disabled="modalType == 1 ? false : true"
                      :maxlength="30"></el-input>
          </el-form-item>
          <el-form-item label="所属项目">
            <el-select v-model="modelData.projectId" placeholder="所属项目" style="width:100%" disabled>
              <el-option v-for="(item, index) in projectList" :value="item.projectId" :label="item.projectName"
                         :key="index">
                {{ item.projectName }}
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="用户角色" prop="roleName">
            <el-select placeholder="选择角色" @change="changeRole" clearable v-model="modelData.roleName">
              <el-option v-for="(item, index) in roleList" :value="item.roleName" :label="item.roleName" :key="index">
                {{ item.roleName }}
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template slot="footer">
        <el-button type="info" @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAdd(modelData)">确定</el-button>
      </template>
    </iwDrawer>
    <iwDrawer title="编辑数据权限" :visible.sync="dialogVisibleTree" direction="rtl" size="20%">
      <!-- <div class="dateAuth scrollWarrp">
        <div class="titles">
          <el-radio v-model="selected" label="1" @input="selectAll">自定义</el-radio>
          <el-radio v-model="selected" label="2" @input="selectAll">全部</el-radio>
        </div>
        <div class="contents" v-show="selected == 1">
          <div class="txt">可见区域 <span v-show="!showSubmitBtn" class="showTip">项目管理员所有区域可见</span></div> 
          <el-tree v-bind="myTree" ref="organizationData" :default-expand-all="true" :default-checked-keys="codeList"
                   show-checkbox node-key="domainCode" @check-change="getCheckedNodes">
            <div slot-scope="{ data }" class="treeLabel">
              <iw-tooltip :content="data?.label" placement="top-start">
                <span>{{data?.label}}</span>
              </iw-tooltip>
            </div>     
          </el-tree>
        </div>
      </div> -->
      <userAuth ref="authTree" v-if="dialogVisibleTree" :user-info="userInfo"/>
      <template slot="footer">
        <el-button type="info" @click="dialogVisibleTree = false" >取消</el-button>
        <el-button type="primary" @click="confirmAuth" v-show="!isCurrentUserManager">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {DatePicker, Table, TableColumn, Dropdown, DropdownItem, DropdownMenu} from "element-ui"
import {checkEmailRules, checkLogin4, checkPhone} from "utils/rules"
import {mapGetters} from "vuex"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import userAuth from "./components/userAuth.vue"
import {sm4Encrypt} from "utils/sm4Util"
export default {
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    iwDrawer,
    elTable: Table,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker,
    userAuth
  },
  data() {
    let checkRole = (rule, value, callback) => {
      console.log(this.modelData.roleName, value, "value")
      if(this.modelData.roleName){
        callback()
      }else{
        callback(new Error("请选择角色"))
      }
    }
    return {
      projectId: "", //"428668336083013",
      loginTime: [],
      currentRoleName: "",
      ableFlagList: [
        {
          label: "启用",
          value: "0"
        },
        {
          label: "禁用",
          value: "1"
        }
      ],
      dialogVisibleTree: false,
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 100,
      searchObj: {
        sortingFields: [
          {field: "createdTime", order: "desc"}
        ]
      },
      dialogVisible: false,
      showSubmitBtn: true,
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
      projectList: [],
      roleListCopy: [],
      roleIdFlag: "",
      rules: {
        username: [
          {required: true, message: "请输入用户账户", trigger: "blur"},
          {min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur"}
        ],
        password1: [
          {
            min: 8,
            max: 20,
            message: "长度在 8 到 20 个字符",
            trigger: "change"
          },
          {required: false, validator: checkLogin4, trigger: "change"}
          
        ],
        nickName: [
          {required: true, message: "请输入用户姓名", trigger: "blur"},
          {min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur"}
        ],
        phone: [
          {required: true, message: "请输入联系电话", trigger: "blur"},
          {validator: this.validatePhone, trigger: "blur"}
        ],
        roleName: [
          
          {required: true, validator: checkRole, trigger: "change"}
        ],
        email: [
          {max: 30, message: "不能超过30 个字符", trigger: "blur"},
          {required: false, validator: checkEmailRules, trigger: "blur"}
        ]
      },
      treeUserId: "",
      userInfo: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"]),
    isCurrentUserManager() {
      return this.userInfo.identityType === 200
    },
    hasOperation(){
      const permissionData = this.$store.state.login.exactCurrentMenu
      return this.$checkPermission(permissionData, 10030) || this.$checkPermission(permissionData, 10031)
      || this.$checkPermission(permissionData, 10021) || this.$checkPermission(permissionData, 10022)
    },
    // 计算属性：判断10031或10022是否至少有一个权限
    hasAnyPermission() {
      // 获取权限数据（从Vuex，与权限指令保持一致）
      const permissionData = this.$store.state.login.exactCurrentMenu
      // 检查两个权限是否至少存在一个
      return this.$checkPermission(permissionData, 10031) 
          || this.$checkPermission(permissionData, 10022)
    }
  },
  watch: {
    dialogVisible(val) {
      if (!val) {
        this.modelData = {}
        this.modelData.roleName = this.currentRoleName
      }
    }
  },
  mounted() {
    this.sysAccountList()
    this.getAllStation()
  },
  methods: {
    validatePhone(rule, value, callback) {
      if (this.modalType == 1) {
        checkPhone(rule, value, callback)
      } else {
        callback()
      }
    },
    handleCommand(command, row) {
      if (command === "edit") { 
        this.resetPassword(row)
      } else if (command === "dele") {
        this.delOne(row)
      }
    },
    confirmAuth() {
      this.$refs.authTree.confirmAuths()
      this.dialogVisibleTree = false
    },
    // 数据权限
    dataPermiss() { 
      this.$message({
        type: "info",
        message: "暂未开通"
      })
      // this.dialogVisibleTree = true
      // this.userInfo = row
      // this.treeUserId = row.userId
      // this.selected = "1"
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
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.search()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.search()
    },
    addOne() {
      let roleId = ""
      let identityType = ""
      for (let item in this.roleList) {
        if (this.roleList[item].roleName == this.modelData.roleName) {
          roleId = this.roleList[item].roleId
          identityType = this.roleList[item].identityType
        }
      }
      this.modelData.userProjects = [
        {
          projectId: Number(this.getStationCode),
          roleId: roleId,
          identityType: identityType
        }
      ]
      this.modelData.projectId = Number(this.getStationCode)
      this.projectList = this.getStations
      this.dialogVisible = true
      this.modalType = 1
    },
    editOne(item) {
      this.modelData = JSON.parse(JSON.stringify(item))
      this.projectList = item.userProjects
      this.modelData.projectId = Number(this.getStationCode)
      this.projectList?.map(item => {
        if (item.projectId === this.modelData.projectId) {
          this.modelData.roleName = item.roleName
          this.modelData.identityType = item.identityType
          this.roleIdFlag = item.roleId
          this.modelData.roleId = item.roleId
        }
      })
      delete this.modelData.password
      this.dialogVisible = true
      this.modalType = 2
    },
    changeSort({prop, order}) {
      this.searchObj.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.sysAccountList()
    },
    //用户列表
    sysAccountList() {
      let obj = {
        ...this.searchObj,
        ...this.paginationData,
        endTime: this.loginTime?.[1],
        startTime: this.loginTime?.[0],
        projectId: this.getStationCode
      }
      obj.roleIds = obj.roleId ? [obj.roleId] : []
      http(api.projectUserList, obj).then((res) => {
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
        this.modelData.passWord = pwd
      }
      let sendObj = JSON.parse(JSON.stringify(this.modelData))
      sendObj.userName = sm4Encrypt(sendObj.phone)
      sendObj.phone = sm4Encrypt(sendObj.phone)
      sendObj.projectId = Number(sendObj.projectId)
      sendObj.roleId = Number(sendObj.roleId)
      //判断用户是否存在
      delete sendObj.password1
      http(api.projectPhoneCheck, {...sendObj}).then((res) => {
        if (res.userId == "0") {
          delete this.modelData.password1
          http(api.userSave, {...sendObj}).then(() => {
            this.$message({
              type: "success",
              message: "新增成功"
            })
            this.dialogVisible = false
            this.search()
          })
        } else if (res.projectId) {
          this.$message({
            type: "error",
            message: "操作失败，用户已在该项目中存在"
          })
        } else {
          this.$confirm("用户已存在，确认添加？", "提示", {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning",
            cancelButtonClass: "el-button--info"
          })
            .then(() => {
              delete this.modelData.password1
              sendObj.userId = Number(res.userId)
              http(api.projectUserAdd, {...sendObj}).then(() => {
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

        }
      })
    },
    changeRole(val) {
      this.roleIdFlag = ""
      this.$forceUpdate()
      if (this.modalType === 1) {
        this.roleList.map(item => {
          if (item.roleName == val) {
            this.modelData.userProjects[0].roleId = item.roleId
            this.modelData.userProjects[0].identityType = item.identityType
            return
          }
        })
      } else if (this.modalType === 2) {
        this.modelData.userProjects.map(t => {
          if (t.projectId == this.getStationCode) {
            this.roleList.map(item => {
              if (item.roleName == val) {
                t.roleId = item.roleId
                t.identityType = item.identityType
                return
              }
            })
          }
        })
      }
    },
    //修改
    sysAccountUpdate() {
      this.modelData.projectId = this.getStationCode
      delete this.modelData.password
      let sendObj = JSON.parse(JSON.stringify(this.modelData))
      sendObj.userName = sendObj.phoneEncryption
      sendObj.phone = sendObj.phoneEncryption
      sendObj.projectId = Number(sendObj.projectId)
      sendObj.roleId = Number(sendObj.roleId)
      http(api.projectUserUpdate, {...sendObj}).then(() => {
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
      let alertMsg = this.$createElement("div", [
        this.$createElement("span", {style: {color: "#525F66"}}, "确定将 "),
        this.$createElement("span", {style: {color: "var(--themeColor)"}}, item.nickName ),
        this.$createElement("span", {style: {color: "#525F66"}}, " 的密码重置为"),
        this.$createElement("span", {style: {color: "var(--themeColor)"}}, " Nader@123 " ),
        this.$createElement("span", {style: {color: "#525F66"}}, "？")
      ])
      this.$confirm(alertMsg, "初始化密码", {
        confirmButtonText: "确认",
        cancelButtonText: "取消"
      }).then(() => {
        http(api.initPwd, {userId: item.userId}).then(() => {
          this.$message({
            type: "success",
            message: "初始化成功"
          })
          this.search()
        })
      })
    },
    //锁定解锁
    handleLock(item){
      let lockStr = ""
      let lockValue = ""
      if( item.isLock ){
        lockStr = "解锁"
        lockValue = 0
      }else{
        lockStr = "锁定"
        lockValue = 1
      }
      this.$confirm(`确定${lockStr}此用户？`, "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          let formData = {isLock: lockValue, username: item.username}
          http(api.updateUserLock, formData).then(() => {
            this.$message({
              type: "success",
              message: lockStr + "成功"
            })
            this.search()
          })
        })
        .catch(() => {
        })
    },
    //删除
    delOne(item) {
      this.$confirm("确定从项目中删除用户：" + item.nickName + "？", "删除用户", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        iconClass: "el-icon-eleme",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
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
    },
    getAllStation() {
      this.roleList = []
      //角色列表
      let obj = {
        projectId: this.getStationCode
      }
      http(api.selectProjectAuthRole, obj).then((res) => {
        for (let i in res) {
          if (res[i].roleFlag) {
            this.roleList.push(res[i])
          }
          if (res[i].roleName == "访客") {
            this.modelData.roleName = "访客"
            this.currentRoleName = "访客"
          }
        }
        this.roleListCopy = res
      })
    }
  }
}
</script>
<style>
.el-icon-eleme {
  width: 25px;
  height: 24px;
  background: url('../../assets/white/newW/delete.png') center center no-repeat;
  background-size: 100% 100%;
}

.el-icon-eleme:before {
  font-size: 16px;
  visibility: hidden;
}

/* .el-message-box__status + .el-message-box__message {
  padding-left: 24px;
} */
</style>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;

  /deep/ .input-with-select .sels {
    width: 115px !important;
  }
}


.searchForm {
  /deep/ .el-input--suffix {
    height: 38px;
  }
  /deep/ .el-form-item  {
    margin-right: 16px;
  }
}


.demo-drawer__content {
  padding-left: 0px;
}


.dateTimes {
  width: 400px;
}

.saveForm {
  display: flex;
  flex-wrap: wrap;

  .el-form-item {
    width: 100%;
    margin-right: 0;

    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }
  }
}

.passW {
  width: 100%;
  position: relative;
  .el-form-item {
    width: 100%;
  }

  .prompt {
    padding-left: 0px;
    color: var(--fontColorRegular);
    line-height: 14px;
    position: absolute;
    top: 3px;
    right: 0;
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
  line-height: normal;
}

.input-with-select {
  width: 312px;
  border-radius: 8px;
  border: 1px solid var(--border);
  height: 38px !important;
  line-height: 39px !important;

  /deep/ .el-input__inner {
    border: none !important;
    padding-right: 20px !important;
    line-height: 38px !important;
    height: 38px !important;
  }

  /deep/ .el-input-group__prepend {
    border: none !important;
    background: var(--background1stLvContainer);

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
    border-radius: 8px 0 0 8px;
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
  background: var(--themeColorAlpha10Per) !important;
  color: var(--themeColor) !important;
  border: none !important;
}

.selectD .el-select {
  width: 300px !important;
}

.operation {
  font-size: 16px;
  padding: 5px 0;
  color: var(--fontColorTitle);
}

/deep/ .operation-col {
  display: flex;
  align-items: center;
}

.btn-icon {
  color: var(--themeColor) !important;
  width: 16px;
  object-fit: contain;
  display: block;
}
.proIcon {
  width: 16px;
  height: 16px;
  display: block;
  margin-right: 4px;
  color: var(--themeColor);
}
.more-icon{
  width: 16px;
  height: 16px;
  cursor: pointer;
  vertical-align: middle;
  margin-left: 10px;
}
::v-deep .statussle.el-select {
  width: 240px !important;
}
::v-deep .el-button {
  border-radius: 8px;
}
</style>
