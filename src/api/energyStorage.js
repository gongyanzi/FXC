import {SERVICE} from "./serviceHelper"

let api = {
  // 新历史数据
  // 历史图表
  historyEChart: {
    url: SERVICE.MONITOR + "history/chart",
    method: "post"
  },
  // 历史列表
  historyTableList: {
    url: SERVICE.MONITOR + "history/report",
    method: "post"  
  },
  // 历史参数左侧树
  historyParameterTree: {
    url: SERVICE.CORE + "historyParameter/list",
    method: "post"
  },
  // 原始数据-图表
  rawDataChart: {
    url: SERVICE.CORE + "historyParameter/rawData/chart",
    method: "post"
  },
  // 原始数据-列表
  rawDataList: {
    // url: SERVICE.CORE + "historyParameter/rawData/list",
    url: SERVICE.CORE + "historyParameter/rawData/list/v1",
    method: "post"
  },
  // 原始数据-报表
  rawDataReport: {
    url: SERVICE.CORE + "historyParameter/rawData/report",
    method: "post"
  },
  // 逐日极值-报表
  dailyExtremumReport: {
    url: SERVICE.CORE + "historyParameter/dailyExtremum/report",
    method: "get"
  },
  // 设备类别分类
  historyParameterGroupBreak: {
    url: SERVICE.CORE + "historyParameter/groupBreak",
    method: "get"
  },
  // 设备类别分类
  historyParameterPointList: {
    url: SERVICE.CORE + "historyParameter/pointList",
    method: "get"
  },
  // 导出原始数据报表
  reportExport: {
    url: SERVICE.CORE + "historyParameter/rawData/report/export",
    method: "post",
    export: true
  },
  // 导出原始数据最值报表
  listExport: {
    url: SERVICE.CORE + "historyParameter/rawData/list/export",
    method: "post",
    export: true
  },
  // 导出原始数据最值报表
  MaximumDemandTree: {
    url: SERVICE.CORE + "core/MaximumDemandTree",
    method: "post"
  }
}

export default api
