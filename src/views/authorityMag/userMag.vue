<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-form inline>
          <el-form-item class="searchForm">
            <el-input placeholder="请输入搜索内容" v-model.trim="searchObj.name" class="input-with-select"
                      @input="searchClick"
                      suffix-icon="el-icon-search" clearable :maxlength="30">
              <el-select v-model="searchObj.roleCode" slot="prepend" clearable placeholder="用户角色"
                         @change="searchClick" class="sels">
                <el-option v-for="item in roleList" :key="item.roleCode" :value="item.roleCode"
                           :label="item.roleName">
                </el-option>
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-date-picker class="dateTimes" v-model="loginTime" type="datetimerange" @change="searchClick"
              value-format="yyyy-MM-dd HH:mm:ss" format="yyyy-MM-dd HH:mm:ss" start-placeholder="开始时间" 
              :default-time="['00:00:00', '23:59:59']"  end-placeholder="结束时间" :picker-options="pickerOptions">
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-select v-model="searchObj.ableFlag" clearable placeholder="状态" @change="searchClick">
              <el-option v-for="(item, index) in ableFlagList" :value="item.value" :label="item.label" :key="index">
                {{ item.label }}
              </el-option>
            </el-select>
          </el-form-item>
<!--          <el-form-item>-->
<!--            <el-input v-model.trim="searchObj.phone" @input="searchClick" clearable placeholder="请输入联系电话"-->
<!--                      :maxlength="30"/>-->
<!--          </el-form-item>-->
          <el-form-item>
            <el-input v-model.trim="searchObj.email" @input="searchClick" clearable placeholder="请输入邮箱"
                      :maxlength="30"/>
          </el-form-item>
        </el-form>
      </template>
      <template slot="created">
        <el-button type="primary" @click="addOne"><img :src="$loadImg('/icon/adds.svg')" alt=""/>新增</el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="序号" prop="index" width="70"></el-table-column>
          <el-table-column label="用户姓名" prop="nickName" min-width="150" show-overflow-tooltip>
            <template slot-scope="scope">
              <div class="nickNameContent">
                <span class="nickName">{{ scope.row.nickName }}</span>
                <span class="managerSign" v-show="scope.row.identityType == 100">{{ '企业管理员' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="参与项目与角色" min-width="250">
            <template slot-scope="scope">
              <div v-if="scope.row.userProjects && scope.row.userProjects.length > 0" class="user-projects">
                <div class="projectRole" v-for="(item, index) in scope.row.showPorjects" :key="index">
                  <svg-icon icon-class="projectIcon" class-name="proIcon"></svg-icon>
                  <el-tooltip :content="item.projectName" placement="top">
                    <span class="projectName">{{ item.projectName.length > 8 ? item.projectName.substring(0, 10) + '...' : item.projectName }}</span>
                  </el-tooltip>
                  <span class="roleName" v-if="item.roleName">{{ item.identity }}</span>
                </div>
                <el-popover placement="right" trigger="hover" v-if="scope.row.userProjects.length >= 3"
                            popper-class="scrollWarrp">
                  <div class="porjectContent">
                    <div class="projectRole" v-for="(item, index) in scope.row.userProjects" :key="index">
                      <svg-icon icon-class="projectIcon" class-name="proIcon"></svg-icon>
                      <span class="projectName">{{ item.projectName }}</span>
                      <span class="roleName" v-if="item.roleName">{{ item.identity }}</span>
                    </div>
                  </div>
                  <div slot="reference" class="projectRole">
                    <svg-icon icon-class="projectIcon" class-name="proIcon"></svg-icon>
                    <span class="projectName">......</span>
                  </div>
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="联系电话" prop="phone" min-width="100px"></el-table-column>
          <el-table-column label="邮箱" prop="email" min-width="200" show-overflow-tooltip></el-table-column>
          <el-table-column label="最后登录" prop="lastLoginTime" min-width="150" sortable="custom"></el-table-column>
          <el-table-column label="状态" width="100px">
            <template slot-scope="scope">
              <el-switch v-model="scope.row.ableFlag" :disabled="scope.row.identityType == 100 ? true : false" :active-value="0" :inactive-value="1" active-text="启用"
                         inactive-text="禁用" @change="changeStatus(scope.row)"/>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="200">
            <template slot-scope="scope">
              <div class="operation-col">
                <el-button type="text" @click="editOne(scope.row)">编辑</el-button>
                <el-button type="text" v-if="scope.row.identityType != 100"
                           @click="dataPermiss(scope.row)">数据权限
                </el-button>
                <el-button type="text" @click="resetPassword(scope.row)">初始化密码</el-button>
                <el-button type="text" @click="updateManager(scope.row)"
                           v-if="scope.row.identityType == 100">变更企业管理员
                </el-button>
                <el-tooltip :content="scope.row.isLock?'解锁':'锁定'" 
                v-if="scope.row.identityType != 100" effect="dark" placement="top-end">
                  <el-button class="operation" size="medium" type="text" @click="handleLock(scope.row)">
                    <svg-icon :icon-class="!scope.row.isLock ?'unlocked':'locked'" class-name="proIcon"></svg-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="删除" effect="dark" placement="top-end" v-if="scope.row.identityType != 100">
                  <el-button class="operation" size="medium" type="text" @click="delOne(scope.row)">
                    <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
                  </el-button>
                </el-tooltip>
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

    <iwDrawer :title="modalType == 1 ? '新增' : '编辑'" :visible.sync="dialogVisible" direction="rtl" size="50%"
              custom-class="demo-drawer" ref="drawer">
      <div class="managerSign titleSign" v-show="isManager">企业管理员</div>
      <div class="demo-drawer__content" v-if="dialogVisible">
        <userModel ref="userModel" :type="1" :modalType="modalType" :editData="modelData" @handleDialog="closeDialog">
        </userModel>
      </div>
      <template slot="footer">
        <el-button type="info" @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确定</el-button>
      </template>
    </iwDrawer>
    <iwDrawer title="编辑数据权限" :visible.sync="dialogVisibleTree" direction="rtl" size="20%"
              class="data-auth-drawer">
      <userData ref="userData" @handleDialog="closeDialog" @changeProject="handleDisabledBtn">
      </userData>
      <template slot="footer">
        <el-button type="info" @click="dialogVisibleTree = false">取消</el-button>
        <el-button type="primary" @click="confirmAuth" v-show="!disabledPermissBtn">确定</el-button>
      </template>
    </iwDrawer>

    <el-dialog title="变更企业管理员" class="dialogClass" :visible.sync="managerVisible" width="500px">
      <userManager ref="userManager" @handleDialog="closeDialog" v-if="managerVisible" :currentUser="currentUser">
      </userManager>
      <span slot="footer" class="dialog-footer">
        <el-button @click="managerVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdateManager">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {DatePicker, Dialog, Popover, Table, TableColumn, Tooltip} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import iwDrawer from "../../components/iw/iwDrawer.vue"
import userModel from "./components/userModel.vue"
import userData from "./components/userData.vue"
import userManager from "./components/userManager.vue"


export default {
  components: {
    iwDrawer,
    elTable: Table,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker,
    elPopover: Popover,
    elTooltip: Tooltip,
    elDialog: Dialog,
    userModel,
    userData,
    userManager
  },
  data() {
    return {
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      projectLists: [],
      projectIds: "",
      loginTime: [],
      codeList: [],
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
      selected: "1",
      dialogVisibleTree: false,
      managerVisible: false,
      managerForm: {},
      managerRules: {
        manager: [{required: true, message: "请选择", trigger: "change"}],
        password: [{required: true, message: "请输入密码", trigger: "blur"}]
      },
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 100,
      searchObj: {},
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
      stationList: [],
      treeUserId: "",
      currentUser: "",
      isManager: false,
      disabledPermissBtn: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  created() {
  },
  mounted() {
    this.sysAccountList()
    this.getAllStation()
  },
  watch: {},
  methods: {
    async getAllStation() {
      //角色列表
      let obj = {
        level: this.getAccountNameCn.roleLevel
      }
      let roleList = await http(api.selectAllRoleList, obj)
      // let roleList = await http(api.selectProjectAuthRole, {projectId: this.getStationCode})
      this.roleList = roleList
    },
    closeDialog(type) { //type:1新建编辑弹框，2数据权限弹框
      if (type === 1) {
        this.dialogVisible = false
        this.search()
      } else if (type === 2) {
        this.dialogVisibleTree = false
      } else {
        this.managerVisible = false
        this.search()
      }
    },
    changeRole() {
      this.$forceUpdate()
    },
    confirmAuth() {
      this.$refs.userData.confirmAuth()
    },
    // 数据权限
    dataPermiss() {
      this.$message({
        type: "info",
        message: "暂未开通"
      })
      // this.dialogVisibleTree = true
      // this.disabledPermissBtn = false
      // this.$nextTick(() => this.$refs.userData.dataPermiss(row))
    },
    handleDisabledBtn(val) {
      this.disabledPermissBtn = val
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
      this.dialogVisible = true
      this.modalType = 1
    },
    // 点击编辑调详情接口
    editOne(item) {
      let obj = {
        userId: item.userId
      }
      this.isManager = item.identityType === 100 ? true : false
      http(api.userDetails, obj).then((res) => {
        this.modelData = JSON.parse(JSON.stringify(res))
        delete this.modelData.password
        this.dialogVisible = true
        this.modalType = 2
      })
    },
    // 排序
    changeSort(val) {
      if (val.order == "ascending") {
        this.searchObj.orderByColumn = "last_login_time"
        this.searchObj.isAsc = "ascending"
      } else {
        this.searchObj.orderByColumn = "last_login_time"
        this.searchObj.isAsc = "descending"
      }
      this.sysAccountList()
    },
    //用户列表
    sysAccountList() {
      let obj = {
        ...this.searchObj,
        ...this.paginationData,
        endTime: this.loginTime?.[1],
        startTime: this.loginTime?.[0]
      }
      http(api.userList, obj).then((res) => {
        res.records.forEach(item => {
          if (item.userProjects && item.userProjects.length > 2) {
            item.showPorjects = item.userProjects.slice(0, 2)
          } else {
            item.showPorjects = item.userProjects
          }
        })
        this.tableList = res.records
        for (let i in this.tableList) {
          this.tableList[i].index = Number(i) + 1
        }
        this.total = res.total
      })
    },
    //新增
    confirmAdd() {
      this.$refs.userModel.confirmAdd()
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
          http(api.initPwd, {userId: item.userId}).then(() => {
            this.$message({
              type: "success",
              message: "初始化成功"
            })
            this.search()
          })
        })
    },
    //变更企业管理员
    updateManager(row) {
      this.managerVisible = true
      this.currentUser = row.userId

    },
    //变更企业管理员提交
    handleUpdateManager() {
      this.$refs.userManager.handleUpdateManager()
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
            this.$message.success(lockStr + "成功")
            this.search()
          })
        })
        .catch(() => {
        })
    },
    //删除
    delOne(item) {
      this.$confirm("确定删除此用户？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
        .then(() => {
          http(api.userRemove, {userId: item.userId}).then(() => {
            this.$message({
              type: "success",
              message: "删除成功"
            })
            this.search()
          })
        })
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

  /deep/ .input-with-select .sels {
    width: 115px !important;
    // border-radius: 4px 0 0 4px;
  }

  // /deep/ .el-tag.el-tag--info{
  //   max-width: 70px!important;
  // }
}

.titles {
  padding: 26px 0;
}

.dateAuth {
  height: 100%;
  overflow: auto;
}

.porjectContent {
  display: flex;
  flex-direction: column;
  margin: -12px 0;
  padding: 0 4px;
  height: fit-content;
  overflow: auto;

  .projectRole {
    border-bottom: 1px solid var(--border);
    margin: 0;
    line-height: 56px;
    min-width: 248px;
    width: fit-content;
    height: 56px;
  }

  .projectRole:last-of-type {
    border-bottom: 0;
  }
}

.user-projects {
  display: flex;
  flex-direction: column;
}

.projectRole {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  line-height: 33px;
  max-height: 100px;
  overflow: hidden;

  .projectName {
    color: var(--themeColor);
  }

  .roleName {
    color: var(--fontColorTitle);
    background: var(--infoBtnColor);
    padding: 0 8px;
    height: 24px;
    line-height: 24px;
    border-radius: 14px;
    margin-left: 4px;
  }
}

.proIcon {
  width: 16px;
  height: 16px;
  display: block;
  margin-right: 4px;
  color: var(--themeColor);
}

.projectRole:last-of-type {
  margin-bottom: 0;
}

.demo-drawer__content {
  padding-left: 0;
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

.searchForm {
  /deep/ .el-input--suffix {
    height: 38px;
  }
}


// /deep/ .el-input--suffix .el-input__inner {
//   padding-right: 24px !important;
// }


.dateTimes {
  width: 312px;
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
</style>
<style scoped lang="less">
.el-tag--warning {
  background: var(--themeColorAlpha10Per) !important;
  color: var(--themeColor) !important;
  border: none !important;
  margin-top: 4px;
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
  width: 16px;
  object-fit: contain;
}

/deep/ .operation-col {
  display: flex;
  align-items: center;
}

.data-auth-drawer {
  /deep/ .iw-drawer-body {
    padding-right: 0;

    .dateAuth {
      padding-right: 24px;
    }
  }
}

.nickNameContent {
  display: flex;
  line-height: 16px;
  align-items: center;
}

.managerSign {
  display: inline-block;
  text-align: center;
  width: 76px;
  height: 24px;
  line-height: 24px;
  font-size: 12px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: rgba(0, 128, 255, 1);
  background: rgba(0, 128, 255, 0.1);
  border-radius: 14px;
  margin: 5px;
}

.titleSign {
  position: absolute;
  top: 15px;
  left: 70px;
}
</style>
