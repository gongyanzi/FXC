<template>
  <iw-modal :title="title" :visible="visible" @close="handleClose('ruleForm')" :width="'40%'">
    <p class="title">小组名称<span style="color: #D92B38;">*</span></p>
    <el-form :model="ruleForm" :rules="rules" ref="ruleForm">
      <el-form-item prop="groupName" :rules="rules.groupName">
        <el-input v-model="ruleForm.groupName" placeholder="请输入小组名称" class="groupinput" maxlength="30"></el-input>
      </el-form-item>
      <el-table :data="ruleForm.tableData" style="width: 100%" max-height="210" class="fixed-height" ref="table">
        <el-table-column width="70">
          <template slot-scope="scope">
            <el-button style="width: 24px !important;height: 24px !important;" size="small" icon="el-icon-minus"
              @click="deleteGroup(scope.$index)"></el-button>
          </template>
        </el-table-column>
        <el-table-column type="index" label="序号" width="80"></el-table-column>
        <el-table-column prop="nickname">
          <template #header>
            运维人员<span style="color:#D92B38;">*</span>
          </template>
          <template slot-scope="scope">
            <el-form-item :prop="'tableData.' + scope.$index + '.nickname'" :rules="rules.nickname">
              <!-- enable  0：启用,1：禁用 -->
              <el-select v-model="scope.row.nickname" @change="handleAddUser($event, scope.row)" placeholder="添加成员"
                value-key="userId" filterable style="width: 90px;" ref="selector" :disabled="!!(scope.row.enable)"
                @visible-change="visibleChange($event, scope.row, scope.$index)">
                <el-option v-for="user in selectableUsers" :key="user?.userId" :value="user" 
                :label="user?.nickName" :disabled="!!((user.summaryAbleFlag))">
                  <div class="username-option">
                    <iw-avatar :head-image="user?.headImageUrl" :size="30" :user-name="user?.nickName" class="avatar" />
                    <span class="username">{{ user?.nickName + "（" + user?.phone + "）" }}</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="电话">
          <template slot-scope="scope">
            <el-form-item :prop="'tableData.' + scope.$index + '.username'">
              <el-input v-model="scope.row.username" size="small" disabled></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" width="160">
          <template slot-scope="scope">
            <el-form-item :prop="'tableData.' + scope.$index + '.email'">
              <el-input v-model="scope.row.email" size="small" disabled></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="leaderFlag">
          <template #header>
            职责<span style="color:#D92B38;">*</span>
          </template>
          <template slot-scope="scope">
            <el-form-item :prop="'tableData.' + scope.$index + '.leaderFlag'" :rules="rules.leaderFlag">
              <el-select v-model="scope.row.leaderFlag" placeholder="请选择" style="width: 85px;"
                @change="leaderChange(scope.row)">
                <el-option v-for="item in option" :key="item.value" :label="item.label" :value="item.value"
                  :disabled="item.disabled">
                </el-option>
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
      </el-table>
      <div class="additem" @click="addItem">
        <i class="el-icon-plus"></i>
        <span>添加</span>
      </div>
      <div class="line"></div>
      <el-form-item>
        <div style="margin-top: 20px; text-align: right;">
          <el-button @click="handleClose('ruleForm')">取消</el-button>
          <el-button type="primary" @click="handleConfirm('ruleForm')">确认</el-button>
        </div>
      </el-form-item>
    </el-form>
  </iw-modal>
</template>

<script>
import iwAvatar from "components/iw/iwAvatar"
import iwModal from "components/iw/iwModal"
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {cloneDeep} from "lodash"
export default {
  name: "maintenanceModal",
  components: {
    iwAvatar,
    iwModal,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    visible: Boolean,
    title: String,
    editObj: Object
  },
  data() {
    return {
      groupId: "",
      ruleForm: {
        groupName: "",
        tableData: [{
          nickname: "",
          username: "",
          email: "",
          leaderFlag: ""
        }]
      },
      rules: {
        groupName: [{
          required: true,
          message: "请输入小组名称",
          trigger: "blur"
        }],
        nickname: [{
          required: true,
          message: "请选择运维人员",
          trigger: "change"
        }],
        leaderFlag: [{
          required: true,
          message: "请选择职责",
          trigger: "change"
        }]
      },
      option: [
        {
          label: "运维组长",
          value: 1
        },
        {
          label: "运维人员",
          value: 0
        }
      ],
      users: [],
      selectedUser: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    selectableUsers() {
      return this.users.filter((v) => this.ruleForm.tableData.every((val) => val.userId != v.userId))
    }
  },
  mounted() {
    this.loadUsers()
  },
  watch: {
    editObj: {
      handler(val) {
        if (val == null) {
          this.ruleForm.groupName = ""
          this.ruleForm.tableData = [
            {
              userId: "",
              nickname: "",
              username: "",
              email: "",
              leaderFlag: ""
            }
          ]
        } else {
          this.groupId = val.groupId
          // 获取运维小组详情
          http(api.operateGroupDetail, {
            id: val.groupId
          }).then(res => {
            this.ruleForm.groupName = res.name
            this.ruleForm.tableData = res.operateGroupUserList
          })
        }
      },
      deep: true
    }
  },
  methods: {
    // 获取人员信息
    loadUsers() {
      http(api.allProjectList, {
        projectId: this.getStationCode
      }).then(res => {
        this.users = res.filter(item=>item.summaryAbleFlag == 0) || []
      })
    },
    handleAddUser(val, row) {
      row.nickname = val.nickName
      row.username = val.phone
      row.email = val.email
      row.userId = val.userId
      this.$nextTick(() => {
        this.loadUsers()
      })
    },
    visibleChange(val, row, index) {
      if (val && row.userId) {
        this.ruleForm.tableData[index].userId = ""
        this.ruleForm.tableData[index].nickname = ""
        this.ruleForm.tableData[index].username = ""
        this.ruleForm.tableData[index].email = ""
        this.ruleForm.tableData[index].leaderFlag = ""
        this.ruleForm.tableData = cloneDeep(this.ruleForm.tableData)
      }
    },
    addItem() {
      this.ruleForm.tableData.push({
        userId: "",
        nickname: "",
        username: "",
        email: "",
        leaderFlag: ""
      })
      this.$nextTick(() => {
        const rows = this.$refs.table.$el.getElementsByClassName("el-table__row") || []
        const lastRow = rows[rows.length - 1]
        lastRow?.scrollIntoView?.()
      })
    },
    deleteGroup(index) {
      this.ruleForm.tableData.splice(index, 1)
    },
    leaderChange(row) {
      let arr = this.ruleForm.tableData.filter(item => {
        return item.leaderFlag == 1
      })
      if (arr.length > 1) {
        this.$message({
          type: "warning",
          message: "只能选择一个运维组长"
        })
        row.leaderFlag = ""
      }
    },
    handleConfirm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.title == "新增小组") {
            http(api.addOperateGroup,
              {
                projectId: this.getStationCode,
                name: this.ruleForm.groupName,
                operateGroupUserList: this.ruleForm.tableData
              }
            ).then(() => {
              this.$message({
                type: "success",
                message: "新增成功"
              })
              this.$emit("update:visible", false)
              this.$parent.getOperateGroupList()
            })
          } else {
            http(api.updateOperateGroup,
              {
                groupId: this.groupId,
                projectId: this.getStationCode,
                name: this.ruleForm.groupName,
                operateGroupUserList: this.ruleForm.tableData
              }
            ).then(() => {
              this.$message({
                type: "success",
                message: "编辑成功"
              })
              this.$parent.getOperateGroupList()
              this.$emit("update:visible", false)

            })
          }
        }
      })
    },
    handleClose(formName) {
      this.$refs[formName].resetFields()
      this.$emit("update:visible", false)
      this.$emit("changeEditObj")
      this.ruleForm.tableData = [
        {
          userId: "",
          nickname: "",
          username: "",
          email: "",
          leaderFlag: ""
        }
      ]
    }
  }
}
</script>

<style scoped lang="less">
.title {
  font-size: 16px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  color: var(--fontColorTitle);
  margin-bottom: 16px;
}

::v-deep .el-table {
  margin-top: 24px;

  .el-table__row td {
    border-radius: 0 !important;
    border-top: none !important;

    &:first-child {
      border-left: none !important;
      border-radius: 0;
    }

    &:last-child {
      border-right: none !important;
      border-radius: 0;
    }
  }

  .el-form-item {
    margin-bottom: 4px;
    margin-top: 4px;
  }

  .el-form-item__error {
    padding-top: 0px;
    margin-top: -8px;
  }
}

.additem {
  width: 50px;
  cursor: pointer;
  margin-top: 16px;
  color: var(--themeColor);

  i {
    margin-right: 5px;
  }
}

.line {
  margin-top: 15px;
  width: 100%;
  height: 1px;
  background: var(--border);
}

.groupinput {
  padding: 0 15px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.el-button--small {
  padding: 9px;
}

::v-deep .el-input__inner {
  border: none !important;
  padding: 0;
}

::v-deep .el-input__inner:hover {
  border: none !important;
}

.el-select {
  width: 73px;
}

.username-option {
  display: flex;

  .avatar {
    margin-right: 8px;
  }
}

::v-deep .el-input.is-disabled .el-input__inner {
  background-color: var(--background1stLvContainer) !important;
}
</style>
