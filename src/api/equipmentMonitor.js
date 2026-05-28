import {SERVICE} from "http/serviceHelper"

let api = {
  // 设备基础详情
  equipmentBasicDetail: {
    url: SERVICE.MONITOR + "monitorDevice/breakerDetail",
    method: "get"
  },
  // 设备实时数据
  equipmentRealTimeData: {
    url: SERVICE.MONITOR + "monitorDevice/realTimeData",
    method: "get"
  },
  // 设备电气参数tab
  equipmentElectricityParameterTab: {
    url: SERVICE.MONITOR + "monitorDevice/table",
    method: "get"
  },
  // 设备电气参数line
  equipmentElectricityParameterLine: {
    url: SERVICE.MONITOR + "monitorDevice/history",
    method: "post"
  },
  // 设备用能信息bar
  equipmentEnergyInformationBar: {
    url: SERVICE.MONITOR + "monitorDevice/energyHistory",
    method: "post"
  }
}

export default api
