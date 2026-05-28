export const getRepairListFilterFormItems = (workType, treeOptions) => ([
  {
    type: "select",
    key: "workType",
    label: "类型",
    isMultiple: false,
    options: workType
  },
  {
    type: "daterange",
    key: "planTime",
    label: "计划执行时间",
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
export const getRepairListDoneFilterFormItems = (workType, treeOptions) => ([
  {
    type: "select",
    key: "workType",
    label: "类型",
    isMultiple: false,
    options: workType
  },
  {
    type: "daterange",
    key: "planTime",
    label: "计划执行时间",
    startPlaceholder: "开始日期",
    endPlaceholder: "结束日期"
  },
  {
    type: "daterange",
    key: "actualTime",
    label: "实际执行时间",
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
