import {SERVICE} from "./serviceHelper"

let api = {
  // 项目首页房间类型
  roomCategory: {
    url: SERVICE.CORE + "projectHomepage/room/category",
    method: "get"
  },
  // 设备数量列表
  rootBreakerNum: {
    url: SERVICE.CORE + "projectHomepage/breaker/num/list",
    method: "post"
  },
  // 房间类型对应设备信息
  breakerInfo: {
    url: SERVICE.CORE + "projectHomepage/room/breakerInfo",
    method: "get"
  },
  // 告警列表
  homeCenterWarningList: {
    url: SERVICE.CORE + "projectHomepage/warning/list",
    method: "get"
  },
  // 告警统计
  alarmCount: {
    url: SERVICE.CORE + "projectHomepage/alarm/count",
    method: "post"
  },
  // 电气故障统计
  electricalFaultList: {
    url: SERVICE.CORE + "projectHomepage/electricalFault/list",
    method: "post"
  },
  // 用电异常统计
  electricalAbnormalList: {
    url: SERVICE.CORE + "projectHomepage/electricalAbnormal/list",
    method: "post"
  },
  // 获取项目经纬度以及关联设备状态
  pointListGIS: {
    url: SERVICE.CORE + "projectHomepage/roomDot/list",
    method: "get"
  },
  // 获取项目经店铺状态
  pointInfoGIS: {
    url: SERVICE.CORE + "projectHomepage/roomInfo/list",
    method: "get"
  },
  // 首页店铺危险用电次数查询
  queryDangerEventNums: {
    url: SERVICE.CORE + "projectHomepage/queryDangerEventNums",
    method: "get"
  },
  // 修改送电次数
  updateCloseNums: {
    url: SERVICE.CORE + "projectHomepage/updateCloseNums",
    method: "post"
  },
  // 发起语音通知
  postCallNotification: {
    url: SERVICE.CORE + "projectHomepage/voice/call",
    method: "post"
  },
  // 实时电流
  getFireElectricParamByType: {
    url: SERVICE.CORE + "projectHomepage/realTime/current",
    method: "post"
  },
  // 更新项目地图缩缩放等级
  updateProjectMapZoom: {
    url: SERVICE.CORE + "project/updateZoomLevel",
    method: "get"
  },
  // 查询项目地图缩缩放等级
  queryProjectMapZoom: {
    url: SERVICE.CORE + "project/getZoomLevel",
    method: "get",
    mute: true
  },
  // 查询项目地图缩放到哪个市区
  queryProjectMapCity: {
    url: SERVICE.CORE + "project/searchByProjectId",
    method: "get"
  }
}

export default api
