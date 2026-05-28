import {SERVICE} from "http/serviceHelper"

let api = {
  // 查询空调开关设备控制日志列表
  queryAirConditionEventLogPage: {
    url: SERVICE.CORE + "/eventLog/queryAirConditionEventLogPage",
    method: "get"
  },
  // 设备状态查询
  airConditionInfoIsOnLine: {
    url: SERVICE.AIR + "/airConditionInfo/isOnLine",
    method: "post"
  },
  // 设备信息
  queryEquipmentList: {
    url: SERVICE.AIR + "/airConditionInfo/queryEquipmentList",
    method: "post"
  },
  // 查询空调监控区域结构树
  queryAirConditionMonitoringTree: {
    url: SERVICE.AIR + "/aircondition/queryAirConditionMonitoringTree",
    method: "get"
  },
  // 统计分析查询
  StatisticalAnalysis: {
    url: SERVICE.AIR + "/airConditionInfo/StatisticalAnalysis",
    method: "post"
  },
  // 解锁锁定
  lockOrUnlock: {
    url: SERVICE.AIR + "/aircondition/lockOrUnlock",
    method: "get"
  },
  // 更新设备时间
  updateTime: {
    url: SERVICE.AIR + "/airConditionInfo/updateTime",
    method: "post"
  },
  //定时控制-获取星期统计数量
  getWeeklyStatistics: {
    url: SERVICE.AIR + "/aircondition/WeeklyStatistics",
    method: "get"
  },
  //定时控制-获取空调查询结构树
  getBreakerTree: {
    url: SERVICE.AIR + "/aircondition//timing/getBreakerTree",
    method: "get"
  },
  //定时控制-添加
  add: {
    url: SERVICE.AIR + "/aircondition/timing/add",
    method: "post"
  },
  //定时控制-修改
  modify: {
    url: SERVICE.AIR + "/aircondition/timing/modify",
    method: "post"
  },
  //定时控制-删除
  remove: {
    url: SERVICE.AIR + "/aircondition/timing/remove",
    method: "post"
  },
  //定时控制-搜索列表
  getSearch: {
    url: SERVICE.AIR + "/aircondition/timing/search",
    method: "post"
    // mute: true
  },
  //定时控制-时间区间
  getTimePeriod: {
    url: SERVICE.AIR + "/aircondition/getTimePeriod",
    method: "post",
    mute: true
  },
  //定时控制-禁用启用
  able: {
    url: SERVICE.AIR + "/aircondition/timing/able",
    method: "post"
  }
}
export default api
