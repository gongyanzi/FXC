import {SERVICE} from "./serviceHelper"

let api = {
  //  懒加载
  queryBreakerManagementDomainTreeLazy: {
    url: SERVICE.CORE + "breakerManagement/queryBreakerManagementDomainTree-lazy",
    method: "get"
  },
  // 区域列表
  assetFuzzyQueryDomainList: {
    url: SERVICE.CORE + "breakerManagement/fuzzyQueryDomainList",
    method: "get"
  },
  // 区域列表
  locateTree: {
    url: SERVICE.CORE + "breakerManagement/locateTree",
    method: "get"
  },
  // 分页查询商铺信息列表
  breakerManagementList: {
    url: SERVICE.MONITOR + "breakerManagement/page",
    method: "post"
  },
  // 设备管理-商铺详情
  getCoreShopDetails: {
    url: SERVICE.CORE + "breakerManagement/getCoreShopDetails",
    method: "get"
  },
  // 设备管理-当前节点下的所有设备的充电异常和设备故障趋势
  trendChargingIdentificationAndFault: {
    url: SERVICE.CORE + "breakerManagement/trendChargingIdentificationAndFault",
    method: "get"
  },
  // 设备管理-当前节点下的所有设备的在离线统计
  countOffLineAndOnLine: {
    url: SERVICE.CORE + "breakerManagement/countOffLineAndOnLine",
    method: "get"
  },
  // 设备管理-当前节点下的所有设备的充电异常和设备故障统计
  countChargingIdentificationAndFault: {
    url: SERVICE.CORE + "breakerManagement/countChargingIdentificationAndFault",
    method: "get"
  },
  // 设备管理-设备统计
  breakerOnlineCount: {
    url: SERVICE.MONITOR + "breakerManagement/breakerCount",
    method: "post"
  },
  // 设备管理-事件类型
  breakerEventType: {
    url: SERVICE.MONITOR + "breakerManagement/eventType",
    method: "post"
  },
  // 设备管理-报警趋势
  breakerAlarmTrend: {
    url: SERVICE.MONITOR + "breakerManagement/alarmTrend",
    method: "post"
  },
  // 设备管理-详情
  breakerManageDetails: {
    url: SERVICE.MONITOR + "breakerManagement/breakerDetails",
    method: "get"
  },
  // 设备管理-导出设备
  breakerManageExport: {
    url: SERVICE.MONITOR + "breakerManagement/export",
    method: "post",
    export: true
  }
}

export default api
