<template>
  <div class="contents scrollWarrp">
    <div class="titles">个人中心</div>
    <div class="person">
      <div class="person_titles">
        <p></p>基本信息
      </div>
      <el-form ref="form" :model="searchObj" label-width="80px" label-position="top">
        <el-form-item label="头像" class="headImg">
          <div class="headSculp">
            <div class="headSculpImg">
              <iw-avatar :head-image="fileList" :size="48" :user-name="getAccountNameCn.accountNameCn"/>
            </div>
            <el-upload class="upload-demo" :before-upload="beforeAvatarUpload" action="#" 
            :http-request="handleAvatarSuccess">
              <el-button type="info">点击更换</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <!-- <el-form-item label="账号">
          <el-input v-model="searchObj.userName" disabled></el-input>
        </el-form-item> -->
        <el-form-item label="姓名">
          <el-input v-model.trim="searchObj.nickName" maxlength="30"></el-input>
        </el-form-item>
        <el-form-item label="手机">
          <el-input v-model="searchObj.phone" disabled></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="person">
      <div class="person_titles">
        <p></p>安全信息
      </div>
      <el-form ref="form" :model="searchObj" label-width="80px" label-position="top">
        <el-form-item label="邮箱">
          <el-input v-model.trim="searchObj.email" maxlength="30" disabled></el-input>
          <el-button type="info" @click="dialogEmail=true">修改</el-button>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model.trim="passwords" maxlength="30" type="password" disabled></el-input>
          <el-button type="info" @click="dialogPassword=true">
            修改</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="footer">
      <el-button @click="goPage">取消</el-button>
      <el-button type="primary" @click="modifyUser">更新</el-button>
    </div>
    <el-dialog title="修改邮箱" class="dialogClass dialogClassEmail" :close-on-click-modal="false"
     :visible.sync="dialogEmail" width="480px">
      <el-form ref="emails" label-position="top" :rules="ruleEmail" :model="modifyEmailObj" label-width="80px">
        <el-form-item label="账号密码" prop="password">
          <el-input v-model.trim="modifyEmailObj.password" maxlength="30" :type="mimaShowType" placeholder="请输入密码">
            <template slot="suffix">
              <div class="password-eye" @click="togglePassword()">
                <svg-icon v-if="modifyEmailObj1.hidePassword" icon-class="eye" class-name="titImg"></svg-icon>
                <svg-icon v-else icon-class="eyeopen" class-name="titImg"></svg-icon>
              </div>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model.trim="modifyEmailObj.email" maxlength="30" placeholder="请输入邮箱"></el-input>
        </el-form-item>
      </el-form>
      <span class="dialog-footer">
        <el-button @click="dialogEmail = false">取消</el-button>
        <el-button type="primary" @click="modifyEmail">确认修改</el-button>
      </span>
    </el-dialog>
    <el-dialog title="修改密码" class="dialogClass dialogClassPass" :visible.sync="dialogPassword" 
    :close-on-click-modal="false" width="480px">
      <el-form ref="passWord" label-position="top" :rules="rule" :model="modifyPassWord">
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input v-model.trim="modifyPassWord.oldPassword" maxlength="30" :type="oldShowType"
           placeholder="请输入当前登录密码">
            <template slot="suffix">
              <div class="password-eye" @click="togglePassword(1)">
                <svg-icon v-if="modifyPassWord1.hidePassword" icon-class="eye" class-name="titImg"></svg-icon>
                <svg-icon v-else icon-class="eyeopen" class-name="titImg"></svg-icon>
              </div>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model.trim="modifyPassWord.newPassword" maxlength="30" :type="newShowType" placeholder="请输入密码">
            <template slot="suffix">
              <div class="password-eye" @click="togglePassword(2)">
                <svg-icon v-if="modifyPassWord1.hidePassword1" icon-class="eye" class-name="titImg"></svg-icon>
                <svg-icon v-else icon-class="eyeopen" class-name="titImg"></svg-icon>
              </div>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmNewPassword">
          <el-input v-model="modifyPassWord.confirmNewPassword" maxlength="30" :type="newPShowType"
           placeholder="请再次输入密码">
            <template slot="suffix">
              <div class="password-eye" @click="togglePassword(3)">
                <svg-icon v-if="modifyPassWord1.hidePassword2" icon-class="eye" class-name="titImg"></svg-icon>
                <svg-icon v-else icon-class="eyeopen" class-name="titImg"></svg-icon>
              </div>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <span class="dialog-footer">
        <el-button @click="dialogPassword = false">取消</el-button>
        <el-button type="primary" @click="modifyPass">确认修改</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import iwAvatar from "components/iw/iwAvatar"
import {Dialog, Upload} from "element-ui"
import {checkLogin3, checkEmailRules} from "utils/rules"
import http from "http"
import api from "api"
import {replace, includes, join, last} from "lodash"
import {mapGetters} from "vuex"

import store from "../../store"
export default {
  components: {
    iwAvatar,
    elUpload: Upload,
    elDialog: Dialog
  },
  data() {
    const validatePass = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入新密码"))
      } else if (value != this.modifyPassWord.newPassword) {
        callback(new Error("新密码不一致"))
      } else {
        callback()
      }
    }
    return {
      passwords: "Nader@123",
      modifyEmailObj1: {
        hidePassword: true
      },
      modifyEmailObj: {},
      modifyPassWord: {},
      modifyPassWord1: {
        hidePassword: true,
        hidePassword1: true,
        hidePassword2: true
      },
      searchObj: {},
      dialogEmail: false,
      dialogPassword: false,
      rule: {
        oldPassword: [
          {validator: checkLogin3, trigger: "blur"}],
        newPassword: [
          {validator: checkLogin3, trigger: "blur"}],
        confirmNewPassword: [
          {validator: validatePass, trigger: "blur"}
        ]
      },
      ruleEmail: {
        password: [
          {validator: checkLogin3, trigger: "blur"}],
        email: [
          {validator: checkEmailRules, trigger: "blur"}]
      },
      fileList: "",
      imageTypes: ["jpeg", "jpg", "png"]
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    mimaShowType() {
      return this.modifyEmailObj1.hidePassword ? "password" : "text"
    },
    oldShowType() {
      return this.modifyPassWord1.hidePassword ? "password" : "text"
    },
    newShowType() {
      return this.modifyPassWord1.hidePassword1 ? "password" : "text"
    },
    newPShowType() {
      return this.modifyPassWord1.hidePassword2 ? "password" : "text"
    }
  },
  created() {
    this.obtainInfo()
  },
  methods: {
    togglePassword(type) {
      if(type == 1){
        this.modifyPassWord1.hidePassword = !this.modifyPassWord1.hidePassword
      }else if(type == 2){
        this.modifyPassWord1.hidePassword1 = !this.modifyPassWord1.hidePassword1
      }else if(type == 3){
        this.modifyPassWord1.hidePassword2 = !this.modifyPassWord1.hidePassword2
      }else{
        this.modifyEmailObj1.hidePassword = !this.modifyEmailObj1.hidePassword
      }
      
    },
    beforeAvatarUpload(file) {
      const fileType = last(file?.name?.split(".")) || replace(file.type, "image/", "")
      const isValidType = includes(this.imageTypes, fileType)
      const isValidSize = file.size / 1024 < 30000
      const errorMsg = []
      if (!isValidType) {
        errorMsg.push(`请上传正确的图片格式（${join(this.imageTypes, ", ")}）`)
      }
      if (!isValidSize) {
        errorMsg.push("图片大小不超过30M")
      }
      errorMsg.length && this.$message.error(errorMsg.join("且"))
      return isValidType && isValidSize
    },
    // 上传图片
    handleAvatarSuccess(data) {
      this.fileList = data.file
      const formData = new FormData()
      formData.append("file", data.file)
      http(api.fileUpload, formData).then((res) => {
        this.fileList = res
        this.searchObj.headImageUrl = res
      }).catch(() => {
        this.fileList = []
      })
    },
    // 获取信息
    obtainInfo() {
      http(api.userDetails, {userId: this.getAccountNameCn.userId}).then(res => {
        this.searchObj = res
        this.fileList = res.headImageUrl ? res.headImageUrl : ""
      })
    },
    modifyPass() {
      this.$refs.passWord.validate((valid) => {
        if (valid) {
          // 修改密碼
          let params = {
            // eslint-disable-next-line no-undef
            oldPassword: hex_md5(this.modifyPassWord.oldPassword),
            // eslint-disable-next-line no-undef
            newPassword: hex_md5(this.modifyPassWord.newPassword),
            // eslint-disable-next-line no-undef
            confirmNewPassword: hex_md5(this.modifyPassWord.confirmNewPassword)
           
          }
          http(api.modifyPassword, params).then(() => {
            this.obtainInfo()
            this.$message({
              type: "success",
              message: "修改成功"
            })
            this.dialogPassword = false
          })
        }
      })
    },
    modifyEmail() {
      this.$refs.emails.validate((valid) => {
        if (valid) {
          // 修改郵箱
          let params = {
            // eslint-disable-next-line no-undef
            password: hex_md5(this.modifyEmailObj.password),
            email: this.modifyEmailObj.email
          }
          http(api.modifyEmail, params).then(() => {
            this.obtainInfo()
            this.$message({
              type: "success",
              message: "修改成功"
            })
            this.dialogEmail = false
          })
        }
      })
    },
    modifyUser() {
      let params = {
        nickName: this.searchObj.nickName,
        headImageUrl: this.searchObj.headImageUrl
      }
      http(api.modifyBasicInfo, params).then(() => {
        this.obtainInfo()
        let account = this.getAccountNameCn
        account.headImageUrl = this.searchObj.headImageUrl
        account.accountNameCn = this.searchObj.nickName
        store.commit("login/setAccountNameCn", account)
        // localStorage.setItem("accountNameCn", JSON.stringify(account))
        this.$message({
          type: "success",
          message: "修改成功"
        })
      })
    },
    goPage(){
      this.$router.go(-1)
    }
  }
}
</script>
<style lang="less" scoped>
.dialogClassEmail{
  /deep/.el-dialog{
  margin-top: 34vh !important;
}
}
.dialogClassPass{
  /deep/.el-dialog{
  margin-top: 30vh !important;
}
}
.contents {
  width: calc(100% - 12px);
  height: 100%;
  border-radius: 24px;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  padding: 24px;
  overflow-y: scroll;
  .titles {
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 24px;
    color: var(--fontColorTitle);
    display: flex;
    align-items: center;
    .titImg {
      width: 18px;
      height: 18px;
      margin-right: 8px;
    }
  }
  .person {
    // width: 100%;
    // height: 100%;
    margin-top: 32px;
    
    .person_titles{
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 20px;
      color: var(--fontColorTitle);
      display: flex;
      align-items: center;
      margin-left: 16px;
      p{
        width: 4px;
        height: 20px;
        background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
        border-radius: 2px;
        margin-right: 8px;
      }
    }
    .el-form{
      margin-left: 40px;
    }
    /deep/.el-form-item {
      margin-top: 24px;
      .el-form-item__label {
        font-size: 16px;
        line-height: normal;
      }
      .el-input {
        width: 400px;
      }
      .el-upload-list {
        display: none;
      }
      .headSculp {
        display: flex;
        align-items: center;
      }
      .el-button {
        margin-left: 24px;
      }
    }
  }
  
  .footer {
    margin-top: 72px;
    display: flex;
    // justify-content: center;
  }
  .dialogClass {
    .password-eye {
      line-height: 50px;
      width: 18px;
      .titImg {
        height: 18px;
        width: 18px;
      }
    }
    /deep/.el-input {
      width: 100%;
    }
    /deep/.el-form-item__label {
      line-height: 14px;
    }
    .dialog-footer {
      display: flex;
      margin-top: 40px;
      justify-content: center;
    }
  }
}
/deep/.el-form-item__content{
    line-height: 10px !important;
  }
  .headImg{
    /deep/.el-form-item__label{
      margin-top: 5px;
    }
  }
</style>
