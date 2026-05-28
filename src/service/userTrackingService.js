import store from "@/store"
import http from "http"
import api from "api"
import {TrackEvent} from "utils/eventTrack"
import {formatDate} from "utils"

let enterTime = ""
let menuId = ""

const buildRequestParam = () => {
  const {userId, userName, customId} = store.getters["login/getAccountNameCn"]
  const {projectId, projectName} = store.getters["login/getStationInfo"]
  return {userId, userName, customerId: customId, projectId, projectName}
}


const trackPageClick = (menuId, accessTime) => {
  const params = {...buildRequestParam(), menuId, accessTime: formatDate(accessTime), ...TrackEvent.Page_Click}
  http(api.trackPageClick, params)
}

const trackPageStay = (menuId, accessTime, logOutTime) => {
  const remainTime = Math.round((logOutTime.getTime() - accessTime.getTime()) / 1000)
  const params = {...buildRequestParam(), menuId, accessTime: formatDate(accessTime), remainTime, logOutTime: formatDate(logOutTime), ...TrackEvent.Page_Stay}
  http(api.trackPageRemain, params)
}

export const trackPageEvent = (to, from) => {
  if (to.menuId !== from.menuId) {
    const currentTime = new Date()
    if (from.menuId && from.menuId === menuId && enterTime) {
      // 离开旧页面，打点页面停留时间
      trackPageStay(from.menuId, enterTime, currentTime)
    }
    if (to.menuId) {
      enterTime = currentTime
      menuId = to.menuId
      // 打点进入页面
      trackPageClick(to.menuId, enterTime)
    } else {
      // 无菜单配置的页面不打点（e.g. 集团首页）
      menuId = ""
      enterTime = 0
    }
  }
}

export const trackCardsUse = (cards, event) => {
  const cardDtoList = cards?.map(({cardId, cardName}) => ({cardId, cardName}))
  const params = {...buildRequestParam(), cardDtoList, ...(event || {})}
  http(api.trackCardsUse, params)
}
