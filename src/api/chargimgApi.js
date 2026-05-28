import {SERVICE} from "./serviceHelper"

let api = {
  // 左侧数据
  getFindWorkState: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findWorkState",
    method: "post"
  },
  // 充电桩tab页面
  getTabList: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findChargeTab",
    method: "get"
  },
  // 查询充电桩类型(汽车，电瓶车)
  getChargingStationTypes: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findCarChargingStationTypes",
    method: "get"
  },
  // 查询充电桩位置树
  getDomainTree: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findDomainTree",
    method: "get"
  },
  // 充电桩列表
  getChargePage: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findChargePage",
    method: "post"
  },
  // 充电桩-历史数据
  getFindHistory: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findHistory",
    method: "post"
  },
  // 充电桩-实时数据
  getRealTimeInfo: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findRealTimeInfo",
    method: "get"
  },
  // 充电桩-充电记录
  getChargeRecord: {
    url: SERVICE.CHARGING + "ChargingStationMonitor/findChargeRecord",
    method: "get"
  }
}

export default api
