import authApi from "http/authApi"
import airApi from "http/airApi"
import chargingApi from "http/chargimgApi"
import illApi from "http/illApi"
import phcApi from "http/phcApi"
import coreApi from "./coreApi"
import electricApi from "./electricApi"
import energyApi from "./energyApi"
import newTwiceApi from "./newTwiceApi"
import operate from "./operate"
import systeManage from "./systeManage"
import homeMicrogrids from "./homeMicrogrids"
import energyStorage from "./energyStorage"
import reportForms from "./reportForms"
import homeSchool from "./homeSchool"
import eventTrackingApi from "http/eventTrackingApi"
import screen from "./screen"
import homeCenter from "./homeCenter"
import homeMonitor from "./homeMonitor"
import assetManagement from "./assetManagement"
import projectTopology from "./projectTopology"
import dictionaryApi from "./dictionaryApi"
import equipmentManage from "./equipmentManage"
import eventManage from "./eventManage"
import deviceControl from "./deviceControl"
import equipmentMonitor from "./equipmentMonitor"
import electricEnergy from "./electricEnergy"

let api = {
  ...projectTopology,
  ...authApi,
  ...newTwiceApi,
  ...systeManage,
  ...energyApi,
  ...coreApi,
  ...electricApi,
  ...energyApi,
  ...operate,
  ...phcApi,
  ...airApi,
  ...reportForms,
  ...energyStorage,
  ...illApi,
  ...homeMicrogrids,
  ...chargingApi,
  ...homeSchool,
  ...eventTrackingApi,
  ...screen,
  ...homeCenter,
  ...homeMonitor,
  ...assetManagement,
  ...dictionaryApi,
  ...equipmentManage,
  ...eventManage,
  ...deviceControl,
  ...equipmentMonitor,
  ...electricEnergy
}
//生产环境判断  development
let baseUrl = window.IPConfig
if (sessionStorage.getItem("IPConfig")) {
  baseUrl = sessionStorage.getItem("IPConfig")
}

let customIpConfig = {}
if (sessionStorage.getItem("customIpConfig")) {
  customIpConfig = JSON.parse(sessionStorage.getItem("customIpConfig"))
}

const getBaseUrl = (key, defaultBase) => {
  const custom = api[key].custom
  return customIpConfig[custom] || defaultBase
}

if (process.env.NODE_ENV === "production") {
  Object.keys(api).forEach(item => {
    api[item].url = getBaseUrl(item, baseUrl) + "/" + api[item].url
  })
} else {
  Object.keys(api).forEach(item => {
    api[item].url = getBaseUrl(item, baseUrl) + "/" + api[item].url
  })
}
export default api
