import {SERVICE} from "./serviceHelper"
let api = {
  // 建筑-用电占比
  unitElectricityConsumptionRatio: {
    url: SERVICE.MICRGRID + "schoolCard/unitElectricityConsumptionRatio",
    method: "post"
  },
  //建筑-负荷监测
  unitLoadMonitoring: {
    url: SERVICE.MICRGRID + "schoolCard/unitLoadMonitoring",
    method: "post"
  },
  //建筑-故障告警
  unitFaultAlarm: {
    url: SERVICE.MICRGRID + "schoolCard/unitFaultAlarm",
    method: "post"
  },
  //建筑-综合数据
  unitComprehensiveData: {
    url: SERVICE.MICRGRID + "schoolCard/unitComprehensiveData",
    method: "post"
  },
  //建筑-用能排行及建筑用能分析
  unitRankingAnalysis: {
    url: SERVICE.MICRGRID + "schoolCard/unitRankingAnalysis",
    method: "post"
  },
  //建筑-负荷率
  unitLoadRate: {
    url: SERVICE.MICRGRID + "schoolCard/unitLoadRate",
    method: "post"
  },
  //配电房-负荷率
  roomLoadRate: {
    url: SERVICE.MICRGRID + "schoolCard/roomLoadRate",
    method: "post"
  },
  //配电房-网·配电
  roomDistribution: {
    url: SERVICE.MICRGRID + "schoolCard/roomDistribution",
    method: "post"
  },
  //配电房-容量分布
  roomCapacity: {
    url: SERVICE.MICRGRID + "schoolCard/roomCapacity",
    method: "post"
  },
  schoolCardUnitFloor: {
    url: SERVICE.MICRGRID + "schoolCard/unitFloor",
    method: "post",
    mute: true
  },
  schoolCardRoomSwitch: {
    url: SERVICE.MICRGRID + "/schoolCard/roomSwitch",
    method: "post",
    mute: true
  },
  schoolCardBreakerParamList: {
    url: SERVICE.MICRGRID + "/schoolCard/breakerParamList",
    method: "post",
    mute: true
  }

}
export default api
