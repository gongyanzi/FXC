<template>

  <div class="login_container">
    <div class="logo">
      <img :src="$loadImg('/center/logo.svg')">
    </div>
    <div class="contents2">

      <div class="contents_title">{{ isactive == "1" ? "修改" : "忘记" }}密码</div>
      <div class="contents_box" v-if="isactive == '1'">
        <el-form ref="userDataPwd" :model="userDataPwd" :rules="rulePwd" hide-required-asterisk>
          <el-form-item label="请输入手机号" prop="mobile">
            <el-input disabled class="login_input" maxlength="11" autocomplete="new-password" placeholder="请输入手机号"
                      v-model.trim="userDataPwd.mobile">
            </el-input>
          </el-form-item>
          <el-form-item label="请输入旧密码" prop="captcha">
            <el-input disabled class="login_input" :type="oldShowType" placeholder="请输入旧密码"
                      v-model.trim="userDataPwd.oldPwd" maxlength="20" autocomplete="new-password"
                      prop="newPswd">
            </el-input>
          </el-form-item>
          <el-form-item label="请输入新登录密码" prop="newPswd">
            <el-input class="login_input" :type="mimaShowType" placeholder="请输入新登录密码"
                      v-model.trim="userDataPwd.newPswd" maxlength="20" autocomplete="new-password"
                      prop="newPswd">
              <template slot="suffix">
                <div class="password-eye" @click="togglePassword(0)">
                  <img v-if="userDataPwd.hidePassword" src="../../assets/white/new/password-close.svg" alt="">
                  <img v-else src="../../assets/white/new/password-open.svg" alt="">
                </div>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="确定新登录密码" prop="okPswd">
            <el-input class="login_input" :type="mimaOkShowType" placeholder="确定新登录密码" maxlength="20"
                      v-model.trim="userDataPwd.okPswd" prop="okPswd">
              <template slot="suffix">
                <div class="password-eye" @click="togglePassword(1)">
                  <img v-if="userDataPwd.hideOkPassword" src="../../assets/white/new/password-close.svg" alt="">
                  <img v-else src="../../assets/white/new/password-open.svg" alt="">
                </div>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item style="text-align:center;">
            <el-button class=" botn" type="primary" @click="goBack">取消
            </el-button>
            <el-button class=" botn" type="primary" @click="submitForgetForm('userDataPwd')">修改密码
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="contents_box" v-if="isactive == '2'">
        <el-form ref="userData" :model="userData" :rules="rule" hide-required-asterisk>
          <el-form-item label="请输入手机号" prop="mobile">
            <el-input class="login_input" maxlength="11" autocomplete="new-password" placeholder="请输入手机号"
                      v-model.trim="userData.mobile">
              <!-- <template slot="prepend"><img :src="$loadImg('/center/password1.png')"></template> -->
            </el-input>
          </el-form-item>
          <el-form-item label="请输入验证码" prop="captcha">
            <el-input class="login_input  spec-input" autocomplete="new-password" placeholder="请输入验证码"
                      maxlength="20"
                      v-model.trim="userData.captcha">
              <!-- <template slot="prepend"><img :src="$loadImg('/center/password2.png')"></template> -->
              <template slot="append">
                <span class="code" v-if="count">{{ count }}s后重新获取</span>
                <el-button :loading="isLoading" type="text" class="code code-btn" @click="getCode" v-else
                           :disabled="isgetcode">点击获取验证码
                </el-button>
              </template>
              <!-- <template slot="append">
                <span class="code" v-if="count">{{ count }}s后重新获取</span>
                <span class="code" @click="getCode" v-else>点击获取验证码</span>
              </template> -->
            </el-input>
          </el-form-item>
          <el-form-item label="请输入新登录密码" prop="newPswd">
            <el-input class="login_input" :type="mimaShowType" placeholder="请输入新登录密码"
                      v-model.trim="userData.newPswd" maxlength="20" autocomplete="new-password"
                      prop="newPswd">
              <template slot="suffix">
                <div class="password-eye" @click="togglePassword(0)">
                  <img v-if="userData.hidePassword" src="../../assets/white/new/password-close.svg" alt="">
                  <img v-else src="../../assets/white/new/password-open.svg" alt="">
                </div>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="确定新登录密码" prop="okPswd">
            <el-input class="login_input" :type="mimaOkShowType" placeholder="确定新登录密码" maxlength="20"
                      v-model.trim="userData.okPswd" prop="okPswd" autocomplete="new-password">
              <template slot="suffix">
                <div class="password-eye" @click="togglePassword(1)">
                  <img v-if="userData.hideOkPassword" src="../../assets/white/new/password-close.svg" alt="">
                  <img v-else src="../../assets/white/new/password-open.svg" alt="">
                </div>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item style="text-align:center;">
            <el-button class=" botn" type="primary" @click="goBack">取消
            </el-button>
            <el-button class=" botn" type="primary" @click="submitForm('userData')">修改密码
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {checkLogin3, checkPhone} from "utils/rules"
import {mapGetters, mapMutations} from "vuex"
import {sm4Encrypt} from "utils/sm4Util"

export default {
  data() {
    const validatePass = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入新密码"))
      } else if (value != this.userData.newPswd) {
        callback(new Error("与新密码不一致"))
      } else {
        callback()
      }
    }
    const validateChangePass = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请输入新密码"))
      } else if (value != this.userDataPwd.newPswd) {
        callback(new Error("与新密码不一致"))
      } else {
        callback()
      }
    }
    return {
      isactive: "2",
      count: 0,
      timer: null,
      loginModel: 1,
      checked: false,
      accountCode: "",
      userData: {
        mobile: "",
        captcha: "",
        okPswd: "",
        newPswd: "",
        hidePassword: true,
        hideOkPassword: true
      },
      userDataPwd: {
        mobile: "",
        oldPwd: "",
        okPswd: "",
        newPswd: "",
        hidePassword: true,
        hideOkPassword: true,
        hideOldPwd: true
      },
      rule: {
        mobile: [
          // { message: '请输入手机号', trigger: 'blur' },
          {validator: checkPhone, trigger: "blur"}
        ],
        captcha: [{required: true, message: "请输入验证码", trigger: "blur"}],
        newPswd: [
          {validator: checkLogin3, trigger: "blur"}],
        okPswd: [
          {validator: validatePass, trigger: "blur"}
        ]
      },
      rulePwd: {
        mobile: [
          {validator: checkPhone, trigger: "blur"}
        ],
        oldPwd: [{validator: checkLogin3, trigger: "blur"}],
        newPswd: [
          {validator: checkLogin3, trigger: "blur"}],
        okPswd: [
          {validator: validateChangePass, trigger: "blur"}
        ]
      },
      isLoading: false
    }
  },
  computed: {
    ...mapGetters("login", ["getPhone"]),
    isgetcode() {
      const phoneReg = /^1[3456789]\d{9}$/
      if (this.userData.mobile && phoneReg.test(this.userData.mobile)) {
        return false
      } else {
        return true
      }
    },
    oldShowType() {
      return this.userDataPwd.hideOldPwd ? "password" : "text"
    },
    mimaShowType() {
      return this.userData.hidePassword ? "password" : "text"
    },
    mimaOkShowType() {
      return this.userData.hideOkPassword ? "password" : "text"
    }
  },
  created() {
    let that = this
    document.onkeypress = function (e) {
      let keycode = document.all ? event.keyCode : e.which
      if (keycode == 13) {
        that.login()// 登录方法名
        return false
      }
    }
    console.log(this.$route.query)
    this.isactive = this.$route.query.activeTab ? this.$route.query.activeTab : "2"
    this.userDataPwd.mobile = this.$route.query.phone ? this.$route.query.phone : ""
    this.userDataPwd.oldPwd = this.$route.query.oldP ? this.$route.query.oldP : ""
  },
  mounted() {
    console.log(this.getPhone)
    this.userData.mobile = this.getPhone ? this.getPhone : ""
  },
  methods: {
    ...mapMutations("login", ["setPhone"]),
    togglePassword(type) {
      if (type == 0) {
        this.userData.hidePassword = !this.userData.hidePassword
      } else if (type == 1) {
        this.userData.hideOkPassword = !this.userData.hideOkPassword
      } else {
        this.userDataPwd.hideOldPwd = !this.userDataPwd.hideOldPwd
      }
    },
    tab(num, formName) {
      if (this.userData.mobile) {
        let mobNumber = JSON.parse(JSON.stringify(this.userData.mobile))
        setTimeout(() => {
          this.userDataPwd.mobile = mobNumber
        }, 30)
      }
      if (this.userDataPwd.mobile) {
        this.userData.mobile = this.userDataPwd.mobile
      }
      console.log(num, this.isactive, formName)
      if (num != this.isactive) {
        // this.isactive = '0'
        this.$refs[formName].resetFields()
        this.isactive = num
      }
    },
    submitForgetForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.isForgetInitPWD()
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    isForgetInitPWD() {
      if (this.userDataPwd.newPswd === "Nader@123") {
        this.$message.error("不能设定密码为初始化密码！")
      } else {
        this.pwdForget()
      }
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.isInitPWD()
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    isInitPWD() {
      if (this.userData.newPswd === "Nader@123") {
        this.$message.error("不能设定密码为初始化密码！")
      } else {
        this.pwdUpdate()
      }
    },
    pwdForget() {
      // eslint-disable-next-line no-undef
      let pwd1 = hex_md5(this.userDataPwd.newPswd)
      // eslint-disable-next-line no-undef
      let obj = {
        userName: sm4Encrypt(this.userDataPwd.mobile),
        oldPassword: this.userDataPwd.oldPwd,
        newPassword: pwd1,
        confirmNewPassword: pwd1
      }
      console.log(obj)
      http(api.ChangePassword, obj).then(() => {
        this.$confirm("修改密码成功", {
          confirmButtonText: "确定",
          callback: () => {
            this.goBack()
          }

        })
      })
    },
    pwdUpdate() {
      let pwd1 = ""
      // eslint-disable-next-line no-undef
      pwd1 = hex_md5(this.userData.newPswd)
      // eslint-disable-next-line no-undef
      let obj = {
        phone: sm4Encrypt(this.userData.mobile),
        code: this.userData.captcha,
        newPassword: pwd1
      }
      http(api.webUpdatePwd, obj).then(() => {
        this.$confirm("修改密码成功", {
          confirmButtonText: "确定",
          callback: () => this.goBack()
        })
      })
    },
    goBack() {
      this.$router.push("/")
      this.setPhone("")
    },
    getCode() {
      const TIME_COUNT = 60
      // if (!this.userData.mobile) {
      //   this.$message.error('请输入手机号');
      //   return;
      // }
      // const phoneReg = /^1[3456789]\d{9}$/;
      // if(!phoneReg.test(this.userData.mobile)) {
      //   this.$message.error('电话号码格式不正确');
      //   return;
      // }
      this.isLoading = true
      http(api.getCaptcha, {phone: sm4Encrypt(this.userData.mobile)}).then(() => {
        this.$message.success("验证码已发送，请在手机中查看")
        this.isLoading = false
        if (!this.timer) {
          this.count = TIME_COUNT
          this.timer = setInterval(() => {
            if (this.count > 0 && this.count <= TIME_COUNT) {
              this.count--
            } else {
              clearInterval(this.timer)
              this.timer = null
            }
          }, 1000)
        }
      }).finally(() => this.isLoading = false)
    }
  }
}
</script>
<style lang="less" scoped>

.contents2 {
  text-align: center;

  .contents_title {
    text-align: left;
    font-size: 2.52rem;
    color: #fff;
    margin-bottom: 16px;
  }
  .login_input {
    width: 100%;
    border: 1px solid #282C38 !important;
    border-radius: 10px;
  }
  &_box {
    div {
      width: 88%;

      span {
        color: #fff;
      }

      .error_message {
        width: 100%;
        margin: 4px 0;
        height: 16px;

        span {
          color: #f56c6c;
          font-size: 12px;
        }
      }
    }

    .rember_password {
      margin-bottom: 8px;
    }
  }
}

.login_container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0F1B26;
  overflow: hidden;

  .contents2 {
    background: rgba(31, 41, 51, 0.4);
    width: 540px;
    border-radius: 16px;
    padding: 48px;
    border: 1px solid #1F2933;

    .contents_title {
      font-size: 24px;
      color: #fff;
    }
  }
}

.botn {
  //width: 300px;
  //background: rgba(42, 215, 195, 1);
  padding: 1rem 2.9rem;
  margin-top: 4.4rem;
  background: var(--themeColor) !important;
  border-radius: 5px !important;
  height: 5.3rem;
  border: none;

}

.code.el-button--text {
  //cursor: pointer;
  color: var(--themeColor) !important;
  // padding: 0 15px;
}

.code.is-disabled {
  //cursor: pointer;
  color: #829199 !important;
  // padding: 0 15px;
}

.code-btn {
  margin: 0 1px;
}

.logo {
  position: fixed;
  top: 20px;
  left: 20px;
}

/deep/ .el-input-group__append {
  color: rgb(42, 215, 195);
  background: rgba(24, 171, 154, 0) !important;
  cursor: pointer;
  border: none !important;
  border-left: 1px solid #282C38 !important;
}

/deep/ .el-form-item__label {
  font-size: 1.3rem;
  color: #acb6c6 !important;
}

/deep/ .el-input__inner {
  background: rgba(0, 0, 0, 0) !important;
  color: #829199 !important;
}

/deep/ input:-webkit-autofill,
/deep/ textarea:-webkit-autofill,
/deep/ select:-webkit-autofill {
  -webkit-text-fill-color: #829199 !important;

  -webkit-box-shadow: 0 0 0px 1000px rgba(5, 21, 81, 0) inset !important;

  background-color: rgba(5, 21, 81, 0);

  background-image: none;

  transition: background-color 50000s ease-in-out 0s; //背景色透明生效时长过渡效果启用时延迟的时间

}

/deep/ input:-webkit-autofill-selected {
  background: none !important;
}

/deep/ input:-webkit-autofill {
  box-shadow: 0 0 0px 1000px rgba(5, 21, 81, 0) inset !important;
}

/deep/ .el-form-item {
  margin-bottom: 1rem;
}

/deep/ .el-input-group--prepend .el-input__inner, /deep/ .el-input-group__append {
  border-radius: .91rem;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

/deep/ .el-input__inner {
  // border-radius: 0 !important;
  height: 5.09rem;
  border-radius: .91rem;

  &:focus {
    border: 2px solid var(--themeColor) !important;
  }
}

/deep/ .el-form-item__label {
  font-size: 1.45rem;
  color: #acb6c6 !important;
}

.spec-input /deep/ .el-input__inner {
  border-top-left-radius: .91rem;
  border-bottom-left-radius: .91rem;
  border-top-right-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
  color: #829199 !important;

  &:focus {
    border: 2px solid var(--themeColor) !important;
  }
}

.password-eye {
  display: flex;
  align-items: center;
  height: 100%;
  padding-right: 10px;

  img {
    width: 1.81rem;
    height: 1.81rem;
  }
}
</style>
