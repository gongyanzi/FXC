import {SERVICE} from "http/serviceHelper"

let api = {
  // 光伏系统绑定设备列表带分页
  queryBoundPhcBreakers: {
    url: SERVICE.PHC + "phc/bind/list",
    method: "get"
  },
  // 光伏系统解绑设备列表带分页
  queryUnbindPhcBreakers: {
    url: SERVICE.PHC + "phc/unbind/list",
    method: "get"
  },
  // 光伏设备批量解绑
  batchUnbindPhcBreakers: {
    url: SERVICE.PHC + "phc/remove",
    method: "get"
  },
  // 光伏设备批量绑定
  batchBindPhcBreakers: {
    url: SERVICE.PHC + "phc/save",
    method: "post"
  },
  // 光伏潮流图
  tidalChart: {
    url: SERVICE.PHC + "phc/queryPvChat",
    method: "get"
  },
  // 光伏主要设备
  mainPhotovoltaicEquipment: {
    url: SERVICE.PHC + "phc/queryEquipment",
    method: "get"
  },
  // 光伏逆变器设备运行状态
  equipmentOperationStatus: {
    url: SERVICE.PHC + "phc/queryInverterStatus",
    method: "post"
  },
  // 光伏电量、收益、节能
  energyEfficiencyThrough: {
    url: SERVICE.PHC + "phc/queryStatistics",
    method: "get"
  },
  // 光伏功率
  power: {
    url: SERVICE.PHC + "phc/queryPowerChat",
    method: "post"
  },
  // 光伏发电量
  powerGeneration: {
    url: SERVICE.PHC + "phc/queryPowerAndIcome",
    method: "get"
  },
  //设备运行光伏设备功率参数查询
  queryPhotovoltaicParameters: {
    url: SERVICE.PHC + "phcBreaker/queryPhotovoltaicParameters",
    method: "get"
  },
  // 设备运行列表
  breakerList: {
    url: SERVICE.PHC + "phc/breaker/list",
    method: "post"
  },
  // 设备运行页面左侧逆变器拓扑树
  conditionTree: {
    url: SERVICE.PHC + "phc/condition/tree",
    method: "get"
  },
  // 设备运行页面左侧逆变器拓扑树 -逆变器（按类型）
  conditionNodeTree: {
    url: SERVICE.PHC + "phc/condition/node/list",
    method: "get"
  },
  //设备运行按类型统计
  nodeNum: {
    url: SERVICE.PHC + "phc/condition/node/num",
    method: "get"
  },
  // 设备状态统计
  breakerStatistics: {
    url: SERVICE.PHC + "phc/breaker/statistics",
    method: "post"
  },
  // 设备详情
  breakerDetail: {
    url: SERVICE.PHC + "phc/breaker/detail",
    method: "get"
  },
  // 根据设备SN查询功率发电量
  queryPowerByCode: {
    url: SERVICE.PHC + "phc/queryPowerByCode",
    method: "post"
  }, 
  // 实时功率
  queryRealPower: {
    url: SERVICE.PHC + "phc/queryRealPower",
    method: "get"
  },
  // 查询指定点位的直流输入实时数据
  directCurrent: {
    url: SERVICE.PHC + "phc/point/direct/current",
    method: "get"
  },
  // 查询指定点位的交流输出实时数据
  exchangeCurrent: {
    url: SERVICE.PHC + "phc/point/exchange/current",
    method: "get"
  },
  // 查询指定点位的历史趋势数据
  pointHistory: {
    url: SERVICE.PHC + "phc/point/history",
    method: "post"
  },
  // 发电统计页面左侧设备列表
  statisticsTree: {
    url: SERVICE.PHC + "phc/statistics/tree",
    method: "get"
  },
  // 发电统计
  statisticsEenergy: {
    url: SERVICE.PHC + "phc/statistics/energy",
    method: "post"
  },
  // 获取当前设备的运行参数点位
  points: {
    url: SERVICE.PHC + "phc/points",
    method: "get"
  },
  // 今日负荷
  statisticsMicrogrids: {
    url: SERVICE.PHC + "phc/statistics",
    method: "get"
  }
}

export default api
