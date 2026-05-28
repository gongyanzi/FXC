import components from "components"
import * as echartss from "echarts"
import "echarts-liquidfill"
// import 'element-ui/lib/theme-chalk/index.css';
// 字典文件
import AMapLoader from "@amap/amap-jsapi-loader"
import {Loading, Message} from "element-ui"
import dictionaries from "utils/conCatModel"
import Vue from "vue"
import Print from "vue-printjs"
import App from "./App.vue"
import {registerCubeShape} from "components/charts/chart"
import "./components/svg"
import router from "./router/index"
import store from "./store/index"
import {formatUiValue} from "utils"
import prints from "./utils/echartPrint"
import ImgView from "./views/alarm/components/imageView/imageView"
import elementResizeDetectorMaker from "element-resize-detector"
import Vue2OrgTree from "vue-tree-color"
import {socket} from "utils/websocket"
import permissionDirective from "utils/permission"
import {checkPermission} from "utils/permission" // 导入递归检查函数
Vue.prototype.$checkPermission = checkPermission
Vue.use(permissionDirective)
socket.connect()
Vue.use(Vue2OrgTree)
Vue.use(Loading.directive)
Vue.use(Print)
Vue.use(prints)
// 使用 CSS
Vue.config.productionTip = false
Vue.prototype.$erd = elementResizeDetectorMaker()

Object.keys(components).forEach(key => {
  let name = key.replace(/(\w)/, v => v.toUpperCase()) //首字母大写
  Vue.component(`${name}`, components[key])
})

Vue.use(ImgView)
registerCubeShape(echartss)
Vue.prototype.$echarts = echartss

Vue.prototype.options = dictionaries.options
Vue.prototype.dictionaries = dictionaries.dictionaries
Vue.prototype.permissionCodes == undefined ? Vue.prototype.permissionCodes = store.state.login.permissionCodes : Vue.prototype.permissionCodes
// Vue.prototype.globalUrl = 'http://www.educvip.com/smart_sand/'
Vue.prototype.$imageUrls = window.IPConfig + "/cloud-core/file/download?filename="
Vue.prototype.$loadImg = (imgName) => {
  if (!imgName) {
    return null
  }
  const theme = store.getters["theme/getTheme"]
  try {
    try {
      return require(`@/assets/${theme || "white"}${imgName}`)
    } catch (e) {
      return require(`@/assets/white${imgName}`)
    }
  } catch (e) {
    return ""
  }
}
Vue.prototype.$formatUiValue = formatUiValue
Vue.prototype.resetSetItem = function (key, newVal) {
  if (key === "accountNameCn") {
    let newStorageEvent = document.createEvent("StorageEvent")
    const storage = {
      setItem: function (k, val) {
        sessionStorage.setItem(k, val)
        newStorageEvent.initStorageEvent("setItem", false, false, k, null, val, null, null)
        window.dispatchEvent(newStorageEvent)
      }
    }
    return storage.setItem(key, newVal)
  }
}
const $message = options => {
  return Message({
    ...options,
    offset: 70
  })
}
Vue.prototype.validSe = function (value, number = 255) {
  value = value.replace(/[`～*~!@#$%^&*()_\-+=<>?:"{}|,./;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘'，。、]/g, "").replace(/\s/g, "")
  if (value.length >= number) {
    this.$message({
      type: "warning",
      message: `输入内容不能超过${number}个字符`
    })
  }
  return value
};
["success", "warning", "info", "error"].forEach(type => {
  $message[type] = options => {
    if (typeof options === "string") {
      options = {
        message: options,
        offset: 70
      }
    }
    options.type = type
    return Message(options)
  }
})

Vue.prototype.$message = $message
Vue.prototype.$message.closeAll = Message.closeAll
Vue.prototype.$loadAMap = (params) => {
  window._AMapSecurityConfig = {
    securityJsCode: "2ab59c82570326554319b5734cf386ea"
  }
  return AMapLoader.load({
    key: "9eb291dcfdb7d02774c7680afcf33c9e",
    securityJsCode: "2ab59c82570326554319b5734cf386ea",
    version: "2.0",
    ...(params || {})
  })
}
Vue.directive("tipsDisplay", {
  bind (el, bind, vnode) {
    el.addEventListener("mouseenter", () => {
      if (vnode.child.$el.scrollWidth > vnode.child.$el.clientWidth) {
        vnode.child.disabled = false
      } else {
        vnode.child.disabled = true
      }
    })
  }
})
new Vue({
  router,
  store,
  render: h => h(App)
}).$mount("#app")
