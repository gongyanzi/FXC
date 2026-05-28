<template>
  <div>
    <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelData">
      <!-- <el-form-item label="用户账户" prop="username">
        <el-input v-model.trim="modelData.username" :disabled="modalType == 1 ? false : true">
        </el-input>
      </el-form-item> -->
      <el-form-item label="用户姓名" prop="nickName">
        <el-input v-model.trim="modelData.nickName" :maxlength="30"></el-input>
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input v-model.trim="modelData.phone" :disabled="modalType == 1 ? false : true" :maxlength="30"></el-input>
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model.trim="modelData.email" :disabled="modalType == 1 ? false : true" :maxlength="30"></el-input>
      </el-form-item>
      <!-- <el-form-item label="用户角色" prop="roleId1">
        <el-select placeholder="选择角色" @change="changeRole" style="width: 100%" v-model="modelData.roleId1">
          <el-option v-for="(item, index) in roleList" :value="item.roleId" :label="item.roleName" :key="index">
            {{ item.roleName }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item class="selectD" label="所属项目" prop="userProjects1" v-if="isProject">
        <el-select placeholder="选择项目" @change="$forceUpdate()" multiple style="width: 100%"
          v-model="modelData.userProjects1">
          <el-option v-for="(item, index) in stationList" :value="item.projectId" :label="item.projectName"
            :key="index">
            {{ item.projectName }}</el-option>
        </el-select>
      </el-form-item> -->
      <div class="passW" v-if="modalType == 1">
        <el-form-item label="登录密码" prop="passWord1">
          <el-input type="passWord" autocomplete="new-passWord" show-passWord :maxlength="30"
                    v-model.trim="modelData.passWord1" >
          </el-input>
        </el-form-item>
        <div class="prompt" v-if="!modelData.passWord1">
          <svg-icon icon-class="prompt" class-name="imgIcon"></svg-icon>
          初始化密码：Nader@123
        </div>
      </div>
      <div class="proRole" id="proRole"
           v-if="modalType === 1 || (modalType === 2 && this.modelData.identityType !== 100)">
        <div class="proRoTitle">参与项目与角色</div>
        <div class="proRoleCont" :class="showError ? 'proRoleCont_error' : ''">
          <div class="prL">
            <el-input placeholder="搜索项目" v-model.trim="modelData.projectName" :maxlength="50" @input="searchClick"
                      suffix-icon="el-icon-search"/>
            <div class="projects scrollWarrp">
              <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate"
                           @change="handleCheckAllChange">所有项目
              </el-checkbox>
              <div style="margin: 15px 0"></div>
              <el-checkbox-group v-model="selectProjects" @change="handleCheckedCitiesChange">
                <el-checkbox v-for="(item,index) in stationList" :label="item" :key="index">{{
                    item.projectName
                  }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
          <div class="prR">
            <div class="checkedNumber">
              已选择：{{ checkedCitieProjects.length }}个
            </div>
            <div class="checkedPrcont scrollWarrp">
              <div class="projectRoleNav" v-for="(item, index) in checkedCitieProjects" :key="index">
                <span>{{ item.projectName }}</span>
                <el-select placeholder="选择角色" @change="changeRole(item)" style="width: 100%"
                           v-model="item.roleId">
                  <el-option v-for="t in item.roleList" :value="t.roleId" :label="t.identity" :key="t.roleId">
                    {{ t.identity }}
                  </el-option>
                </el-select>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="el-form-item__error_custom"
      v-show="showError && (this.modalType === 1 || (this.modalType === 2 && this.modelData.identityType !== 100))">
        请选择参与项目与角色
      </div>
    </el-form>

  </div>
</template>
<script>
import api from "api"
import {checkEmailRules, checkLogin4, checkPhone} from "utils/rules"
import http from "http"
import {mapGetters} from "vuex"
import {sm4Encrypt} from "utils/sm4Util"
export default {
  props: {
    type: {//用户角色

    },
    modalType: {//1新建2修改
      type: Number
    },
    editData: {//用户角色
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      modelData: {},
      isIndeterminate: false,
      checkAll: false,
      showError: false,
      checkedCitieProjects: [],
      selectProjects: [],
      stationList: [],
      roleList: [],
      rules: {
        passWord1: [
          {required: false, validator: checkLogin4, trigger: "change"},
          {
            min: 8,
            max: 20,
            message: "长度在 8 到 20 个字符",
            trigger: "change"
          }
        ],
        nickName: [
          {required: true, message: "请输入用户姓名", trigger: "blur"},
          {min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur"}
        ],
        phone: [
          {required: true, message: "请输入联系电话", trigger: "blur"},
          {validator: this.modalType == 1 ? checkPhone : "", trigger: "blur"}
        ],
        email: [
          {max: 30, message: "不能超过30 个字符", trigger: "blur"},
          {required: false, validator: checkEmailRules, trigger: "blur"}
        ]

      }
    }
  },
  mounted() {
    this.getAllStation()
    if (this.modalType === 1) {
      this.modelData = {}
    } else {
      this.modelData = JSON.parse(JSON.stringify(this.editData))
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  
  methods: {
    async getAllStation() {
      // 项目列表
      let stationList = await http(api.projectList)
      this.stationList = stationList
      this.checkedCitieProjects = []
      this.selectProjects = []
      this.stationList.map(item => {
        item.roleList = item.roleVos.filter(i => {
          return i.defaultRole === 1
        })

        if (this.modalType === 2) { //修改回显
          if (this.modelData.userProjects.length > 0) {
            this.modelData.userProjects.forEach(t => {
              if (t.projectId === item.projectId) {
                this.selectProjects.push(item)
                item.identityType = t.identityType
                // let roleIdArr = item.roleList.filter(filItem => {
                //   return item.identityType == filItem.identityType
                // })
                // item.roleId = roleIdArr[0] && roleIdArr[0].roleId ? roleIdArr[0].roleId : ""
                item.roleId = t.roleId
                this.checkedCitieProjects.push({...item, identityType: t.identityType, roleId: t.roleId})
              } else {
                item.roleId = item.roleList[0] && item.roleList[0].roleId ? item.roleList[0].roleId : ""
                item.identityType = item.roleList[0] && 
                item.roleList[0].identityType ? item.roleList[0].identityType : ""
              }
            })
          } else {
            item.roleId = item.roleList[0] && item.roleList[0].roleId ? item.roleList[0].roleId : ""
            item.identityType = item.roleList[0] && item.roleList[0].identityType ? item.roleList[0].identityType : ""
          }
        } else {
          item.roleId = item.roleList[0] && item.roleList[0].roleId ? item.roleList[0].roleId : ""
          item.identityType = item.roleList[0] && item.roleList[0].identityType ? item.roleList[0].identityType : ""
        }
      })
    },

    //模糊搜索项目
    async searchProject(val) {
      let stationList = await http(api.projectList, {projectName: val})
      this.stationList = stationList
      this.stationList.map(item => {
        item.roleList = item.roleVos.filter(i => {
          return i.defaultRole === 1
        })
        if (item.roleList.length > 0) {
          item.roleId = item.roleList[0] && item.roleList[0].roleId ? item.roleList[0].roleId : ""
          item.identityType = item.roleList[0] && item.roleList[0].identityType ? item.roleList[0].identityType : ""
        }
      })
      if( this.selectProjects.length > 0 ){
        let selectedArr =  this.selectProjects.map( item => {
          if( item?.projectId ){
            return item.projectId
          }
        } )
        this.selectProjects = this.stationList.map( item => {
          if(selectedArr.includes(item.projectId)){
            return item
          }
        } )
      }
      if(this.stationList?.length === this.selectProjects?.length){
        this.isIndeterminate = true
        this.checkAll = true

      }else{
        if( this.selectProjects?.length == 0 ){
          this.isIndeterminate = false
          this.checkAll = false
        }else{
          this.isIndeterminate = false
          this.checkAll = false
        }
        
      }
    },
    searchClick(val) {
      this.$nextTick( () => {
        this.searchProject(val)
      } )
    },
    handleCheckAllChange(val) {
      this.checkedCitieProjects = []
      this.selectProjects = []
      if (val) {
        let checkedList = JSON.parse(JSON.stringify(this.stationList))
        let selectedList = JSON.parse(JSON.stringify(this.checkedCitieProjects))
        checkedList.map(item => {
          selectedList.map(t => {
            if (item.projectId === t.projectId) {
              item.roleId = t.roleId
              item.identityType = t.identityType
            }
          })
        })
        this.checkedCitieProjects = JSON.parse(JSON.stringify(checkedList))
        this.selectProjects = this.stationList

      } else {
        this.checkedCitieProjects = []
      }
      this.isIndeterminate = false
      this.showError = false
    },
    handleCheckedCitiesChange(value) {
      let checkedCount = value.length
      this.checkAll = checkedCount === this.stationList.length
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.stationList.length
      let checkedList = JSON.parse(JSON.stringify(value))
      let selectedList = JSON.parse(JSON.stringify(this.checkedCitieProjects))
      checkedList.map(item => {
        selectedList.map(t => {
          if (item.projectId === t.projectId) {
            item.roleId = t.roleId
            item.identityType = t.identityType
          }
        })
      })
      this.checkedCitieProjects = JSON.parse(JSON.stringify(checkedList))

      this.showError = false
    },
    //关联角色
    changeRole() {
      // this.checkedCitieProjects.map(item => {
      //   item.roleList.map(i => {
      //     if (i.identityType === item.identityType) {
      //       item.roleId = i.roleId ? i.roleId : ""

      //     }
      //   })
      // })
    },
    confirmAdd() {
      let userProjects = []
      this.checkedCitieProjects.map(item => {
        userProjects.push({
          identityType: item.identityType,
          roleId: item.roleId,
          projectId: item.projectId
        })
      })
      this.modelData.userProjects = userProjects
      // if( !this.modelData.userProjects ||  this.modelData.userProjects.length === 0  ){
      //   this.showError = true
      // }else{
      //   this.showError = false
      // }
      this.$refs["modelData"].validate((valid) => {
        if (valid && !this.showError) {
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
    //新增
    sysAccountAdd() {
      let modelData = JSON.parse(JSON.stringify(this.modelData))
      if (modelData.passWord1) {
        let pwd = ""
        // eslint-disable-next-line no-undef
        pwd = hex_md5(modelData.passWord1)
        modelData.passWord = pwd
      }

      modelData.userName = sm4Encrypt(modelData.phone)
      modelData.phone = sm4Encrypt(modelData.phone)
      delete modelData.passWord1
      http(api.userSave, {...modelData}).then(() => {
        this.$message({
          type: "success",
          message: "新增成功"
        })
        this.closeDialog()
      })
    },

    //修改
    sysAccountUpdate() {
      let modelData = JSON.parse(JSON.stringify(this.modelData))
      modelData.userName = sm4Encrypt(modelData.phone)
      modelData.phone = sm4Encrypt(modelData.phone)
      delete modelData.passWord1
      http(api.userModelUpdate, {...modelData}).then(() => {
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.closeDialog()
      })
    },
    closeDialog() {
      this.$emit("handleDialog", 1)
    }
  }
}
</script>
<style lang="less" scoped>
.porjectContent {
  padding: 0 16px;

  .projectRole {
    padding: 22px 0;
    border-bottom: 1px solid var(--border);
    margin: 0;
    padding-right: 50px;
  }

  .projectRole:last-of-type {
    border-bottom: 0;
  }
}

.projectRole {
  display: flex;
  align-items: center;
  font-size: 14px;
  line-height: 16px;
  margin-bottom: 26px;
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

.proRole {
  width: 100%;

  .proRoTitle {
    color: var(--fontColorTitle);
    font-size: 16px;
    line-height: 16px;
    margin-bottom: 16px;
    margin-left: 10px;
  }

  .proRoleCont {
    border: 1px solid var(--border);
    border-radius: 8px;
    width: 100%;
    display: flex;

    .prL {
      width: 50%;
      padding: 16px;
      border-right: 1px solid var(--border);

      .projects {
        margin-top: 20px;
        max-height: 450px;
        overflow: auto;

        /deep/ .el-checkbox-group {
          .el-checkbox {
            display: block;
            margin-top: 26px;
          }
        }
      }
    }

    .prR {
      padding: 16px;
      width: 50%;

      .checkedNumber {
        width: 100%;
        color: var(--fontColorTitle);
        font-size: 14px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--border);
      }

      .checkedPrcont {
        margin-top: 16px;
        max-height: 400px;
    overflow: auto;
        .projectRoleNav {
          display: flex;
          justify-content: space-between;
          margin-bottom: 24px;
          line-height: 14px;
          font-size: 14px;

          /deep/ .el-select {
            width: 120px !important;
          }

          /deep/ .el-input__inner {
            height: 14px;
            line-height: 14px;
            border: none !important;
          }

          /deep/ .el-input__icon {
            line-height: 14px;
          }

          /deep/ .el-input--suffix {
            height: 14px !important;
          }
        }
      }
    }
  }

  .proRoleCont_error {
    border-color: #F56C6C;
  }
}

.el-form-item__error_custom {
  color: #F56C6C;
  font-size: 12px;
  line-height: 1;
  padding-top: 4px;
}

.proRole::before {
  content: '*';
  color: #F56C6C;
  margin-right: 4px;
  position: absolute;
  display: none;
}

.proIcon {
  width: 16px;
  height: 16px;
  display: block;
  margin-right: 4px;
}

.projectSel {
  display: flex;

  span {
    font-size: 14px;
    width: 80px;
    color: var(--fontColorTitle);
    line-height: 40px;
  }
}

.projectRole:last-of-type {
  margin-bottom: 0;
}

.demo-drawer__content {
  padding-left: 0;
}


/deep/ .el-input--suffix .el-input__inner {
  padding-right: 24px !important;
}


.saveForm {
  display: flex;
  flex-wrap: wrap;

  // border: 1px solid red;
  .el-form-item {
    width: 40%;
    margin-bottom: 24px;
    margin-right: 9%;

    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }
  }
}

.passW {
  width: 40%;
  margin-right: 9%;
  position: relative;
  .el-form-item {
    width: 100%;
  }

  .prompt {
    padding-left: 0px;
    color: var(--fontColorRegular);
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
</style>
