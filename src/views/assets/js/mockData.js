// 本月总能耗
export const mockTotalEnergy = {
  "energy": 54764.32,
  "energyVal": {
    "name": "MW·h",
    "value": 603.46
  },
  "ringRatio": -42
}

// 本月总电费
export const mockTotalPrice = {
  "totalElectricity": 46146.61,
  "monthOnMonth": -45.00,
  "totalElectricityChange": {
    "name": "万",
    "value": 42.24
  }
}

//  费用排行榜
export const mockPriceRank = {
  "xlist": [
    "良信（西安）研究院",
    "良信深圳办",
    "良信河南办",
    "良信北京办",
    "良信园区",
    "良信海盐"
  ],
  "ylist": [
    "3067.42",
    "9032.44",
    "9834.87",
    "7198.29",
    "20.45",
    "18.57"
  ]
}

// 能耗排行榜
export const mockRankEnergy = {
  "xlist": [
    "良信（西安）研究院",
    "良信深圳办",
    "良信河南办",
    "良信北京办",
    "良信园区",
    "良信海盐"
  ],
  "ylist": [
    "4382.02",
    "12900",
    "14050",
    "10280",
    "292140",
    "265280"
  ]
}

// 能耗同环比
export const mockEnergyCompare = {
  "xlist": [
    "1月",
    "2月",
    "3月",
    "4月",
    "5月",
    "6月",
    "7月",
    "8月"
  ],
  "ymap": {
    "8月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "-45",
      "yoy": "-61.83",
      "energy": 603460,
      "lastEnergy": 0.0
    },
    "7月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "-19",
      "yoy": "-61.83",
      "energy": 1089630,
      "lastEnergy": 0.0
    },
    "6月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "-6",
      "yoy": "13.47",
      "energy": 1348580,
      "lastEnergy": 0.0
    },
    "5月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "21",
      "yoy": "-46.81",
      "energy": 1435790,
      "lastEnergy": 0.0
    },
    "4月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "-15",
      "yoy": "33.80",
      "energy": 1184260,
      "lastEnergy": 0.0
    },
    "3月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "39",
      "yoy": "-9.13",
      "energy": 1389840,
      "lastEnergy": 0.0
    },
    "2月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "16",
      "yoy": "-5.96",
      "energy": 996430,
      "lastEnergy": 0.0
    },
    "1月": {
      "domainName": null,
      "stationName": null,
      "stationCode": null,
      "ringRatio": "23",
      "yoy": "13.39",
      "energy": 858720,
      "lastEnergy": 0.0
    }
  }
}

// 节能收益
export const mockBenefits = {
  "coTwo": 3464.1749999999997,
  "coTwoVal": {
    "name": "吨",
    "value": 0
  },
  "economize": 0.0,
  "economizeVal": {
    "name": "万度",
    "value": 0
  },
  "income": 0.0,
  "incomeVal": {
    "name": "元",
    "value": 0
  }
}

export const mockMapData = [
  {
    status: "fault",
    pendingRepair: 5,
    undoneWarningCount: 2,
    undoneFaultCount: 3,
    normalCount: 6,
    faultCount: 0,
    warningCount: 4,
    onlineCount: 10,
    offlineCount: 2,
    breakerTotal: 12
  },
  {
    status: "warning",
    pendingRepair: 7,
    undoneWarningCount: 2,
    undoneFaultCount: 0,
    normalCount: 24,
    faultCount: 0,
    warningCount: 9,
    onlineCount: 33,
    offlineCount: 0,
    breakerTotal: 33
  },
  {
    status: "normal",
    pendingRepair: 1,
    undoneWarningCount: 0,
    undoneFaultCount: 0,
    normalCount: 14,
    faultCount: 0,
    warningCount: 0,
    onlineCount: 14,
    offlineCount: 3,
    breakerTotal: 17
  },
  {
    status: "fault",
    pendingRepair: 5,
    undoneWarningCount: 2,
    undoneFaultCount: 3,
    normalCount: 16,
    faultCount: 1,
    warningCount: 3,
    onlineCount: 20,
    offlineCount: 1,
    breakerTotal: 21
  },
  {
    status: "warning",
    pendingRepair: 12,
    undoneWarningCount: 1,
    undoneFaultCount: 0,
    normalCount: 30,
    faultCount: 0,
    warningCount: 7,
    onlineCount: 37,
    offlineCount: 4,
    breakerTotal: 41
  },
  {
    status: "normal",
    pendingRepair: 3,
    undoneWarningCount: 0,
    undoneFaultCount: 0,
    normalCount: 52,
    faultCount: 0,
    warningCount: 0,
    onlineCount: 52,
    offlineCount: 3,
    breakerTotal: 55
  }
]


