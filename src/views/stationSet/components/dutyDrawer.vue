<template>
  <iw-drawer @close="handleClose" title="项目成员" :visible="visible" size="40%">
    <div class="duties">
      <!-- <div class="group-label">
        <svg-icon icon-class="leader" class-name="proIcon titleStyle"></svg-icon>
        <span class="titleStyle">项目负责人</span>
      </div> -->
      <el-table :data="duties" :height="200" class="fixed-height">
        <el-table-column prop="userInfo" label="成员名称">
          <template slot-scope="scope">
            <el-select v-if="isNewRow(scope.row)" ref="selector" :value="selectedUser" placeholder="添加成员" 
              @change="handleAddUser" value-key="userId" filterable>
              <el-option v-for="user in selectableUsers" :key="user.userId" :value="user"
                :label="`${user?.nickName}（${user?.phone}）`">
                <div class="username-option">
                  <iw-avatar :head-image="user?.headImageUrl" :size="30" :user-name="user?.nickName" class="avatar"/>
                  <span class="username">{{ user?.nickName + "（" + user?.phone + "）" }}</span>
                </div>
              </el-option>
            </el-select>
            <div v-else class="username-col">
              <iw-avatar :head-image="scope.row?.headImageUrl" :size="30" :user-name="scope.row?.nickName"
               class="avatar"/>
              <span class="username">{{ scope.row?.nickName + "（" + scope.row?.phone + "）" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="roleId" label="成员角色">
          <template slot-scope="{row}">
            <el-select v-model="row.roleId" placeholder="请选择" class="identity_type" v-show="!isNewRow(row)">
              <el-option v-for="item in identityTypeList" :key="item.roleId" :label="item.identity" 
                :value="item.roleId"/>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column width="70" label="操作">
          <template slot-scope="{row}">
            <img :src="$loadImg('/icon/delete.svg')" class="delImg" v-show="!isNewRow(row)"
              @click="handleRemoveUser(row)"/>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template slot="footer">
      <el-button class="button" @click="handleClose">取消</el-button>
      <el-button class="button" type="primary" @click="handleSubmit()" :loading="isSaving">确认</el-button>
    </template>
  </iw-drawer>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {find} from "lodash"
import {Table, TableColumn} from "element-ui"
import IwDrawer from "components/iw/iwDrawer"
import iwAvatar from "components/iw/iwAvatar"

export default {
  name: "dutyDrawer",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    IwDrawer,
    iwAvatar
  },
  props: {
    formData: Object,
    visible: Boolean
  },
  data() {
    return {
      isSaving: false,
      users: [],
      duties: [],
      identityTypeList: [],
      selectedUser: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    selectableUsers() {
      return this.users.filter(user => !find(this.duties, ["userId", user?.userId]))
    }
  },
  watch: {
    formData() {
      this.duties = [{type: 1}]
      this.updateDutyUsers()
    },
    visible() {
      if (this.visible) {
        this.duties = []
        this.selectedUser = {}
        this.users = []
        this.isSaving = false
        this.loadUsers()
        this.getAllStation()
      }
    }
  },
  methods: {
    isNewRow(row) {
      return row?.type === 1
    },
    getAllStation() {
      http(api.selectProjectAuthRole, {projectId: this.formData.projectId}).then((res) => {
        this.identityTypeList = res
      })
    },
    loadUsers() {
      http(api.queryUserListByType).then(res => {
        this.users = res || []
        this.updateDutyUsers()
      }).catch(() => this.duties = [{type: 1}])
    },
    updateDutyUsers() {
      if (this.formData?.dutyUserInfos) {
        this.formData.dutyUserInfos.forEach((item, index) => {
          if (String(item.userId) === String(this.formData.enableDutyUsers[index].userId)) {
            item.roleId = Number(this.formData.enableDutyUsers[index].roleId)
          }
        })
        this.duties = [...this.formData?.dutyUserInfos, {type: 1}]
      }
    },
    handleAddUser(user) {
      this.duties = [...this.duties.slice(0, this.duties.length - 1), user, {type: 1}]
      this.duties.forEach((item, index) => {
        this.$set(this.duties, index, {
          ...item,
          roleId: this.identityTypeList[0].roleId
        })
      })
      this.$nextTick(() => {
        this.$refs.selector.$el.scrollIntoView()
      })
    },
    handleRemoveUser(selectUser) {
      this.duties = this.duties.filter(user => (user?.userId !== selectUser?.userId) || this.isNewRow(user))
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    handleSubmit() {
      this.isSaving = true
      // const dutyUsers = this.duties.map(({userId}) => userId).join(",")
      let dutyUsers = this.duties.map(item => ({
        userId: item.userId,
        roleId: item.roleId,
        identityType: item.identityType
      }))
      http(api.modifyProjectDutyUser, {
        projectId: this.formData.projectId, 
        dutyUsers: dutyUsers.slice(0, this.duties.length - 1)
      }).then(() => {
        this.$message({type: "success", message: "修改项目负责人成功"})
        this.$emit("success")
      }).finally(() => this.isSaving = false)
    }
  }
}
</script>
<style lang="less" scoped>
.group-label {
  font-size: 18px;
  font-weight: bold;
  color: var(--fontColorRegular);
  margin-bottom: 24px;

  &.contactor {
    margin-top: 10px;
  }
}

.proIcon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.titleStyle {
  vertical-align: middle;
  color: var(--fontColorTitle);
}

.duties {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.el-select-dropdown__item {
  height: fit-content !important;
}

.username-col, .username-option {
  display: flex;
  align-items: center;

  .avatarImgBox{
    width: 30px;
    height: 30px;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 8px;

    .avatarImg{
      width: 100%;
      height: 100%;
    }
  }

  &.username-option {
    padding: 4px 0;
  }

  .avatar {
    margin-right: 8px;
    display: flex;
  }
}

.delImg {
  cursor: pointer;
}
.identity_type{
  width: 100px;

  ::v-deep .el-input__inner {
    border: none !important;
    padding: 0;
  }

  ::v-deep .el-input__inner:hover{
    border: none !important;
  }
}
.el-table{
  border-radius: 16px 16px 0px 0px;
}
</style>

