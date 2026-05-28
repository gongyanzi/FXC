let options = {
  trialParam: [
    {
      value: "0100",
      key: "过载保护"
    },
    {
      value: "0101",
      key: "过压保护"
    },
    {
      value: "1001",
      key: "接地"
    }
  ],
  isParam: [
    {
      value: "1",
      key: "不脱扣"
    },
    {
      value: "0",
      key: "脱扣"
    }

  ],
  isLeaf: [
    {
      value: 1,
      key: "是"
    },
    {
      value: 0,
      key: "否"
    }
  ],
  menuClass: [
    {
      value: 0,
      key: "数据展示平台"
    },
    {
      value: 1,
      key: "控制台"
    },

    {
      value: 2,
      key: "其它"
    }

  ],
  menuType: [
    {
      value: 0,
      key: "一级菜单"
    },
    {
      value: 1,
      key: "子菜单"
    },

    {
      value: 2,
      key: "按钮权限"
    }
  ],
  permsType: [
    {
      value: "1",
      key: "显示"
    },

    {
      value: "2",
      key: "禁用"
    }
  ],
  timeList: [
    {
      label: "周一",
      value: 1
    },
    {
      label: "周二",
      value: 2
    },
    {
      label: "周三",
      value: 3
    },
    {
      label: "周四",
      value: 4
    },
    {
      label: "周五",
      value: 5
    },
    {
      label: "周六",
      value: 6
    },
    {
      label: "周天",
      value: 7
    }

  ],
  criticality: [{
    label: "高",
    value: 1
  },
  {
    label: "中",
    value: 2
  },
  {
    label: "低",
    value: 3
  }
  ],
  BREAKER_LARGE: [
    {key: "SENSOR", name: "传感器", type: "07"},
    {key: "ZYDLQ", name: "中压断路器", type: "08"},
    {key: "NDM", name: "塑壳", type: "09"},
    {key: "NDB", name: "小断", type: "10"},
    {key: "NDW", name: "框架", type: "11"},
    {key: "DB", name: "仪表", type: "12"},
    {key: "NDQ", name: "双电源", type: "13"},
    {key: "ZHJDBHQ", name: "综合继电保护器", type: "14"}
  ]
}
let dictionaries = {
  deleteFlag: {
    1: "禁用",
    0: "启用"
  },

  isLeaf: {
    1: "是",
    0: "否"
  },
  menuClass: {
    0: "数据展示平台",
    1: "控制台",
    2: "其它"
  },
  menuType: {
    0: "一级菜单",
    1: "子菜单",
    2: "按钮权限"
  },
  permsType: {
    1: "显示",
    2: "禁用"
  },
  repairLevel: {
    1: "高",
    2: "中",
    3: "低"
  },
  repairState: {
    0: "待处理",
    3: "处理中",
    9: "已处理",
    6: "待审核"
  },
  criticality: {
    1: "高",
    2: "中",
    3: "低"
  },
  breakerlist: {
    "03": "BYQ",
    "05": "PDG",
    "07": "SENSOR",
    "08": "ZYDLQ",
    "09": "NDM",
    "10": "NDB",
    "11": "NDW",
    "12": "DB",
    "13": "NDQ",
    "14": "ZHJDBHQ"
  },
  timeList: {
    1: "周一",
    2: "周二",
    3: "周三",
    4: "周四",
    5: "周五",
    6: "周六",
    7: "周天"
  },
  nameOBJ: {
    "01": "今日",
    "03": "本月",
    "05": "今年"
  },
  nameOBJ2: {
    "01": "昨日",
    "03": "上月",
    "05": "去年"
  },
  nameOBJ3: {
    "01": "环比",
    "03": "环比",
    "05": "同比"
  }
}
export default {options, dictionaries}
