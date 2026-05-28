import {SERVICE} from "./serviceHelper"

let api = {
  // 导出用电环比列表
  ExportElectricCircle: {
    url: SERVICE.ENERGY + "analyse/export/electric/circle/list",
    method: "post",
    export: true
  },
  // 导出用电同比列表
  ExportElectricSame: {
    url: SERVICE.ENERGY + "analyse/export/electric/same/list",
    method: "post",
    export: true
  },
  // 导出用电分时列表
  ExportElectricTime: {
    url: SERVICE.ENERGY + "analyse/export/electric/time/list",
    method: "post",
    export: true
  },
  // 分项用能导出
  EnergySubUseReportExport: {
    url: SERVICE.ENERGY + "EnergySubUse/report/export",
    method: "post",
    export: true
  },
  // 查询能源分项树
  queryUseEnergySubBreaker: {
    url: SERVICE.ENERGY + "EnergySubUse/queryUseEnergySubBreaker",
    method: "post"
  },
  //查询分项用能排名
  querySubEnergyRank: {
    url: SERVICE.ENERGY + "EnergySubUse/querySubEnergyRank",
    method: "post"
  },
  //分项用能趋势
  querySubTrend: {
    url: SERVICE.ENERGY + "EnergySubUse/querySubTrend",
    method: "post"
  },
  //分项用能数据报表
  queryReport: {
    url: SERVICE.ENERGY + "EnergySubUse/queryReport",
    method: "post"
  },
  //获取趋势分析中数据标签
  getAnalyseDataLabels: {
    url: SERVICE.ENERGY + "analyse/get/analyse/data/labels",
    method: "get"
  },
  //获取趋势分析树
  getAnalyseTree: {
    url: SERVICE.ENERGY + "analyse/get/analyse/tree",
    method: "post"
  },
  //获取趋势分时列表
  getAnalyseTimeList: {
    url: SERVICE.ENERGY + "analyse/get/electric/time/list/v1",
    method: "post"
  },
  //获取趋势环比列表
  getAnalyseCircleList: {
    url: SERVICE.ENERGY + "analyse/get/electric/circle/list/v1",
    method: "post"
  },
  //获取趋势同比列表
  getAnalyseSameList: {
    url: SERVICE.ENERGY + "analyse/get/electric/same/list/v1",
    method: "post"
  },
  // 能源流向图
  direct: {
    url: SERVICE.ENERGY + "energy/flow/direct",
    method: "post"
  },
  stage: {
    url: SERVICE.ENERGY + "energy/flow/stage",
    method: "post"
  },
  // 综合用能 综合能耗
  queryComprehensiveEnergyUsage: {
    url: SERVICE.ENERGY + "energyBasicInfo/queryComprehensiveEnergyUsage",
    method: "post"
  },
  // 综合用能 数据报表
  queryComprehensiveEnergyReport: {
    url: SERVICE.ENERGY + "energyBasicInfo/queryComprehensiveEnergyReport",
    method: "post"
  },
  // 导出综合能耗报表
  exportComprehensiveEnergyReport: {
    url: SERVICE.ENERGY + "energyBasicInfo/exportComprehensiveEnergyReport",
    method: "post",
    export: true
  },
  //能耗排行榜
  queryUseEnergySubBreakerCenter: {
    url: SERVICE.ENERGY + "groupHomePage/queryUseEnergyRanking",
    method: "post"
  },
  //集团能耗同环比柱状图
  groupHomCompare: {
    url: SERVICE.ENERGY + "groupHomePage/get/compare/list",
    method: "post"
  },
  //集团能耗同环比柱状图new
  groupHomCompareNew: {
    url: SERVICE.ENERGY + "groupHomePage/get/compare/listNew",
    method: "post"
  },
  //集团能耗同环比柱状图弹窗
  groupHomCompareModal: {
    url: SERVICE.ENERGY + "groupHomePage/get/project/compare/list",
    method: "post"
  },
  //项目能耗同环比柱状图
  projectHomePageCompareModal: {
    url: SERVICE.ENERGY + "projectHomePage/get/compare/list",
    method: "post"
  },
  //项目能耗同环比柱状图New
  projectHomePageGetYoyAndQoq: {
    url: SERVICE.ENERGY + "projectHomePage/getYoyAndQoq",
    method: "post"
  },
  // 集团首页  光伏减排总量New
  getPhotovoltaicErTotalNew: {
    url: SERVICE.ENERGY + "projectHomePage/totalEmissionReduction",
    method: "post",
    mute: true
  },
  // 项目首页-能耗预测
  getHomeCenterEnergyForecast: {
    url: SERVICE.ENERGY + "projectHomePage/energyPrediction",
    method: "post",
    mute: true
  },
  //集团-能耗曲线
  groupHomeEnergyTrend: {
    url: SERVICE.ENERGY + "groupHomePage/getEnergyTrend",
    method: "post"
  },
  //项目首页--能耗曲线
  projectHomEnergyTrend: {
    url: SERVICE.ENERGY + "projectHomePage/getPEnergyTrend",
    method: "post"
  },
  //项目首页--分项用能排名
  projectHomeSubEnergyRank: {
    url: SERVICE.ENERGY + "projectHomePage/projectSubEnergyRank",
    method: "post"
  },
  //集团-本月能耗
  groupHomeMoonEnergy: {
    url: SERVICE.ENERGY + "groupHomePage/moonEnergy",
    method: "post",
    mute: true
  },
  //项目首页-获取用能top10
  projectEnergyTop10: {
    url: SERVICE.ENERGY + "projectHomePage/energy/top10",
    method: "post",
    mute: true
  },
  //项目首页-用能TOP5 新
  projectEnergyTop5: {
    url: SERVICE.ENERGY + "projectHomePage/energy/top5",
    method: "post",
    mute: true
  },
  //获取区域能源list
  pricePageBy: {
    url: SERVICE.ENERGY + "energy/price/pageBy",
    method: "get"
  },
  //保存能源价格信息
  energyPriceSave: {
    url: SERVICE.ENERGY + "energy/price/save",
    method: "post"
  },
  //更新能源价格
  energyPriceUpdate: {
    url: SERVICE.ENERGY + "energy/price/update",
    method: "post"
  },
  //删除能源价格
  energyPriceDelete: {
    url: SERVICE.ENERGY + "energy/price/delete",
    method: "get"
  },
  //根据项目ID查询电价列表上网电价
  priceFeedProjectIdPage: {
    url: SERVICE.ENERGY + "coreEnergyPhtPrice/queryByProjectIdPage",
    method: "get"
  },
  //根据项目ID查询基本电费信息
  queryBasicCharge: {
    url: SERVICE.ENERGY + "electricCharge/base/queryBasicCharge",
    method: "post"
  },
  //新增电价
  priceFeedAddPhtPic: {
    url: SERVICE.ENERGY + "coreEnergyPhtPrice/addPhtPic",
    method: "post"
  },
  //根据ID删除
  priceFeedDeleteById: {
    url: SERVICE.ENERGY + "coreEnergyPhtPrice/deleteById",
    method: "get"
  },
  //编辑电价
  priceFeedByIdEdit: {
    url: SERVICE.ENERGY + "coreEnergyPhtPrice/edit",
    method: "post"
  },
  //光伏减排排行发电量排行
  getEmissionReductionRanking: {
    url: SERVICE.ENERGY + "groupHomePage/emissionReductionRanking",
    method: "post"
  },
  //项目配电室列表
  getProjectHomePagePdgDot: {
    url: SERVICE.ENERGY + "projectHomePage/pdgDot",
    method: "post",
    mute: true
  },
  //分时段用电顶部总计
  queryDaypartDataSummary: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/queryDataSummary",
    method: "post"
  },
  //查询分时段用电柱状图表
  queryDaypartBarChart: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/queryBarChart",
    method: "post"
  },
  //查询分时段用电数据图表
  queryDaypartDataChart: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/queryDataChat",
    method: "post"
  },
  //查询分时段用电数据图表明细
  queryDaypartDataChartDetail: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/queryDataChatDetail",
    method: "post"
  },
  //分时段用电数据图表导出
  dataReportExport: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/dataReport/export",
    method: "post",
    export: true
  },
  //分时段用电数据图表明细导出
  detailDataReportExport: {
    url: SERVICE.ENERGY + "EnergyDayPartSubUse/detailDataReport/export",
    method: "post",
    export: true
  },
  //最大需量图表
  maximumDemandSummary: {
    url: SERVICE.ENERGY + "maximumDemand/maximumDemandSummary",
    method: "post"
  },
  //最大需量表格
  maximumStatistics: {
    url: SERVICE.ENERGY + "maximumDemand/statistics",
    method: "post"
  },
  //最大需量表格
  maximumDemand: {
    url: SERVICE.ENERGY + "/maximumDemand/maxMinDemand",
    method: "post"
  },
  //最大需量导出
  maximumDemandExport: {
    url: SERVICE.ENERGY + "maximumDemand/report/export",
    method: "post",
    export: true
  },
  // 电价设置-电压等级
  getParamByProjectId: {
    url: SERVICE.ENERGY + "elPriceSetting/getParamByProjectId",
    method: "get"
  },
  // 电价设置-修改电压等级
  updateProjectParam: {
    url: SERVICE.ENERGY + "elPriceSetting/updateProjectParam",
    method: "post"
  },
  // 电价设置-电费类型
  getElectricType: {
    url: SERVICE.ENERGY + "elPriceSetting/typeList",
    method: "get"
  },
  // 电价设置-修改电费类型
  updateElectricType: {
    url: SERVICE.ENERGY + "elPriceSetting/insertOrUpdateType",
    method: "post"
  },
  // 电价设置-用户类型
  getUserType: {
    url: SERVICE.ENERGY + "elPriceSetting/getSysDic",
    method: "get"
  },
  // 电价设置-电价列表
  getElectricList: {
    url: SERVICE.ENERGY + "elPriceSetting/pageList",
    method: "post"
  },
  // 电价设置-电价新增
  addElectricList: {
    url: SERVICE.ENERGY + "elPriceSetting/insert",
    method: "post"
  },
  // 电价设置-电价编辑
  updateElectricList: {
    url: SERVICE.ENERGY + "elPriceSetting/update",
    method: "post"
  },
  // 电价设置-电价删除
  deleteElectricList: {
    url: SERVICE.ENERGY + "elPriceSetting/delete",
    method: "get"
  },
  // 电价设置-获取配电房
  getDistributionRoom: {
    url: SERVICE.ENERGY + "elPriceSetting/pdgList",
    method: "post"
  },
  // 电价设置-获取变压器
  getTransformer: {
    url: SERVICE.ENERGY + "elPriceSetting/byqList",
    method: "post"
  },
  // 电价设置-绑定变压器
  bindOrUnBindByq: {
    url: SERVICE.ENERGY + "elPriceSetting/bindOrUnBindByq",
    method: "post"
  },
  // 能源费用-电度电费左侧树
  getWhTree: {
    url: SERVICE.ENERGY + "electricCharge/wh/projectTree",
    method: "post"
  },
  // 能源费用- 基本/力调电费左侧树
  getBaseTree: {
    url: SERVICE.ENERGY + "electricCharge/base/projectTree",
    method: "post"
  },
  // 能源费用- 力调电费所有数据
  getFactorAllData: {
    url: SERVICE.ENERGY + "electricCharge/power/data/all",
    method: "post"
  },
  // 能源费用- 力调电费功率因数调整电费表
  getFactorAdjustTable: {
    url: SERVICE.ENERGY + "electricCharge/power/factorAdjustTable",
    method: "get"
  },
  // 能源费用- 电度电费占比
  getDegreeRatio: {
    url: SERVICE.ENERGY + "electricCharge/wh/degreeRatio",
    method: "post"
  },
  // 能源费用- 电度电费图表
  getDegreeBarChart: {
    url: SERVICE.ENERGY + "electricCharge/wh/degreeBarChart",
    method: "post"
  },
  // 能源费用- 电度电费图表
  getDegreeDataChart: {
    url: SERVICE.ENERGY + "electricCharge/wh/degreeDataChart",
    method: "post"
  },
  // 能源费用- 电度电费图表详情
  getDegreeDataChartDetail: {
    url: SERVICE.ENERGY + "electricCharge/wh/degreeDataChartDetail",
    method: "post"
  },
  // 能源费用- 基本电费table
  getBaseTable: {
    url: SERVICE.ENERGY + "electricCharge/base/queryBillingDetails",
    method: "post"
  },
  // 能源费用- 基本电费导出
  exportQueryBillingDetails: {
    url: SERVICE.ENERGY + "electricCharge/base/exportQueryBillingDetails",
    method: "post",
    export: true
  },
  // 能源费用- 力调电费导出
  exportForceElectric: {
    url: SERVICE.ENERGY + "electricCharge/power/export",
    method: "post",
    export: true
  },
  // 能源费用- 总费用
  getOverViewTotalCharge: {
    url: SERVICE.ENERGY + "electricCharge/overView/totalCharge",
    method: "post"
  },
  // 能源费用- 总费用趋势
  getOverViewTotalChargeTrend: {
    url: SERVICE.ENERGY + "electricCharge/overView/totalChargeTrend",
    method: "post"
  },
  // 能源费用- 总费用图表
  getOverViewTotalChargeDataChart: {
    url: SERVICE.ENERGY + "electricCharge/overView/totalChargeDataChart",
    method: "post"
  },
  // 能源费用- 力调电费导出
  exportOverViewElectric: {
    url: SERVICE.ENERGY + "electricCharge/overView/exportTotalChargeDataChart",
    method: "post",
    export: true
  },
  // 能源费用- 电度导出
  exportWhDataChart: {
    url: SERVICE.ENERGY + "electricCharge/wh/exportDegreeDataChart",
    method: "post",
    export: true
  },
  // 能源费用- 电度详情导出
  exportWhDataChartDetail: {
    url: SERVICE.ENERGY + "electricCharge/wh/exportDegreeDataChartDetail",
    method: "post",
    export: true
  }
}
export default api
