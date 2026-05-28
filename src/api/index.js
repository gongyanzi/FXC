import Axios from "axios"
import {Message} from "element-ui"
import {get} from "lodash"
import Vue from "vue"
import router from "../router"
import store from "../store"

// 请求拦截器
Axios.interceptors.request.use((config) => {
  if (!config.headers["not-cancel"]) {
    config.cancelToken = new Axios.CancelToken(e => {
      store.commit("login/addCancelToken", {
        cancel: e,
        url: config.url
      })
    })
  }
  // 设置responseType为blob的条件：
  // 1. URL包含"/export"
  // 2. 或者请求头中有exportTabel标志（对应API定义中的export: true）
  if (config.url.indexOf("/export") >= 0 || config.url.indexOf("/energyTrendExport") >= 0) {
    config.responseType = "blob"
  }
  return config
}, () => {
})
// 响应拦截器

let messageInstance = null

function showError(message) {
  if (messageInstance) {
    messageInstance.close()
  }
  messageInstance = Message.error({message: message, offset: 70})
}

function checkoutStatus(config) {
  showError(config.data.msg)
  return false
}

const LOG_OUT_CODE = [
  1011, 420, 401, 403, 412
]

Axios.interceptors.response.use((config) => {
  if (config.status === 200 && config.data.code === 200) {
    if (config.data.data === null || config.data.data === undefined) {
      return config.data.msg
    } else {
      return config.data.data
    }
  } else if (config.status === 200 && config.data.code === 1010) {
    return {type: 1}
  } else if (config.status === 200 && LOG_OUT_CODE.includes(config.data.code)) {
    checkoutStatus(config)
    localStorage.setItem("userId", "")
    store.commit("resetStore")
    router.push("/")
  } else if (config.status === 200 && config.data.code === 1012) {
    checkoutStatus(config)
    router.push("/password")
    store.commit("resetStore")
  } else {
    return get(config, "config.headers.exportTabel") ? config.data : get(config, "config.headers.mute-error") ? {} : checkoutStatus(config)
  }
}, (error) => {

  if (error.response?.status === 401) {
    showError(error.response.data?.msg)
    localStorage.setItem("userId", "")
    router.push("/")
  } else if (Axios.isCancel(error)) {
    return Promise.reject({isCancel: true})
  } else {
    // showError("系统异常,请检查网络或联系运维人员")
    return Promise.reject(error)
  }
})

function setParameter(url, data) {
  const methods = url.method === "get" ? "params" : "data"
  let token = ""
  if (sessionStorage.getItem("token")) {
    token = sessionStorage.getItem("token")
  }
  return {
    url: url.url,
    method: url.method ? url.method : "post",
    headers: {
      "content-type": url.form ? "multipart/form-data" : "application/json;charset=UTF-8",
      "Authorization": token,
      "mute-error": url.mute,
      "exportTabel": url.export,
      "not-cancel": url.notCancel,
      "Client-Type": "PC",
      "Client-Project": sessionStorage.getItem("stationCode") || ""
    },
    [methods]: data ? data : {}
  }
}

function http(url, data, headerObj) {
  if (url.loding) {
    Vue.prototype.$ingAnimate.open()
  }
  return new Promise((resolve, reject) => {
    let res_ = setParameter(url, data)
    if (headerObj?.pageKey) {
      const headersNew = {...res_["headers"], ...headerObj}
      res_["headers"] = headersNew
    }
    Axios(res_).then(res => {
      if (res !== false) {
        resolve(res)
        if (url.loding) {
          Vue.prototype.$ingAnimate.close()
        }
      } else {
        reject(res)
        if (url.loding) {
          Vue.prototype.$ingAnimate.close()
        }
      }
    }).catch(ret => {
      reject(ret)
    })
  })
}

export default http
