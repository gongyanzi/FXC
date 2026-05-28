import {SERVICE} from "./serviceHelper"

let api = {
  // 照明控制-左侧树
  getIlluminatingQueryLightingMonitoringTree: {
    url: SERVICE.ILL + "Illuminating/queryLightingMonitoringTree",
    method: "get"
  },
  // 照明控制-左侧树
  getIlluminatingTimingGetBreakerTree: {
    url: SERVICE.ILL + "Illuminating/timing/getBreakerTree",
    method: "get"
  },
  // 照明控制-星期统计
  getIlluminatingWeeklyStatistics: {
    url: SERVICE.ILL + "Illuminating/WeeklyStatistics",
    method: "get"
  },
  // 照明控制-获取时间段
  getIlluminatingGetTimePeriod: {
    url: SERVICE.ILL + "Illuminating/getTimePeriod",
    method: "post"
  },
  // 照明控制-获取定时任务列表
  getIlluminatingTimingSearch: {
    url: SERVICE.ILL + "Illuminating/timing/search",
    method: "post"
  },
  // 照明控制-禁启用定时控制
  setIlluminatingTimingAble: {
    url: SERVICE.ILL + "Illuminating/timing/able",
    method: "post"
  },
  // 照明控制-删除用定时控制
  setIlluminatingTimingRemove: {
    url: SERVICE.ILL + "Illuminating/timing/remove",
    method: "post"
  },
  // 照明控制-添加用定时控制
  setIlluminatingTimingAdd: {
    url: SERVICE.ILL + "Illuminating/timing/add",
    method: "post"
  },
  // 照明控制-修改用定时控制
  setIlluminatingTimingModify: {
    url: SERVICE.ILL + "Illuminating/timing/modify",
    method: "post"
  },

  //照明监控设备信息
  getQueryEquipmentList: {
    url: SERVICE.ILL + "lightingMonitoring/queryEquipmentList",
    method: "post"
  },
  //照明监控在离线信息
  getIsOnLine: {
    url: SERVICE.ILL + "lightingMonitoring/isOnLine",
    method: "post"
  },
  //照明监控历史信息批量
  getQueryEnergyList: {
    url: SERVICE.ILL + "lightingMonitoring/queryEnergyList",
    method: "post"
  },
  //设备远程操作
  getControlBreakerOpenClose: {
    url: SERVICE.CORE + "breakerCtr/controlBreakerOpenClose",
    method: "post"
  },
  // 查询灯光开关设备控制日志列表
  getLightingEventLog: {
    url: SERVICE.CORE + "eventLog/queryLightingEventLogPage",
    method: "get"
  },
  // 获取历史曲线
  getLightHistoryList: {
    url: SERVICE.ILL + "lightingMonitoring/historyList",
    method: "POST"
  },
  // 更新设备时间
  lightUpdateTime: {
    url: SERVICE.ILL + "lightingMonitoring/updateTime",
    method: "POST"
  }
}

export default api
