import {getLoc, getSen, setLoc, setSen} from "utils"
import {filter, find, get} from "lodash"

const initialState = {
  collapse: true,
  flag: true,
  token: "",
  stationCode: "",
  stationInfo: {},
  accountNameCn: "", //登陆数据
  mapCode: "",
  readCount: "", //读数
  entrance: "", //入口
  isDomainCode: "", //入口
  customizeStationList: "", //入口
  customizeTopList: "", //入口
  singlenum: "", //入口
  cancelTokenArr: [], // 存储cancel token
  stations: [],
  sites: [],
  selectmenu: {},
  singleLine: {},
  siteCode: {},
  userId: "",
  phone: "",
  customInfo: {}
}

const state = {
  bindList: [] || getSen("bindList"),
  unBindList: [] || getSen("unBindList"),
  collapse: true,
  flag: true,
  token: "" || getSen("token"),
  stationCode: "" || getSen("stationCode"),
  stationInfo: getSen("stationInfo") || {},
  accountNameCn: "" || getLoc("accountNameCn"), //登陆数据
  mapCode: "" || getSen("mapCode"),
  readCount: "" || getSen("readCount"), //读数
  entrance: "" || getSen("entrance"), //入口
  isDomainCode: "" || getSen("isDomainCode"), //入口
  // language: getLanguage(),
  customizeStationList: "" || getSen("customizeStationList"), //入口
  customizeTopList: "" || getSen("customizeTopList"), //入口
  singlenum: "" || getSen("singlenum"), //入口
  cancelTokenArr: [], // 存储cancel token
  stations: getSen("stations"),
  sites: [] || getSen("sites"),
  selectmenu: {} || getSen("selectmenu"), // 当前路由对应的的一级
  exactCurrentMenu: {} || getSen("exactCurrentMenu"), // 当前路由的最小一级菜单，准确菜单对象
  singleLine: {} || getSen("singleLine"),
  siteCode: {} || get(getSen("stationInfo"), "siteCode"),
  userId: "" || getLoc("userId"),
  phone: "" || getLoc("phone"),
  customInfo: getSen("customInfo") || {}
}

const getters = {
  getBindList: state => state.bindList,
  getUnBindList: state => state.unBindList,
  getcollapse: state => state.collapse,
  getToken: state => state.token,
  getStationCode: state => state.stationCode,
  getStationInfo: state => state.stationInfo,
  getAccountNameCn: state => state.accountNameCn,
  getIdentityType: state => get(filter(state.accountNameCn.projectIdList, {"projectId": parseInt(state.stationCode)})[0], "identityType"),
  getMapCode: state => state.mapCode,
  getReadCount: state => state.readCount,
  getEntrance: state => state.entrance,
  getIsDomainCode: state => state.isDomainCode,
  // getLanguage: state => state.language,
  getCustomizeStationList: state => state.customizeStationList,
  getCustomizeTopList: state => state.customizeTopList,
  getSinglenum: state => state.singlenum,
  getStations: state => state.stations,
  getSites: state => state.sites,
  getSelectmenu: state => state.selectmenu,
  getExactCurrentMenu: state => state.exactCurrentMenu,
  getSoundSwitch: state => state.accountNameCn.soundSwitch,
  getSingleLine: state => state.singleLine,
  getSiteCode: state => get(state, "stationInfo.siteCode"),
  getUserId: state => state.userId,
  getPhone: state => state.phone,
  getCustomInfo: state => state.customInfo
}

const mutations = {
  setBindList(state, data) {
    state.bindList = data
    setSen("bindList", state.bindList)
  },
  setUnBindList(state, data) {
    state.unBindList = data
    setSen("unBindList", state.unBindList)
  },
  setFlag(state, data) {
    state.flag = data
  },
  setCollapse(state, data) {
    state.collapse = data
  },
  setToken(state, data) {
    state.token = data
    setSen("token", state.token)
  },
  setStations(state, data) {
    state.stations = data || []
    setSen("stations", data)
  },
  setSites(state, data) {
    state.sites = data
    setSen("sites", state.sites)
  },
  setStationCode(state, data) {
    state.stationCode = data
    setSen("stationCode", state.stationCode)
  },
  setStationInfo(state, data) {
    state.stationInfo = data
    setSen("stationInfo", state.stationInfo)
  },
  setAccountNameCn(state, data) {
    state.accountNameCn = data
    setLoc("accountNameCn", state.accountNameCn)
  },
  setMapCode(state, data) {
    state.mapCode = data
    setSen("mapCode", state.mapCode)
  },
  setReadCount(state, data) {
    state.readCount = data
    setSen("readCount", state.readCount)
  },
  setEntrance(state, data) {
    state.entrance = data
    setSen("entrance", state.entrance)
  },
  setPhone(state, data) {
    state.phone = data
    setSen("entrance", state.phone)
  },
  setIsDomainCode(state, data) {
    state.isDomainCode = data
    setSen("isDomainCode", state.isDomainCode)
  },

  setLanguage: (state, language) => {
    state.language = language
    setSen("language", state.language)
    // Cookies.set('language', language)
  },
  setCustomizeStationList(state, data) {
    state.customizeStationList = data
    setSen("customizeStationList", state.customizeStationList)
  },
  setCustomizeTopList(state, data) {
    state.customizeTopList = data
    setSen("customizeTopList", state.customizeTopList)
  },
  setSinglenum(state, data) {
    state.singlenum = data
    setSen("singlenum", state.singlenum)
  },
  addCancelToken({cancelTokenArr}, data) {
    cancelTokenArr.push(data)
  },
  clearCancelToken(state) {
    state.cancelTokenArr.map(item => {
      item.cancel(`${item.url}---路由切换取消请求`)
    })
    state.cancelTokenArr = []
  },
  setSelectmenu(state, data) {
    state.selectmenu = data
    setSen("selectmenu", state.selectmenu)
  },
  setExactCurrentMenu(state, data) {
    state.exactCurrentMenu = data
    setSen("exactCurrentMenu", state.exactCurrentMenu)
  },
  setSoundSwitch(state, data) {
    state.accountNameCn.soundSwitch = data
    setSen("accountNameCn", state.accountNameCn)
  },
  setSingleLine(state, data) {
    state.singleLine = data
    setSen("singleLine", state.singleLine)
  },
  cancelRequest(state, url) {
    find(state.cancelTokenArr, ["url", url])?.cancel()
    state.cancelTokenArr = state.cancelTokenArr.filter(item => item.url !== url)
  },
  setUserId(state, data) {
    state.userId = data
    setLoc("userId", state.userId)
  },
  setCustomInfo(state, data) {
    state.customInfo = data || {}
    setSen("customInfo", state.customInfo)
  },
  resetStore(state) {
    Object.assign(state, initialState)
  }
}
const actions = {}

export default {
  namespaced: true, //用于在全局引用此文件里的方法时标识这一个的文件名
  state,
  getters,
  mutations,
  actions
}
