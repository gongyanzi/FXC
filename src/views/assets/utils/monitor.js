import {round} from "lodash"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE, VOLTAGE_TYPES} from "../../../utils/constants"

const VOLTAGE_TYPE = {
  icon: "realtime-voltage-level",
  label: "电压等级",
  valuePath: "byqBasicInfo.voltageLevel",
  unit: "kV",
  static: true
}
const TOTAL_CAPACITY = {
  icon: "realtime-total-capacity",
  label: "总容量",
  valuePath: "byqBasicInfo.totalCapacity",
  valueFormatter: function (value) {
    return value >= 1000 ? round(value / 1000, 3) : value
  },
  unitFormatter: function (value) {
    return value >= 1000 ? "MVA" : "kVA"
  },
  static: true
}
const DECLARED_DEMAND = {
  icon: "realtime-declared-demand",
  label: "申报需量",
  valuePath: "jcdBasicInfo.declareDemand",
  unit: "kVA",
  static: true
}
const TRANSFORMER_NUMBER = {
  icon: "realtime-transformer-count",
  label: "变压器数量",
  valuePath: "byqBasicInfo.byqQuantity",
  unit: "台",
  static: true,
  warnPath: "byqBasicInfo.warningQuantity",
  faultPath: "byqBasicInfo.faultQuantity"
}
const MONITOR_NUMBER = {
  icon: "realtime-monitor-station-count",
  label: "监测点数量",
  valuePath: "jcdBasicInfo.jcdQuantity",
  subValuePath: "abnormalMonitoringPoint",
  unit: "个",
  static: true,
  warnPath: "jcdBasicInfo.warningQuantity",
  faultPath: "jcdBasicInfo.faultQuantity",
  offlinePath: "jcdBasicInfo.offLineQuantity"
}
const GATEWAY_NUMBER = {
  icon: "realtime-gateway-count",
  label: "网关数量",
  valuePath: "jcdBasicInfo.gatewayQuantity",
  unit: "个",
  static: true
}
const TEMPERATURE = {
  icon: "/monitor/temperature.png",
  label: "温度",
  valuePath: "temperature",
  unit: "℃",
  color: "rgba(0, 216, 195, .1)",
  show: "temperatureShow",
  unitPath: "temperatureUnit"
}
const TEMPERATURE_A = {
  icon: "/monitor/temperatureA.png",
  label: "A相温度",
  valuePath: "temperatureA",
  unit: "℃",
  color: "rgba(0, 216, 195, .1)",
  show: "temperatureAShow",
  unitPath: "temperatureAUnit"
}
const TEMPERATURE_B = {
  icon: "/monitor/temperatureB.png",
  label: "B相温度",
  valuePath: "temperatureB",
  unit: "℃",
  color: "rgba(0, 216, 195, .1)",
  show: "temperatureBShow",
  unitPath: "temperatureBUnit"
}
const TEMPERATURE_C = {
  icon: "/monitor/temperatureC.png",
  label: "C相温度",
  valuePath: "temperatureC",
  unit: "℃",
  color: "rgba(0, 216, 195, .1)",
  show: "temperatureCShow",
  unitPath: "temperatureCUnit"
}
const TEMPERATURE_D = {
  icon: "/monitor/temperatureD.png",
  label: "D相温度",
  valuePath: "temperatureD",
  unit: "℃",
  color: "rgba(0, 216, 195, .1)",
  show: "temperatureDShow",
  unitPath: "temperatureDUnit"
}
const AFTER_CURRENT = {
  icon: "/monitor/residualCurrent.png",
  label: "剩余电流",
  valuePath: "residualCurrent",
  unit: "mA",
  color: "rgba(0, 216, 195, .1)",
  show: "residualCurrentShow",
  unitPath: "residualCurrentUnit"
}

const HUMIDITY = {
  icon: "/monitor/humidity.png",
  label: "湿度",
  valuePath: "humidity",
  unit: "%",
  color: "rgba(0, 216, 195, .1)",
  show: "humidityShow",
  unitPath: "humidityUnit"
}

export const TOP_PANEL_TAB_PANEL_MAP = {
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]:
        [VOLTAGE_TYPE, TOTAL_CAPACITY, TRANSFORMER_NUMBER, DECLARED_DEMAND, GATEWAY_NUMBER, MONITOR_NUMBER],
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: [MONITOR_NUMBER, GATEWAY_NUMBER]
}

export const BREAKER_TOP_ROW_ITEMS_MAP = {
  [EQUIPMENT_TYPE.TRANSFORMER.type]: [],
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: [],
  [EQUIPMENT_TYPE.DJ.type]: [],
  [EQUIPMENT_TYPE.BPQ.type]: [],
  [EQUIPMENT_TYPE.NDW.type]: [HUMIDITY],
  [EQUIPMENT_TYPE.DB.type]: [HUMIDITY, TEMPERATURE, TEMPERATURE_A, TEMPERATURE_B, TEMPERATURE_C, TEMPERATURE_D, AFTER_CURRENT],
  "default": [HUMIDITY, TEMPERATURE, TEMPERATURE_A, TEMPERATURE_B, TEMPERATURE_C, TEMPERATURE_D, AFTER_CURRENT]
}

export const BREAKER_BOARD_TABS = {
  dataMonitor: {label: "运行统计", name: "dataMonitor"},
  electrical: {label: "电气参数", name: "electrical"},
  temperature: {label: "温度曲线", name: "temperature"},
  contactTemperatureMeasurement: {label: "触头测温", name: "contactTemperatureMeasurement"},
  power: {label: "用能信息", name: "power"},
  runningInfo: {label: "运行信息", name: "statusInfo"},
  diagnosisInfo: {label: "诊断信息", name: "diagnosisInfo"},
  protectionParameters: {label: "保护参数", name: "protectionParameters"},
  basic: {label: "基本概况", name: "basic"},
  realTime: {label: "实时数据", name: "realTime"}
}

export const CARD = {
  POWER: {i: "power", title: "功率"},
  CURRENT_VOLTAGE: {i: "currentVoltage", title: "电流电压"},
  THD: {i: "thd", title: "谐波畸变率"},
  ELECTRIC_ENERGY: {i: "electricEnergy", title: "电能"},
  ELECTRICITY: {i: "electricity", title: "有功电量"},
  WATT_HOUR: {i: "wattHour", title: "电度"},
  NDQ_VOLTAGE: {i: "ndqVoltage", title: "相电压"},
  NDQ_LINE_VOLTAGE: {i: "ndqLineVoltage", title: "线电压"},
  CABINET_BREAKER_STATUS: {i: "cabinetStatus", title: "设备状态"},
  PROTECTION_PARAMETERS: {i: "protectionParameters", title: "保护参数"},
  DIAGNOSIS_INFO: {i: "diagnosisInfo", title: "诊断信息"},
  RUNNING_INFO: {i: "runningInfo", title: "运行信息"},
  REALTIME_DATA: {i: "interverRealTime", title: "实时数据"},
  DAILY_EVENT: {
    i: "dailyEvent",
    title: "当日事件",
    type: "common",
    desc: "遥测越界事件、遥信变位事件",
    thumbnail: "/new/card-thumbnail-1.png"
  },
  ROOM_BREAKER_STATUS: {
    i: "roomBreakerStatus",
    title: "设备状态",
    type: VOLTAGE_TYPES.ZY.key,
    desc: "断路器、网关、综保状态",
    thumbnail: "/new/card-thumbnail-3.png"
  }
}
// 中压断路器
const BREAKER_LAYOUTS = {
  [BREAKER_BOARD_TABS.electrical.name]: [
    [
      {...CARD.CURRENT_VOLTAGE, x: 0, y: 0, w: 4, h: 1},
      {...CARD.POWER, x: 4, y: 0, w: 4, h: 1},
      {...CARD.THD, x: 8, y: 0, w: 4, h: 1}
    ],
    [
      {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
    ]
  ],
  [BREAKER_BOARD_TABS.power.name]: [[
    {...CARD.ELECTRIC_ENERGY, x: 0, y: 0, w: 4, h: 1},
    {i: "electricityConsumptionAnalysis", x: 4, y: 0, w: 8, h: 1, title: "用能统计分析"}

  ], [
    {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
  ]]
}
// 双电源卡片布局
const COMMON_NDQ_LAYOUT = {
  [BREAKER_BOARD_TABS.electrical.name]: [
    [
      {...CARD.CURRENT_VOLTAGE, x: 0, y: 0, w: 4, h: 1},
      {...CARD.POWER, x: 4, y: 0, w: 4, h: 1},
      {...CARD.THD, x: 8, y: 0, w: 4, h: 1}
    ],
    [
      {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "", rightType: 1}
    ]
  ],
  [BREAKER_BOARD_TABS.power.name]: [[
    {...CARD.ELECTRIC_ENERGY, x: 0, y: 0, w: 4, h: 1},
    {i: "electricityConsumptionAnalysis", x: 4, y: 0, w: 8, h: 1, title: "用电统计分析"}

  ], [
    {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
  ]]
}

const NDQ_LAYOUTS = {
  [EQUIPMENT_TYPE.NDQ.type]: COMMON_NDQ_LAYOUT,
  "NDQ3": COMMON_NDQ_LAYOUT,
  "NDQ5": {
    [BREAKER_BOARD_TABS.electrical.name]:
            [
              [
                {...CARD.THD, x: 0, y: 0, w: 12, h: 1}
              ],
              [
                {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势"}

              ]
            ],
    [BREAKER_BOARD_TABS.power.name]: [
      [
        {i: "electricityConsumptionAnalysis", x: 0, y: 0, w: 12, h: 1, static: true, title: "用电统计分析"}
      ],
      []
    ]
  }
}

const BPQ_LAYOUTS = {
  [BREAKER_BOARD_TABS.realTime.name]: [
    [
      {...CARD.REALTIME_DATA, x: 0, y: 0, w: 12, h: 1, rightType: 1}
    ],
    [
     
    ]
  ]
}
const ROOM_LAYOUTS = {
  [BREAKER_BOARD_TABS.dataMonitor.name]: [
    [
      {...CARD.ROOM_BREAKER_STATUS, x: 0, y: 0, w: 4, h: 1},
      {
        i: "electricityConsumptionAnalysis",
        x: 4,
        y: 0,
        w: 7.85,
        h: 1,
        static: true,
        title: "用电统计分析",
        rightType: 1
      }

    ],
    []
  ]
}
const TRANSFORMER_LAYOUTS = {
  [BREAKER_BOARD_TABS.electrical.name]: [
    [
    ],
    [
      {i: "historicalTransformerTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
    ]
  ],
  [BREAKER_BOARD_TABS.temperature.name]: [
    [
      {i: "transformerTempCurve", x: 0, y: 0, w: 12, h: 1, static: true, title: "温度曲线", rightType: 1}
    ],
    []
  ]
}
const CABINET_LAYOUTS = {
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type + VOLTAGE_TYPES.ZY.key]: {
    [BREAKER_BOARD_TABS.dataMonitor.name]: [
      [{...CARD.CABINET_BREAKER_STATUS, x: 0, y: 0, w: 3, h: 1},
        {...CARD.LOAD_RATE, x: 3, y: 0, w: 3, h: 1}]
    ],
    [BREAKER_BOARD_TABS.power.name]: [[
      {...CARD.ELECTRIC_ENERGY, x: 0, y: 0, w: 4, h: 1},
      {i: "electricityConsumptionAnalysis", x: 4, y: 0, w: 8, h: 1, title: "用电统计分析"}

    ], [
      {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
    ]],
    [BREAKER_BOARD_TABS.protectionParameters.name]: [
      [{i: "protectionParameters", x: 0, y: 0, w: 12, h: 1, static: true, title: "保护参数"}]
    ],
    [BREAKER_BOARD_TABS.runningInfo.name]: [
      [{i: "runningInfo", x: 0, y: 0, w: 12, h: 1, static: true, title: "运行信息"}]
    ],

    [BREAKER_BOARD_TABS.diagnosisInfo.name]: [
      [{i: "diagnosisInfo", x: 0, y: 0, w: 12, h: 1, static: true, title: "诊断信息"}]
    ],
    [BREAKER_BOARD_TABS.electrical.name]: [
      [
        {...CARD.CURRENT_VOLTAGE, x: 0, y: 0, w: 4, h: 1},
        {...CARD.POWER, x: 4, y: 0, w: 4, h: 1},
        {...CARD.THD, x: 8, y: 0, w: 4, h: 1}
      ],
      [
        {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "", rightType: 1}
      ]
    ]
  },
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type + VOLTAGE_TYPES.DY.key]: {
    [BREAKER_BOARD_TABS.dataMonitor.name]: [
      [{...CARD.LOAD_RATE, x: 0, y: 0, w: 3, h: 1}]
    ],
    [BREAKER_BOARD_TABS.power.name]: [[
      {...CARD.ELECTRIC_ENERGY, x: 0, y: 0, w: 4, h: 1},
      {i: "electricityConsumptionAnalysis", x: 4, y: 0, w: 8, h: 1, title: "用电统计分析"}

    ], [
      {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "历史趋势", rightType: 1}
    ]],
    [BREAKER_BOARD_TABS.protectionParameters.name]: [
      [{i: "protectionParameters", x: 0, y: 0, w: 12, h: 1, static: true, title: "保护参数"}]
    ],
    [BREAKER_BOARD_TABS.runningInfo.name]: [
      [{i: "runningInfo", x: 0, y: 0, w: 12, h: 1, static: true, title: "运行信息"}]
    ],
    [BREAKER_BOARD_TABS.diagnosisInfo.name]: [
      [{i: "diagnosisInfo", x: 0, y: 0, w: 12, h: 1, static: true, title: "诊断信息"}]
    ],
    [BREAKER_BOARD_TABS.electrical.name]: [
      [
        {...CARD.CURRENT_VOLTAGE, x: 0, y: 0, w: 4, h: 1},
        {...CARD.POWER, x: 4, y: 0, w: 4, h: 1},
        {...CARD.THD, x: 8, y: 0, w: 4, h: 1}
      ],
      [
        {i: "historicalTrends", x: 0, y: 0, w: 12, h: 1, static: true, title: "", rightType: 1}
      ]
    ]
  },
  //直流屏卡片
  [EQUIPMENT_TYPE.GZDW.key]: {
    [BREAKER_BOARD_TABS.electrical.name]: [
      [
        {i: "zlpgElectricalLeft", x: 0, y: 0, w: 12, h: 1, static: true}
      ]
    ]
  }
}

export const BREAKER_LAYOUTS_MAP = {
  [EQUIPMENT_TYPE.ZYDLQ.type]: BREAKER_LAYOUTS,
  ...NDQ_LAYOUTS,
  [EQUIPMENT_TYPE.TRANSFORMER.type]: TRANSFORMER_LAYOUTS,
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: ROOM_LAYOUTS,
  ...CABINET_LAYOUTS,
  [EQUIPMENT_TYPE.DB.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.NDW.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.NDB.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.NDM.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.DYDLQ.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.ZHJDBHQ.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.KBRSVG.type]: BREAKER_LAYOUTS,
  [EQUIPMENT_TYPE.DJ.type]: BPQ_LAYOUTS,
  [EQUIPMENT_TYPE.BPQ.type]: BPQ_LAYOUTS
}

export const MONITOR_CARD_COMPONENT_MAP = {
  basic: "BasicCard",
  [CARD.ROOM_BREAKER_STATUS.i]: "BreakerStatus",
  temperature: "Temperature",
  transformerTempCurve: "transformerTempCurve",
  partialDischarge: "PartialDischarge",
  lifeCycle: "LifecycleCard",
  [CARD.CURRENT_VOLTAGE.i]: "BreakerElectricalMidCard",
  [CARD.ELECTRICITY.i]: "BreakerElectricalMidCard",
  [CARD.ELECTRIC_ENERGY.i]: "BreakerElectricalMidCard",
  [CARD.POWER.i]: "BreakerElectricalMidCard",
  [CARD.THD.i]: "BreakerElectricalMidCard",
  [CARD.WATT_HOUR.i]: "BreakerElectricalMidCard",
  historicalTrends: "HistoryTrends",
  historicalTransformerTrends: "HistoryTransformerTrends",
  historicalEnergyTrends: "HistoricalEnergyTrends",
  electricityConsumptionAnalysis: "ElectricityConsumptionAnalysis",
  transformerEleParams: "BreakerElectricalMidCard",
  [CARD.NDQ_VOLTAGE.i]: "BreakerElectricalMidCard",
  [CARD.NDQ_LINE_VOLTAGE.i]: "BreakerElectricalMidCard",
  [CARD.PROTECTION_PARAMETERS.i]: "ProtectionParameters",
  [CARD.RUNNING_INFO.i]: "runningInfo",
  [CARD.DIAGNOSIS_INFO.i]: "diagnosisInfo",
  zlpgElectricalLeft: "zlpgElectricalLeft",
  ctcwElectricalRight: "ctcwElectricalRight",
  zlpgElectricalRight: "zlpgElectricalRight",
  [CARD.REALTIME_DATA.i]: "InverterRealTime"
}

export const BREAKER_TOP_COMPONENT_MAP = {
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: "roomTopPanel",
  [EQUIPMENT_TYPE.TRANSFORMER.type]: "transformerTopPanel",
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: "cabinetTopPanel",
  [EQUIPMENT_TYPE.DJ.type]: "bpqTopPanel",
  [EQUIPMENT_TYPE.BPQ.type]: "bpqTopPanel",
  [EQUIPMENT_TYPE.ZHJDBHQ.type]: "zhjdbhqTopPanel",
  "default": "breakerTopPanel"
}
