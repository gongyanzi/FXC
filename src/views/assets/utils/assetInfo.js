import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "../../../utils/constants"

const ASSET_INFO_FIELDS = {
  GRDISTRIBUTION_ROOM_NAME: {
    label: "配电室名称",
    key: "nodeName"
  },
  GRID_SYSTEM: {
    label: "楼层位置",
    key: "ext1"
  },
  VOLTAGE_LEVEL: {
    label: "电压等级（kV）",
    key: "voltageLevel"
  },
  DECLARE_DEMAND: {
    label: "申报需量（kW）",
    key: "declareDemand"
  },
  TOTAL_CAPACITY: {
    label: "总容量(kVA)",
    key: "ext5"
  },
  PROJECT_TYPE: {
    label: "项目类型",
    key: "projectType"
  },
  IS_KEY_BUILDING: {
    label: "是否重点建筑",
    key: "isFocusOn"
  },
  PEOPLE_COUNT: {
    label: "项目人数",
    key: "projectMember"
  },
  PEOPLE_ADMIN: {
    label: "项目负责人",
    key: "projectCharge"
  },
  PROJECT_ADDRESS: {
    label: "项目地址",
    key: "address"
  },
  AREA: {
    label: "所属地区",
    key: "regin"
  },
  BUILD_AREA: {
    label: "建筑面积（m²）",
    key: "buildArea"
  },
  ROOM_TYPE: {
    label: "房间类型",
    key: "roomType"
  },
  FLOOR_NUM: {
    label: "楼层",
    key: "floor"
  },
  SAFE_RUNTIME: {
    label: "安全运行时长",
    key: "running"
  },
  REAL_NAME: {
    label: "设备总称",
    key: "breakerLargeTypeName"
  },
  MODEL: {
    label: "产品型号",
    key: "model"
  },
  RATED_TOTAL_CAPACITY: {
    label: "总额定容量（kVA）",
    key: "ratedTotalCapacity"
  },
  BYQ_RATED_CAPACITY: {
    label: "额定容量(kVA)",
    key: "0000"
  },
  BYQ_RATED_CURRENT: {
    label: "额定电流(A)",
    key: "0002"
  },
  JOIN_GROUPS: {
    label: "联结组别",
    key: "0004"
  },
  SHORT_CIRCUIT_IMPEDANCE: {
    label: "短路阻抗(%)",
    key: "0005"
  },
  BREAKER_LARGE_GROUP: {
    label: "设备类别",
    key: "breakerLargeGroupName"
  },
  BREAKER_LARGE_TYPE: {
    label: "设备类型",
    key: "breakerLargeTypeName"
  },
  SENSOR_TYPE: {
    label: "设备类型",
    key: "sensorType.value"
  },
  CABINET_TYPE: {
    label: "设备类型",
    key: "cabinetType"
  },
  SERIAL_NUMBER: {
    label: "产品序列号（SN）",
    key: "serialNumber"
  },
  MANUFACTURER: {
    label: "制造厂商",
    key: "manufacturer.value"
  },
  PRODUCT_DATE: {
    label: "生产日期",
    key: "productDate"
  },
  LOAD_TYPE: {
    label: "负载类型",
    key: "loadName"
  },
  LOAD_LEVEL: {
    label: "负荷类型",
    key: "loadType"
  },
  CIRCUIT_CLASS: {
    label: "断路器级数",
    key: "0005"
  },
  GROUNDING_METHOD: {
    label: "接地方式",
    key: "0006"
  },
  SEGMENT_SELECTION: {
    label: "段选择",
    key: "0007"
  },
  COMMUNICATION_MODE: {
    label: "通讯方式",
    key: "0008"
  },
  ACCOUNT_NO: {
    label: "台账编号",
    key: "breakerCode"
  },
  MECHANICAL_LIFE: {
    label: "机械寿命",
    key: "0009"
  },
  ELECTRICAL_LIFE: {
    label: "电气寿命",
    key: "000A"
  },
  RATED_VOLTAGE: {
    label: "额定电压(kV)",
    key: "0000"
  },
  RATED_FREQUENCY: {
    label: "额定频率(Hz)",
    key: "0002"
  },
  RATED_SHORT_CIRCUIT_BREAKING_CURRENT: {
    label: "额定短路开断电流(kA)",
    key: "0004"
  },
  POWER_LIMIT: {
    label: "功率限额(kV)",
    key: "0001"
  },
  PDG_CAPACITY: {
    label: "设备容量(A)",
    key: "0002"
  },
  SB_RATED_CURRENT: {
    label: "额定电流(A)",
    key: "0001"
  },
  INSTALL_COMPANY: {
    label: "安装公司",
    key: "installCompany"
  },
  INSTALL_DATE: {
    label: "安装时间",
    key: "installDate"
  }
}

const ASSET_INFO_CARDS_ATTR = {
  BASIC: {
    title: "基本参数",
    icon: "assets-info-basic-icon",
    background: "/new/assets-info-basic-bg.svg",
    dynamicListKey: "basicParamList"
  },
  PRODUCT_FUNC: {
    title: "产品功能",
    icon: "assets-info-func-icon",
    background: "/new/assets-info-func-bg.svg",
    dynamicListKey: "productFeaturesList"
  },
  OTHERS: {
    title: "其他",
    icon: "assets-info-others-icon",
    background: "/new/assets-info-others-bg.svg",
    dynamicListKey: "otherParamList"
  },
  PROJECT: {
    title: "基本信息",
    icon: "asset_info_project_icon",
    background: "/new/asset_info_project_bg.svg"
  },
  DATA: {title: "扩展信息", icon: "assets-info-others-icon", background: "/new/asset_info_data_bg.svg"},
  INSTALL: {
    title: "安装信息",
    icon: "assets-info-others-icon",
    background: "/new/asset_info_data_bg.svg",
    dynamicListKey: "otherParamList"
  }
}

// 塑壳、框架、小断基本信息栏数据
export const SKX_FIELDS = [
  {
    ...ASSET_INFO_CARDS_ATTR.BASIC,
    items: [ASSET_INFO_FIELDS.REAL_NAME, ASSET_INFO_FIELDS.MODEL, ASSET_INFO_FIELDS.BREAKER_LARGE_GROUP]
  },
  {
    ...ASSET_INFO_CARDS_ATTR.PRODUCT_FUNC,
    items: []
  },
  {
    ...ASSET_INFO_CARDS_ATTR.INSTALL,
    items: [ASSET_INFO_FIELDS.INSTALL_COMPANY, ASSET_INFO_FIELDS.INSTALL_DATE]
  }
]

export const ASSET_INFO_FIELDS_MAP = {
  // 项目
  [DOMAIN_CATEGORY.PROJECT.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.PROJECT,
      items: [ASSET_INFO_FIELDS.PROJECT_TYPE, ASSET_INFO_FIELDS.AREA, 
        ASSET_INFO_FIELDS.PEOPLE_COUNT, ASSET_INFO_FIELDS.PROJECT_ADDRESS, ASSET_INFO_FIELDS.PEOPLE_ADMIN]
    },
    {
      ...ASSET_INFO_CARDS_ATTR.DATA,
      items: [ASSET_INFO_FIELDS.SAFE_RUNTIME]
    }
  ],
  // 建筑
  [DOMAIN_CATEGORY.BUILDING.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.PROJECT,
      items: [ASSET_INFO_FIELDS.BUILD_AREA]
    }
  ],
  // 楼层
  [DOMAIN_CATEGORY.FLOOR.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.PROJECT,
      items: [ASSET_INFO_FIELDS.FLOOR_NUM]
    }
  ],
  // 房间
  [DOMAIN_CATEGORY.ROOM.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.PROJECT,
      items: [ASSET_INFO_FIELDS.ROOM_TYPE]
    }
  ],
  // 配电室
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.PROJECT,
      items: [ASSET_INFO_FIELDS.GRDISTRIBUTION_ROOM_NAME]
    },
    {
      ...ASSET_INFO_CARDS_ATTR.BASIC,
      items: [ASSET_INFO_FIELDS.VOLTAGE_LEVEL, ASSET_INFO_FIELDS.DECLARE_DEMAND]
    }
  ],
  // // 配电柜
  // [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: [
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.BASIC,
  //     items: [ASSET_INFO_FIELDS.REAL_NAME, ASSET_INFO_FIELDS.MODEL, ASSET_INFO_FIELDS.BREAKER_LARGE_GROUP, ASSET_INFO_FIELDS.CABINET_TYPE]
  //   },
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.PRODUCT_FUNC,
  //     items: []
  //   },
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.INSTALL,
  //     items: [ASSET_INFO_FIELDS.ACCOUNT_NO, ASSET_INFO_FIELDS.MANUFACTURER]
  //   }
  // ],
  // 变压器
  [EQUIPMENT_TYPE.TRANSFORMER.type]: SKX_FIELDS,
  // 回路
  [EQUIPMENT_TYPE.LOOP.type]: [
    {
      ...ASSET_INFO_CARDS_ATTR.BASIC,
      items: [ASSET_INFO_FIELDS.LOAD_TYPE, ASSET_INFO_FIELDS.LOAD_LEVEL]
    }
  ],
  // // 传感器
  // [EQUIPMENT_TYPE.SENSOR.type]: [
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.BASIC,
  //     items: [ASSET_INFO_FIELDS.REAL_NAME, ASSET_INFO_FIELDS.MODEL, ASSET_INFO_FIELDS.BREAKER_LARGE_GROUP, ASSET_INFO_FIELDS.SENSOR_TYPE]
  //   },
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.PRODUCT_FUNC,
  //     items: []
  //   },
  //   {
  //     ...ASSET_INFO_CARDS_ATTR.INSTALL,
  //     items: [ASSET_INFO_FIELDS.ACCOUNT_NO, ASSET_INFO_FIELDS.MANUFACTURER]
  //   }
  // ],
  // 中压断路器
  [EQUIPMENT_TYPE.ZYDLQ.type]: SKX_FIELDS,
  // 塑壳
  [EQUIPMENT_TYPE.NDM.type]: SKX_FIELDS,
  // 框架
  [EQUIPMENT_TYPE.NDW.type]: SKX_FIELDS,
  // 小断
  [EQUIPMENT_TYPE.NDB.type]: SKX_FIELDS,
  // 仪表
  [EQUIPMENT_TYPE.DB.type]: SKX_FIELDS,
  // 双电源
  [EQUIPMENT_TYPE.NDQ.type]: SKX_FIELDS,
  // 综保
  [EQUIPMENT_TYPE.ZHJDBHQ.type]: SKX_FIELDS,
  // 逆变器
  [EQUIPMENT_TYPE.GS.type]: SKX_FIELDS,
  [EQUIPMENT_TYPE.ZM.type]: SKX_FIELDS
}
