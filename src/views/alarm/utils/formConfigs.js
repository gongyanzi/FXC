export const getOffLineFilterFormItems = (treeOptions) => ([
  {
    type: "daterange",
    key: "dateList",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "selectTree",
    key: "domainCodes",
    label: "区域",
    isMultiple: true,
    options: treeOptions
  }
])

export const getErrorWaningFilterNoTreeFormItems = (isWarning, faultCategory, eventType, faultType) => ([
  {
    type: "daterange",
    key: "dateList",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "checkboxGroup",
    key: "faultCategory",
    label: isWarning ? "告警类别" : "故障类别",
    isMultiple: false,
    options: faultCategory
  },
  {
    type: "select",
    key: "eventType",
    label: "事件类型",
    isMultiple: true,
    options: eventType
  },

  {
    type: "select",
    key: "faultType",
    label: isWarning ? "告警类型" : "故障类型",
    isMultiple: true,
    options: faultType
  }
]
)

export const getErrorWaningFilterFormItems = (isWarning, faultCategory, eventType, faultType) => ([
  {
    type: "daterange",
    key: "dateList",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "checkboxGroup",
    key: "faultCategory",
    label: isWarning ? "告警类别" : "故障类别",
    isMultiple: false,
    options: faultCategory
  },
  {
    type: "select",
    key: "eventType",
    label: "事件类型",
    isMultiple: true,
    options: eventType
  },

  {
    type: "select",
    key: "faultType",
    label: isWarning ? "告警类型" : "故障类型",
    isMultiple: true,
    options: faultType
  }
]
)

export const getTeleMoreFilterItems = (isSignal, gatewayTypes, types, treeOptions) => ([
  {
    type: "daterange",
    key: "timeRange",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "select",
    key: isSignal ? "eventTypes" : "boundTypes",
    label: "类型",
    isMultiple: true,
    options: types
  },
  // {
  //   type: 'select',
  //   key: 'bindingCodes',
  //   label: '网关类型',
  //   isMultiple: true,
  //   options: gatewayTypes
  // },
  {
    type: "selectTree",
    key: "domainCodes",
    label: "区域",
    isMultiple: true,
    options: treeOptions
  },
  // {
  //   type: 'input',
  //   key: 'gatewayAddress',
  //   label: '网关地址',
  // },
  {
    type: "input",
    key: "paramName",
    label: "参数名称"
  }
])

export const getOperationRecordsMoreFilterFormItems = (typeOptions, gatewayTypeOptions, operatorOptions) => ([
  {
    type: "daterange",
    key: "timeRange",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "checkboxGroup",
    key: "eventTypes",
    label: "类型",
    isMultiple: true,
    options: typeOptions
  },
  {
    type: "select",
    key: "bindingCodes",
    label: "网关类型",
    isMultiple: true,
    options: gatewayTypeOptions
  },
  {
    type: "input",
    key: "gatewayAddress",
    label: "网关地址"
  },
  {
    type: "select",
    key: "operators",
    label: "操作人",
    isMultiple: true,
    options: operatorOptions
  }
])

export const getEventMoreFilterItems = (triggerModes) => ([
  {
    type: "daterange",
    key: "timeRange",
    label: "发生时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "select",
    key: "triggerModes",
    label: "触发机制",
    isMultiple: true,
    options: triggerModes
  }
])
