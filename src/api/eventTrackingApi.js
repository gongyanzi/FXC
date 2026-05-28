import {SERVICE} from "./serviceHelper"

const eventTrackingApi = {
  // 埋点：页面点击
  trackPageClick: {
    url: SERVICE.OPERATE + "burialPoint/pageClick",
    method: "post",
    mute: true
  },
  // 埋点：页面停留
  trackPageRemain: {
    url: SERVICE.OPERATE + "burialPoint/pageRemain",
    method: "post",
    mute: true
  },
  // 埋点：首页自定义卡片使用
  trackCardsUse: {
    url: SERVICE.OPERATE + "burialPoint/cardRate",
    method: "post",
    mute: true
  }
}
export default  eventTrackingApi
