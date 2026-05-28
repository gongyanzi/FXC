import {SERVICE} from "./serviceHelper"

let api = {
  //  电能趋势-日月年
  queryEnergyTrend: {
    url: SERVICE.MONITOR + "energy/energyTrend",
    method: "post"
  },
  //  用电列表-汇总
  queryListTotal: {
    url: SERVICE.MONITOR + "energy/pageListTotal",
    method: "post"
  },
  //  用电列表
  queryPageList: {
    url: SERVICE.MONITOR + "energy/pageList",
    method: "post"
  },
  //  时间列表
  queryTimeList: {
    url: SERVICE.MONITOR + "energy/timeList",
    method: "post"
  },
  //  用电列表-导出
  queryTrendExport: {
    url: SERVICE.MONITOR + "energy/energyTrendExport",
    method: "post",
    export: true
  }

}

export default api
