// 4.0
export const DOMAIN_CATEGORY = {
  PROJECT: {name: "项目", type: "D01", category: "D01"},
  BUILDING: {name: "建筑", type: "D02", category: "D02"},
  FLOOR: {name: "楼层", type: "D03", category: "D03"},
  ROOM: {name: "房间", type: "D05", category: "D05"},
  DISTRIBUTION_ROOM: {name: "配电室", type: "D04", category: "D04"},
  EQUIPMENT: {name: "设备", type: "D06", category: "D06"},
  DOWN_TOWN: {name: "商业区", type: "D07", category: "D07"}
}

// 4.0
export const EQUIPMENT_TYPE = {
  LOOP: {key: "LOOP", name: "回路", type: "HL", category: "D06"},
  TRANSFORMER: {key: "BYQ", name: "变压器", type: "BYQ", oldType: "03"},
  DISTRIBUTION_CABINET: {key: "PDG", name: "配电柜", type: "PDG", oldType: "05"},
  SENSOR: {key: "SENSOR", name: "传感器", type: "SENSOR", oldType: "07"},
  ZYDLQ: {key: "ZYDLQ", type: "ZYDLQ", name: "中压断路器", oldType: "08"},
  NDM: {key: "NDM", name: "塑壳", type: "NDM", oldType: "09"},
  NDB: {key: "NDB", name: "小断", type: "NDB", oldType: "10"},
  NDW: {key: "NDW", name: "框架", type: "NDW", oldType: "11"},
  DB: {key: "DB", name: "仪表", type: "DB", oldType: "12"},
  NDQ: {key: "NDQ", name: "双电源", type: "NDQ", oldType: "13"},
  ZHJDBHQ: {key: "ZHJDBHQ", name: "综合继电保护器", type: "ZHJDBHQ", oldType: "14"},
  SXT: {key: "SXT", name: "摄像头", type: "SXT", oldType: "15"},
  GS: {key: "NBQ", name: "逆变器", type: "NBQ", oldType: "16"},
  XSX: {key: "NBQ", name: "小三箱", type: "XSX"},
  BJQ: {key: "NBQ", name: "报警器", type: "BJQ"},
  GFB: {key: "NBQ", name: "光伏板", type: "GFB"},
  DJ: {key: "NBQ", name: "电机", type: "DJ"},
  KT: {key: "NBQ", name: "空调", type: "KT"},
  SF: {key: "NBQ", name: "水阀", type: "SF"},
  JQF: {key: "NBQ", name: "进气阀", type: "JQF"},
  DRL: {key: "NBQ", name: "电热炉", type: "DRL"},
  ZJ: {key: "NBQ", name: "闸机", type: "ZJ"},
  ZM: {key: "ZM", name: "照明", type: "ZM"},
  DT: {key: "DT", name: "电梯", type: "DT"},
  SZSB: {key: "SZSB", name: "生产设备", type: "SZSB"},
  CDZ: {key: "CDZ", name: "充电桩", type: "CDZ"},
  GZDW: {key: "GZDW", name: "直流屏", type: "GZDW"},
  DYDLQ: {key: "DYDLQ", name: "低压断路器", type: "DYDLQ"},
  DCLLJ: {key: "DCLLJ", name: "电磁流量计", type: "DCLLJ"},
  WJLLJ: {key: "WJLLJ", name: "涡街流量计", type: "WJLLJ"},
  BPQ: {key: "BPQ", name: "变频器", type: "BPQ"},
  CNX: {key: "CNX", name: "储能箱", type: "CNX"},
  KBRSVG: {key: "KBRSVG", name: "无功补偿设备", type: "KBRSVG"},
  PCS: {key: "PCS", name: "PCS", type: "PCS"},
  BMS: {key: "BMS", name: "BMS", type: "BMS"},
  EMS: {key: "EMS", name: "EMS", type: "EMS"}
}
export const CABINET_TYPE = {
  DYWGBCG: {key: "DYWGBCG", name: "低压无功补偿"},
  DYMLG: {key: "DYMLG", name: "母联柜"},
  DYLBG: {key: "DYLBG", name: "低压滤波柜"}
}
// 4.0
export const DOMAIN_ICON = {
  [DOMAIN_CATEGORY.PROJECT.type]: "tree1",
  [DOMAIN_CATEGORY.BUILDING.type]: "tree2",
  [DOMAIN_CATEGORY.ROOM.type]: "tree15",
  [DOMAIN_CATEGORY.FLOOR.type]: "tree16",
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: "tree4",
  [EQUIPMENT_TYPE.LOOP.type]: "tree6",
  [EQUIPMENT_TYPE.TRANSFORMER.type]: "tree3",
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: "tree5",
  [EQUIPMENT_TYPE.SENSOR.type]: "tree7",
  [EQUIPMENT_TYPE.ZYDLQ.type]: "tree8",
  [EQUIPMENT_TYPE.NDM.type]: "tree9",
  [EQUIPMENT_TYPE.NDB.type]: "tree10",
  [EQUIPMENT_TYPE.NDW.type]: "tree11",
  [EQUIPMENT_TYPE.DB.type]: "tree12",
  [EQUIPMENT_TYPE.NDQ.type]: "tree13",
  [EQUIPMENT_TYPE.ZHJDBHQ.type]: "tree14",
  [EQUIPMENT_TYPE.GS.type]: "tree17",
  [EQUIPMENT_TYPE.ZM.type]: "tree18",
  [EQUIPMENT_TYPE.KT.type]: "tree19",
  [EQUIPMENT_TYPE.XSX.type]: "tree20",
  [EQUIPMENT_TYPE.CDZ.type]: "tree21",
  [EQUIPMENT_TYPE.DJ.type]: "tree22",
  [EQUIPMENT_TYPE.BPQ.type]: "tree23",
  [EQUIPMENT_TYPE.CNX.type]: "tree25",
  [EQUIPMENT_TYPE.PCS.type]: "tree26",
  [EQUIPMENT_TYPE.BMS.type]: "tree27",
  [EQUIPMENT_TYPE.EMS.type]: "tree28"
}

export const VOLTAGE_TYPES = {
  DY: {value: 0.4, name: "低压", key: "DY"},
  ZY: {value: 10, name: "中压", key: "ZY"}
  // GY: {value: 35, name: '高压', key: 'GY'}
}

export const SENSOR_TYPES = {
  TEMPERATURE: {key: "00", value: "温度传感器"},
  HUMIDITY: {key: "01", value: "温湿度传感器"},
  WATER: {key: "02", value: "水浸传感器"},
  SMOKE: {key: "03", value: "烟雾传感器"},
  ACCESS: {key: "04", value: "门禁传感器"},
  DUST: {key: "05", value: "粉尘传感器"},
  VIBRATE: {key: "06", value: "振动传感器"}
}
//负荷
export const LOAD_TYPE = ["KT", "ZM", "CDZ"]
export const SITE_TYPE_MAP = {
  "01": "ele",
  "02": "pv"
}
// 项目拓扑能量链接设置（断路器）
export const ENERGY_CONNECTE_CIRCUIT_BREAKER = ["NDM", "NDB", "NDW", "ZYDLQ"]
// 项目拓扑能量链接设置（能源类型）
export const ENERGY_CONNECTE_TYPE = ["water", "electric", "gas", "steam"]

export const ENERGY_TYPE = {
  water: {key: "water", name: "水", icon: "energy2", iconAct: "energyAct2"},
  electric: {key: "electric", name: "电", icon: "energy1", iconAct: "energyAct1"},
  gas: {key: "gas", name: "燃气", icon: "energy3", iconAct: "energyAct3"},
  steam: {key: "steam", name: "蒸汽", icon: "energy4", iconAct: "energyAct4"},
  compressed_air: {key: "compressed_air", name: "压缩空气", icon: "energy4", iconAct: "energyAct4"}
}
export const SUPPORT_MONITOR_DOMAINS = [
  EQUIPMENT_TYPE.NDB.type, EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDW.type, EQUIPMENT_TYPE.ZHJDBHQ.type, EQUIPMENT_TYPE.NDQ.type,
  EQUIPMENT_TYPE.DB.type, EQUIPMENT_TYPE.TRANSFORMER.type, EQUIPMENT_TYPE.DYDLQ.type,
  DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type, EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type, EQUIPMENT_TYPE.ZYDLQ.type,
  EQUIPMENT_TYPE.KBRSVG.type, EQUIPMENT_TYPE.DJ.type, EQUIPMENT_TYPE.BPQ.type 
]

export const SUPPORT_ASSETS_DOMAINS = [
  DOMAIN_CATEGORY.PROJECT.type, DOMAIN_CATEGORY.BUILDING.type, DOMAIN_CATEGORY.FLOOR.type, DOMAIN_CATEGORY.ROOM.type,
  EQUIPMENT_TYPE.NDB.type, EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDW.type,
  EQUIPMENT_TYPE.DB.type, EQUIPMENT_TYPE.TRANSFORMER.type, EQUIPMENT_TYPE.DYDLQ.type,
  DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type, EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type, EQUIPMENT_TYPE.ZYDLQ.type
]

export const AREA_TYPE_LIST = [DOMAIN_CATEGORY.PROJECT.type, DOMAIN_CATEGORY.FLOOR.type,
  DOMAIN_CATEGORY.BUILDING.type, DOMAIN_CATEGORY.ROOM.type, DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]

export const SUPPORT_OPEN_CLOSE_DOMAINS = [
  EQUIPMENT_TYPE.ZYDLQ.type, EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDB.type,
  EQUIPMENT_TYPE.NDW.type, EQUIPMENT_TYPE.ZHJDBHQ.type
]

export const LOAD_DOMAIN = [
  EQUIPMENT_TYPE.CDZ.type, EQUIPMENT_TYPE.SZSB.type, EQUIPMENT_TYPE.DJ.type, EQUIPMENT_TYPE.DT.type,
  EQUIPMENT_TYPE.KT.type, EQUIPMENT_TYPE.ZM.type, EQUIPMENT_TYPE.DRL.type
]

export const SUPPORT_TIME_OPEN_CLOSE_DOMAINS = [
  EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDB.type,
  EQUIPMENT_TYPE.NDW.type
]
export const SUPPORT_OPEN_CLOSE_STRATEGY_DOMAINS = [
  EQUIPMENT_TYPE.NDM.type,
  EQUIPMENT_TYPE.NDW.type
]
export const UNSUPPORT_CABINET = [CABINET_TYPE.DYWGBCG.key, CABINET_TYPE.DYMLG.key, CABINET_TYPE.DYLBG.key]
export const ENERGY_UNIT = {
  electric: "kW·h",
  water: "t"
}

export const ENERGY_NAME = {
  electric: "电",
  water: "水"
}

export const SUPPORT_LIGHT_OPEN_CLOSE_DOMAINS = [
  EQUIPMENT_TYPE.ZM.type
]
export const SUPPORT_AIRCONDITION_DOMAINS = [
  EQUIPMENT_TYPE.KT.type
]

export const DISABLED_PARENT_COMBINE_NODE = [
  DOMAIN_CATEGORY.BUILDING.type, DOMAIN_CATEGORY.FLOOR.type, DOMAIN_CATEGORY.ROOM.type,
  DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type, EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type, EQUIPMENT_TYPE.LOOP.type
]

export const EMPTY_IMG = "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iODBweCIgaGVpZ2h0PSI4MXB4IiB2aWV3Qm94PSIwIDAgODAgODEiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8dGl0bGU+5YiH54mHPC90aXRsZT4KICAgIDxkZWZzPgogICAgICAgIDxsaW5lYXJHcmFkaWVudCB4MT0iNTAlIiB5MT0iMCUiIHgyPSI1MCUiIHkyPSIxMDAlIiBpZD0ibGluZWFyR3JhZGllbnQtMSI+CiAgICAgICAgICAgIDxzdG9wIHN0b3AtY29sb3I9IiNCNENGREEiIG9mZnNldD0iMCUiPjwvc3RvcD4KICAgICAgICAgICAgPHN0b3Agc3RvcC1jb2xvcj0iIzdEQTFCMyIgb2Zmc2V0PSIxMDAlIj48L3N0b3A+CiAgICAgICAgPC9saW5lYXJHcmFkaWVudD4KICAgICAgICA8bGluZWFyR3JhZGllbnQgeDE9IjUwJSIgeTE9IjAlIiB4Mj0iNTAlIiB5Mj0iMTAwJSIgaWQ9ImxpbmVhckdyYWRpZW50LTIiPgogICAgICAgICAgICA8c3RvcCBzdG9wLWNvbG9yPSIjQjRDRkRBIiBvZmZzZXQ9IjAlIj48L3N0b3A+CiAgICAgICAgICAgIDxzdG9wIHN0b3AtY29sb3I9IiM3REExQjMiIG9mZnNldD0iMTAwJSI+PC9zdG9wPgogICAgICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgICA8L2RlZnM+CiAgICA8ZyBpZD0i6aG16Z2iLTEiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIxIiBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPgogICAgICAgIDxnIGlkPSLnvLrnnIHpobUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMTA5LjAwMDAwMCwgLTY2OS4wMDAwMDApIj4KICAgICAgICAgICAgPGcgaWQ9Iue8lue7hC0yMCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDIyLjAwMDAwMCwgNTEyLjI1MDAwMCkiPgogICAgICAgICAgICAgICAgPGcgaWQ9IuefqeW9oiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjg3LjAwMDAwMCwgMTU3LjAwMDAwMCkiPgogICAgICAgICAgICAgICAgICAgIDxwYXRoIGQ9Ik02NCw4IEM2Ni4yMDkxMzksOCA2OCw5Ljc5MDg2MSA2OCwxMiBMNjgsNzYgQzY4LDc4LjIwOTEzOSA2Ni4yMDkxMzksODAgNjQsODAgTDE2LDgwIEMxMy43OTA4NjEsODAgMTIsNzguMjA5MTM5IDEyLDc2IEwxMiwxMiBDMTIsOS43OTA4NjEgMTMuNzkwODYxLDggMTYsOCBMNjQsOCBaIE02MywxNiBMMTcsMTYgTDE3LDc1IEw2Myw3NSBMNjMsMTYgWiIgaWQ9IuW9oueKtue7k+WQiCIgZmlsbD0idXJsKCNsaW5lYXJHcmFkaWVudC0xKSIgb3BhY2l0eT0iMC4yMDAwMDAwMDMiPjwvcGF0aD4KICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPSJNNjMsNzUgTDE3LDc1IEwxNywxNiBMMTcuMTAyMTM0LDE4LjgyODA0NzIgQzE3LjUwMjA4ODMsMjkuMTk3NTUzNCAxOC4xODIxMzUxLDM5LjU2NzA1OTYgMTkuMTQyMjc0Niw0OS45MzY1NjU4IEMyMC4xODk2OTk1LDYxLjI0ODc1NDQgMjEuMTQyMjc0Niw2Ny45MzY1NjU4IDIyLDcwIEMyNi44OTY4MTY1LDcxLjMxNzY1MzIgMzEuODIyODg4MSw3Mi4xNTc3NzIzIDM2Ljc3ODIxNDcsNzIuNTIwMzU3MiBDNDEuMDc5MDY0Myw3Mi44MzUwNTM1IDQ4LjIzMTMzLDcyLjk5NzA1NDMgNTguMjM1MDExOSw3My4wMDYzNTk3IEw2MC4yMjg2Mzc4LDczLjAwNjIzMiBDNjEuMTMwODY0NCw3My4wMDUzMDkzIDYyLjA1NDY1MTgsNzMuMDAzMjMxOSA2Myw3MyBMNjMsNzMgTDYzLDc1IFoiIGlkPSLlvaLnirbnu5PlkIgiIGZpbGw9IiMzMzQzNjUiIG9wYWNpdHk9IjAuNDAwMDAwMDA2Ij48L3BhdGg+CiAgICAgICAgICAgICAgICAgICAgPHBhdGggZD0iTTE3LDE2IEw2MywxNiBMNjMsNzMgQzUwLjQ3NDEzNjUsNzMuMDQyODIzIDQxLjczMzU0MTQsNzIuODgyOTQyMSAzNi43NzgyMTQ3LDcyLjUyMDM1NzIgQzMxLjgyMjg4ODEsNzIuMTU3NzcyMyAyNi44OTY4MTY1LDcxLjMxNzY1MzIgMjIsNzAgQzIxLjE0MjI3NDYsNjcuOTM2NTY1OCAyMC4xODk2OTk1LDYxLjI0ODc1NDQgMTkuMTQyMjc0Niw0OS45MzY1NjU4IEMxOC4wOTQ4NDk3LDM4LjYyNDM3NzIgMTcuMzgwNzU4MiwyNy4zMTIxODg2IDE3LDE2IFoiIGZpbGw9IiNBM0JFQ0MiIG9wYWNpdHk9IjAuNSI+PC9wYXRoPgogICAgICAgICAgICAgICAgICAgIDxyZWN0IGZpbGw9IiM3REExQjMiIG9wYWNpdHk9IjAuNDAwMDAwMDA2IiB4PSIyNCIgeT0iMjIiIHdpZHRoPSIzMiIgaGVpZ2h0PSIzIj48L3JlY3Q+CiAgICAgICAgICAgICAgICAgICAgPHJlY3QgaWQ9IuefqeW9ouWkh+S7vSIgZmlsbD0iIzdEQTFCMyIgb3BhY2l0eT0iMC40MDAwMDAwMDYiIHg9IjI0IiB5PSIyOSIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMiPjwvcmVjdD4KICAgICAgICAgICAgICAgICAgICA8Y2lyY2xlIGlkPSLmpK3lnIblvaIiIHN0cm9rZT0iIzdEQTFCMyIgc3Ryb2tlLXdpZHRoPSIzIiBvcGFjaXR5PSIwLjEwMDAwMDAwMSIgY3g9IjM0LjUiIGN5PSI1MC41IiByPSI4LjUiPjwvY2lyY2xlPgogICAgICAgICAgICAgICAgICAgIDxwYXRoIGQ9Ik0yNiw1MC41IEMyNiw1NS4xOTQ0MjA0IDI5LjgwNTU3OTYsNTkgMzQuNSw1OSBDMzkuMTk0NDIwNCw1OSA0Myw1NS4xOTQ0MjA0IDQzLDUwLjUgQzQzLDQ1LjgwNTU3OTYgMzkuMTk0NDIwNCw0MiAzNC41LDQyIiBpZD0i6Lev5b6EIiBzdHJva2U9IiM3REExQjMiIHN0cm9rZS13aWR0aD0iMyIgb3BhY2l0eT0iMC4zMDAwMDAwMTIiPjwvcGF0aD4KICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPSJNNDAsMSBDNDEuODYzOTI3MSwxIDQzLjQzMDA4NzEsMi4yNzQ4OTI3MiA0My44NzQwNDUyLDQuMDAwMjQzNDcgTDUwLDQgQzUxLjEwNDU2OTUsNCA1Miw0Ljg5NTQzMDUgNTIsNiBMNTIsMTAgQzUyLDExLjEwNDU2OTUgNTEuMTA0NTY5NSwxMiA1MCwxMiBMMzAsMTIgQzI4Ljg5NTQzMDUsMTIgMjgsMTEuMTA0NTY5NSAyOCwxMCBMMjgsNiBDMjgsNC44OTU0MzA1IDI4Ljg5NTQzMDUsNCAzMCw0IEwzNi4xMjU5NTQ4LDQuMDAwMjQzNDcgQzM2LjU2OTkxMjksMi4yNzQ4OTI3MiAzOC4xMzYwNzI5LDEgNDAsMSBaIiBpZD0i5b2i54q257uT5ZCIIiBmaWxsPSJ1cmwoI2xpbmVhckdyYWRpZW50LTIpIiBvcGFjaXR5PSIwLjQwMDAwMDAwNiI+PC9wYXRoPgogICAgICAgICAgICAgICAgPC9nPgogICAgICAgICAgICA8L2c+CiAgICAgICAgPC9nPgogICAgPC9nPgo8L3N2Zz4="
export const SYSTEM_ID = {electricity: "423458024058949"}
