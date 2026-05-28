import {SERVICE} from "./serviceHelper"

let api = {
  //  密码登录
  loginByPassword: {
    url: SERVICE.CORE + "login",
    method: "post"
  },
  //  /手机登录，获取验证码
  getCaptcha: {
    url: SERVICE.CORE + "getVerifyCode",
    method: "post"
  },
  //  手机登录
  loginByMobile: {
    url: SERVICE.CORE + "smsLogin",
    method: "post"
  },
  //更新密码
  webUpdatePwd: {
    url: SERVICE.CORE + "updatePassword",
    method: "post"
  },
  updateSoundSwitch: {
    url: SERVICE.CORE + "updateSoundSwitch",
    method: "post"
  },
  getWebCaptcha: {
    url: SERVICE.CORE + "captcha",
    method: "get"
  }
}

export default api
