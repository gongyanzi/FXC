<template>
  <div class="container" id="logins">
    <!-- <img class="model-img" src="../../assets/white/new/model.png" alt=""> -->
    <!-- <img src="../../assets/dark/logo.svg" class="logo"> -->
    <div class="main">
      <div class="contentsout">
        <div class="contents padding-y">
          <div class="contents_box">
            <div class="titName">
              <div>
                <img :src="$loadImg('/global/magicLinkPower-black.png')">
                <span class="welcome">FXC 电安先锋</span>
              </div>
            </div>
            <div class="contents_title2 padding-x">
              <span :class="isactive == '1' ? 'active' : ''" @click="tab('1', 'login2')">密码登录</span>
              <span></span>
              <span :class="isactive == '2' ? 'active' : ''" @click="tab('2', 'login1')">验证码登录</span>
            </div>
            <div v-show="isactive == 1" class="padding-x">
              <el-form ref="login1" class="bigMargin" :model="userData" :rules="rule" hide-required-asterisk>
                <el-form-item label="请输入手机号" prop="accountName">
                  <el-input class="login_input" auto-complete="off" placeholder="请输入手机号" maxlength="20"
                            v-model.trim="userData.accountName">
                  </el-input>
                </el-form-item>
                <el-form-item label="请输入密码" prop="accountPassword">
                  <el-input :type="mimaShowType" class="login_input  spec-input" auto-complete="off"
                            placeholder="请输入密码" maxlength="30" v-model.trim="userData.accountPassword">
                    <template slot="append">
                      <div class="uppass" @click="gouppass">忘记密码</div>
                    </template>
                    <template slot="suffix">
                      <div class="password-eye" @click="togglePassword()">
                        <img v-if="userData.hidePassword" src="../../assets/white/new/password-close.svg" alt="">
                        <img v-else src="../../assets/white/new/password-open.svg" alt="">
                      </div>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item label="请输入验证码" prop="accountCode">
                  <div class="captcha-container">
                    <el-input 
                      class="login_input captcha-input" 
                      auto-complete="off"
                      placeholder="请输入验证码" 
                      maxlength="4" 
                      v-model.trim="userData.accountCode"
                    />
                    <div class="get-captcha" @click="getCaptchaImage()">
                      <img
                          v-if="captchaImage"
                          :src="captchaImage"
                          class="captcha-image"
                      />
                    </div>
                  </div>
                </el-form-item>
                <el-form-item class="checked-item" prop="checked1">
                  <el-checkbox v-model="userData.checked1" class="checked-item"></el-checkbox>
                  <span class="uppassss">
                    我已阅读并同意
                    <span @click="agreement">用户协议</span> 及 <span @click="statement">隐私政策</span>
                  </span>
                </el-form-item>
                <el-form-item class="login-item">
                  <el-button :loading="isLogining" class="login_input langbutton login" @click="login1">登录</el-button>
                </el-form-item>
              </el-form>
            </div>
            <div v-show="isactive == 2" class="padding-x">
              <el-form ref="login2" auto-complete="new-password" class="bigMargin" :model="userData2" :rules="rule2"
                       hide-required-asterisk>
                <el-form-item label="请输入手机号" prop="mobile">
                  <el-input class="login_input" auto-complete="new-password" placeholder="请输入手机号"
                            v-model.trim="userData2.mobile" maxlength="11">
                  </el-input>
                </el-form-item>
                <el-form-item label="请输入短信验证码" prop="captcha">
                  <el-input class="login_input  spec-input" auto-complete="new-password" placeholder="请输入短信验证码"
                            maxlength="20"
                            v-model.trim="userData2.captcha">
                    <template slot="append">
                      <span class="code" v-if="count">{{ count }}s后重新获取</span>
                      <el-button :loading="isLoading" type="text" class="code code-btn" @click="getCode" v-else>
                        点击获取验证码
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="请输入验证码" prop="accountCode">
                  <div class="captcha-container">
                    <el-input 
                      class="login_input captcha-input" 
                      auto-complete="off"
                      placeholder="请输入验证码" 
                      maxlength="4" 
                      v-model.trim="userData2.accountCode"
                    />
                    <div class="get-captcha" @click="getCaptchaImage()">
                      <img
                          v-if="captchaImage"
                          :src="captchaImage"
                          class="captcha-image"
                      />
                    </div>
                  </div>
                </el-form-item>
                <el-form-item class="checked-item" prop="checked2">
                  <el-checkbox v-model="userData2.checked2" class="checked-item"></el-checkbox>
                  <span class="uppassss">
                    我已阅读并同意
                    <span @click="agreement">用户协议</span> 及 <span @click="statement">隐私政策</span>
                  </span>
                </el-form-item>
                <el-form-item class="login-item">
                  <el-button :loading="isLogining" class="login_input langbutton login" @click="login2">登录</el-button>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- <div class="copyRight">
      <img class="icon" :src="$loadImg('/new/phone.svg')" alt="">
      400-99-02706 Copyright 2019-{{ currentYear }} 上海良信电器股份有限公司 版权所有
    </div> -->
    <el-dialog :visible.sync="dialogFormVisible2" class="dialogSheng" :show-close='false' width="400px">
      <div slot="title" class="dialog-head">
        <img :src="$loadImg('/new/loginerror.png')"> 密码错误
      </div>
      <div class="radioBox">
        您已连续5次输错密码，<br> 您可以选择手机登录或联系良信电器销售找回密码。
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="langbutton" @click="gomoblie">手机登录</el-button>
        <el-button class="langbutton" type="primary" @click="dialogFormVisible2 = false">我已了解</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {Dialog} from "element-ui"
import http from "http"
import {isNull} from "lodash"
import {checkLogin2, checkPhone, englishAndNumber} from "utils/rules"
import {sm4Encrypt} from "utils/sm4Util"
import {mapGetters, mapMutations} from "vuex"
import {changeTheme} from "../../theme/handler/theme"
import {THEME} from "@/store/modules/theme"
import {NAV_BGS, THEME_COLORS} from "@/theme/handler/colors"

export default {
  data() {
    return {
      userData: {
        accountName: "",
        accountPassword: "",
        accountCode: "",
        hidePassword: true,
        checked1: false
      },
      dialogFormVisible2: false,
      userData2: {
        mobile: "",
        captcha: "",
        accountCode: "", // 验证码
        checked2: false
      },
      count: 0,
      rule: {
        accountPassword: [
          {required: true, message: "请输入登录密码", trigger: "blur"},
          {validator: checkLogin2, trigger: "blur"}
        ],
        accountCode: [
          {required: true, message: "请输入验证码", trigger: "blur"},
          {validator: englishAndNumber, min: 4, max: 4, message: "验证码长度为4位", trigger: "blur"}
        ],
        checked1: [{required: true, validator: this.validateChecked, trigger: "blur"}],
        accountName: [
          {message: "请输入手机号", trigger: "blur"},
          {validator: checkPhone, trigger: "blur"}
        ]
      },
      rule2: {
        mobile: [
          {validator: checkPhone, trigger: "blur"}
        ],
        captcha: [{required: true, message: "请输入短信验证码", trigger: "blur"}],
        accountCode: [
          {required: true, message: "请输入验证码", trigger: "change"},
          {validator: englishAndNumber, min: 4, max: 4, message: "验证码长度为4位", trigger: "blur"}
        ],
        checked2: [{required: true, validator: this.validateChecked, trigger: "blur"}]
        
      },
      isLoading: false,
      isactive: "1",
      timer: null,
      isLogining: false,
      url: "",
      currentYear: "2024",
      captchaImage: "",
      captchaKey: "",
      expireTime: 0,
      captchaExpireTime: 0
    }
  },
  computed: {
    ...mapGetters("theme", ["getThemeColor", "getNavBg", "getTheme"]),
    ...mapGetters("login", ["getUserId", "getAccountNameCn"]),
    mimaShowType() {
      return this.userData.hidePassword ? "password" : "text"
    }
  },
  components: {
    elDialog: Dialog
  },
  created() {
    sessionStorage.clear()
    changeTheme(THEME.WHITE, THEME_COLORS[0], NAV_BGS[0])
    this.setStationCode("")
    let that = this
    document.onkeypress = function (e) {
      let keycode = document.all ? event.keyCode : e.which
      if (keycode == 13) {
        that.login1()// 登录方法名
        return false
      }
    }
  },
  mounted() {
    this.currentYear = new Date().getFullYear()
    this.$nextTick(() => {
      if (localStorage.getItem("userId")) {
        // localStorage.getItem("userId")
        this.goToIndexPage(this.getAccountNameCn)
      }
    })
    this.getCaptchaImage()
  },
  methods: {
    // ...mapMutations('login', ['setIdenityInfo']),
    ...mapMutations("login", ["setToken", "setProjects"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setAccountNameCn"]),
    ...mapMutations("login", ["setCustomizeStationList"]),
    ...mapMutations("login", ["setCustomizeTopList"]),
    ...mapMutations("theme", ["setTheme", "setThemeColor", "setNavBg"]),
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setStations"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setUserId"]),
    ...mapMutations("login", ["setPhone"]),
    togglePassword() {
      this.userData.hidePassword = !this.userData.hidePassword
    },
    validateChecked(rule, value, callback) {
      value ? callback() : callback(new Error("请先阅读并同意协议"))
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    },
    //获取登录信息
    login1() {
      if (this.isCaptchaExpired()) {
        return
      }

      this.$refs.login1.validate((valid) => {
        if (valid) {
          this.isLogining = true
          let pwd = ""
          let sm4EncryptName = sm4Encrypt(this.userData.accountName)
          // eslint-disable-next-line no-undef
          pwd = hex_md5(this.userData.accountPassword)
          let obj = {
            username: sm4EncryptName,
            password: pwd,
            captchaKey: this.captchaKey,
            captchaCode: this.userData.accountCode
          }
          http(api.loginByPassword, obj).then(res => {
            if (res.type == 1) {
              this.dialogFormVisible2 = true
            } else if (res.type == 2) {
              this.$message.error("密码已过期，请重新设置")
              this.$router.push({name: "password"})
            } else {
              this.goToIndexPage(res)
            }
          }).catch(error => {
            this.getCaptchaImage()
          }).finally(() => this.isLogining = false)
        }
      })
    },
    gomoblie() {
      this.isactive = "2"
      this.dialogFormVisible2 = false
    },
    tab(num, formName) {
      if (this.userData.accountName) {
        let mobNumber = JSON.parse(JSON.stringify(this.userData.accountName))
        setTimeout(() => {
          this.userData2.mobile = mobNumber
        }, 30)
      }
      if (this.userData2.mobile) {
        this.userData.accountName = this.userData2.mobile
      }

      if (num != this.isactive) {
        this.$nextTick(() => {
          if(num === "1" && this.$refs.login1) {
            this.$refs.login1.clearValidate()
          } else if(num === "2" && this.$refs.login2) {
            this.$refs.login2.clearValidate()
          }
        })
        this.isactive = num
      }
    },
    getCode() {
      const TIME_COUNT = 60
      if (!this.userData2.mobile) {
        this.$message.error("请输入手机号")
        return
      }
      let sm4EncryptName = sm4Encrypt(this.userData2.mobile)
      this.isLoading = true
      http(api.getCaptcha, {phone: sm4EncryptName}).then(() => {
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
    },
    //获取登录信息
    login2() {
      if (this.isCaptchaExpired()) {
        return
      }
      this.$refs.login2.validate((valid) => {
        // debugger
        if (valid) {
          this.isLogining = true
          let sm4EncryptName = sm4Encrypt(this.userData2.mobile)
          let obj = {
            code: this.userData2.captcha,
            phone: sm4EncryptName,
            captchaKey: this.captchaKey,
            captchaCode: this.userData2.accountCode
          }
          http(api.loginByMobile, obj)
            .then((res) => this.goToIndexPage(res))
            .catch(() => this.getCaptchaImage())
            .finally(() => this.isLogining = false)
        }
      })
    },
    goToIndexPage(res) {
      if (res) {
        if (res.initializePassword) {
          this.$message.error("请修改初始化密码！")
          this.setPhone(this.userData.accountName)
          let phone = this.isactive == 1 ? this.userData.accountName : this.userData2.mobile
          // eslint-disable-next-line no-undef
          let oldP = this.isactive == 1 ? hex_md5(this.userData.accountPassword) : ""
          this.$router.push({path: "/password", query: {activeTab: "1", phone: phone, oldP: oldP}})
        } else {
          this.setUserId(res.userId)
          this.setToken(res.tokenMap.access_token)
          this.setAccountNameCn(res)
          this.setCustomizeStationList(res.customizeStationList)
          this.setCustomizeTopList(res.customizeTopList)
          this.setStations(res.projectIdList || {})
          // if (res.isShowGroup === 1) {
          //   this.$router.push({path: "/center"})
          // } else 
          if (res.identityType == 100 && res.projectIdList?.length === 0) {
            this.setEntrance("console")
            this.each(res.roleMenuVoMap.groupMenuLeft[0])
            this.$nextTick(() => {
              this.$router.push(this.url)
            })
          } else {
            this.setEntrance("status")
            if (isNull(res.roleMenuVoMap) || res.projectIdList?.length === 0) {
              this.$message.error("用户未授权")
            } else {
              const projectId = res.projectIdList[0].projectId
              this.setStationCode(projectId)
              this.setStationInfo(res.projectIdList[0] || {})
              if (res.roleMenuVoMap.sideBarTop.length !== 0) {
                this.each(res.roleMenuVoMap.sideBarTop[0])
              } else if (res.roleMenuVoMap.sideBarBottom.length !== 0) {
                this.each(res.roleMenuVoMap.sideBarBottom[0])
              } else {
                this.$message.error("用户未授权")
              }
              this.$nextTick(() => {
                this.$router.push(this.url)
              })
            }
          }
        }

        this.updateTheme(res)
      }
    },
    each(res, url) {
      if (res.children.length > 0) {
        this.each(res.children[0], url)
      } else {
        this.url = res.routeUrl
      }

    },

    updateTheme(res) {
      const {theme, navigationColor, systemColor} = res
      this.setTheme(theme)
      this.setNavBg(navigationColor)
      this.setThemeColor(systemColor)
      // changeTheme(this.getTheme, this.getThemeColor, this.getNavBg)
    },
    gouppass() {
      this.$router.push({name: "password"})
    },
    getCaptchaImage() {

      http(api.getWebCaptcha).then(res => {
        if (res) {
          this.captchaKey = res.captchaKey ?? ""
          this.captchaImage = res.captchaImage ?? ""
          this.expireTime = res.expireTime ?? 0
          this.captchaExpireTime = Date.now() + this.expireTime * 1000
        } else {
          this.$message.error("验证码获取失败")
        }
      }).catch(error => {
        // this.$message.error("验证码获取异常: " + error.message)
      })
    },
    isCaptchaExpired() {
      if (this.captchaExpireTime && Date.now() > this.captchaExpireTime) {
        this.$message.error("验证码已失效，请重新获取")
        this.captchaImage = ""
        this.captchaExpireTime = 0
        this.getCaptchaImage()
        return true
      }
      return false
    },
    agreement() {
      window.open(process.env.BASE_URL + "agreement.html")
    },
    statement() {
      window.open(process.env.BASE_URL + "privacy.html")
    }
  }
}
</script>
<style lang="less" scoped>
@import "./less/login.less";

.copyRight {
  text-align: center;
  color: #ACB6C6;
  font-size: 1.45rem;
  position: fixed;
  bottom: 2.9rem;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;

  .icon {
    width: 12px;
    height: 12px;
    margin-right: 10px;
  }
}

.get-captcha {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: .91rem;
  
  //background: #00d8c3;
  min-width: 100px;
  min-height: 40px;
  

  .captcha-image {
    width: 100%;
    height: 100%;
    display: block;
  }
}
</style>
