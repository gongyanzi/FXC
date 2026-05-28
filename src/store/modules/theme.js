import {getSen, setSen} from "../../utils"
import {NAV_BGS, THEME_COLORS} from "../../theme/handler/colors"

export const THEME = {
  WHITE: "white",
  DARK: "dark"
}

const initialState = {
  theme: THEME.DARK,
  themeColor: THEME_COLORS[0],
  navBg: NAV_BGS[0]
}

const state = {
  theme: getSen("theme") || THEME.DARK,
  themeColor: getSen("themeColor") || THEME_COLORS[0],
  navBg: getSen("navBg") || NAV_BGS[0]
}

const getters = {
  getTheme: state => state.theme,
  getThemeColor: state => state.themeColor,
  getNavBg: state => state.navBg
}

const mutations = {
  setTheme(state, data) {
    state.theme = data || THEME.DARK
    setSen("theme",  state.theme)
  },
  setThemeColor(state, data) {
    state.themeColor = data || THEME_COLORS[0]
    setSen("themeColor",  state.themeColor)
  },
  setNavBg(state, data) {
    state.navBg = data || NAV_BGS[0]
    setSen("navBg",  state.navBg)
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
