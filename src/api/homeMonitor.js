import {SERVICE} from "./serviceHelper"

let api = {
  // 报警次数统计
  alarmEventRecord: {
    url: SERVICE.OPERATE + "cockpit/eventRecord",
    method: "post"
  },
  // 设备统计
  equipmentCount: {
    url: SERVICE.OPERATE + "cockpit/equipment",
    method: "post"
  },
  // 电气故障统计
  electricalFaultCount: {
    url: SERVICE.OPERATE + "cockpit/electricalFault",
    method: "post"
  },
  // 违规用电统计
  breachElectricCount: {
    url: SERVICE.OPERATE + "cockpit/breachElectric",
    method: "post"
  },
  // 电气越限统计
  electricalOverLimitCount: {
    url: SERVICE.OPERATE + "cockpit/electricalOverLimit",
    method: "post"
  },
  // 房间类型统计
  roomTypeCount: {
    url: SERVICE.OPERATE + "cockpit/roomType",
    method: "post"
  },
  // 根据房间类型查看地图点位
  mapPoint: {
    url: SERVICE.OPERATE + "cockpit/mapPoint",
    method: "post"
  },
  // 根据地图点位查看点位详情
  mapPointDetail: {
    url: SERVICE.OPERATE + "cockpit/mapDetail",
    method: "post"
  }
}

export default api
