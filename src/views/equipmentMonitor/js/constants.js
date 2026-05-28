export const DOMAIN_CATEGORY = {
  PROJECT: {name: "项目", type: "D01", category: "D01"},
  BUILDING: {name: "建筑", type: "D02", category: "D02"},
  FLOOR: {name: "楼层", type: "D03", category: "D03"},
  ROOM: {name: "房间", type: "D05", category: "D05"},
  DISTRIBUTION_ROOM: {name: "配电室", type: "D04", category: "D04"},
  EQUIPMENT: {name: "设备", type: "D07", category: "D07"}
}

export const EQUIPMENT_TYPE = {
  NDB: {key: "NDB", name: "小断", type: "NDB"},
  NDM: {key: "NDM", name: "塑壳", type: "NDM"},
  DB: {key: "DB", name: "模块", type: "DB"},
  EM: {key: "EM", name: "电表", type: "EM"},
  EF: {key: "EF", name: "电气火灾", type: "EF"}
}

export const EQUIPMENT_SUBTYPE = {
  NDB5E: {key: "NDB5E", name: "智能模块NDB5E", type: "NDB5E"}
}
