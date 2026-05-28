import {SERVICE} from "http/serviceHelper"

let api = {
  // 修改屏保显示时间
  editScreensaver: {
    url: SERVICE.CORE + "sysUserProjectScreensaver/edit",
    method: "post"
  },
  // 查询屏保显示时间
  queryByScreensaver: {
    url: SERVICE.CORE + "sysUserProjectScreensaver/queryByProjectId",
    method: "get"
  },
  // 驾驶舱-当月数据
  cockpitData: {
    url: SERVICE.ENERGY + "screensaver/cockpit/data",
    method: "post"
  },
  // 屏保配电管理
  queryPowerManagement: {
    url: SERVICE.ENERGY + "screensaver/queryPowerManagement",
    method: "get"
  },
  // 屏运维管理-故障告警数
  faultWarmingScreen: {
    url: SERVICE.ENERGY + "screensaver/oam/faultWarming",
    method: "post"
  },
  // 屏运维管理-用能管理
  queryEnergyManagement: {
    url: SERVICE.ENERGY + "screensaver/queryEnergyManagement",
    method: "post"
  }
}

export default api
