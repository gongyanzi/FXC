import {SERVICE} from "./serviceHelper"
// 微电网
let api = {
  // 用电发电预测
  MicrogridsPrediction: {
    url: SERVICE.ENERGY + "groupHomePage/MicrogridsPrediction",
    method: "post",
    mute: true
  },
  // 中间顶部卡片
  queryHead: {
    url: SERVICE.MICRGRID + "homeCard/queryHead",
    method: "get",
    mute: true
  },
  // 项目概况
  getMicrogridsProjectOverview: {
    url: SERVICE.ELECTRIC + "projectHomePage/getMicrogridsProjectOverview",
    method: "get",
    mute: true
  },
  // 底部卡片（电量）
  queryPowerCount: {
    url: SERVICE.MICRGRID + "homeCard/queryPowerCount",
    method: "get",
    mute: true
  },
  // 底部总收益统计（电量）
  totalRevenue: {
    url: SERVICE.MICRGRID + "homeCard/totalRevenue",
    method: "post",
    mute: true
  },
  // 新项目概况
  getNewProjectOverview: {
    url: SERVICE.ELECTRIC + "projectHomePage/getMicrogridsProjectOverviewTwo",
    method: "get",
    mute: true
  },
  // 市电
  getElectricSupply: {
    url: SERVICE.ENERGY + "projectHomePage/getElectricSupply",
    method: "get",
    mute: true
  },
  // 配电
  powerDistributionCard: {
    url: SERVICE.MICRGRID + "homeCard/powerDistributionCard",
    method: "get",
    mute: true
  },
  // 负荷类型列表
  homeCardEnergySubList: {
    url: SERVICE.MICRGRID + "homeCard/energySubList",
    method: "get",
    mute: true
  },
  // 负荷类型列表
  homeCardLoadSummary: {
    url: SERVICE.MICRGRID + "homeCard/loadSummary",
    method: "get",
    mute: true
  },
  // 微电网光伏卡片
  homeCardPhotovoltaicCard: {
    url: SERVICE.MICRGRID + "homeCard/photovoltaicCard",
    method: "get",
    mute: true
  },
  // 微电网分区用能卡片（获取用能情况右边的表格）
  homeCardEnergyPartition: {
    url: SERVICE.MICRGRID + "homeCard/energyPartition",
    method: "get",
    mute: true
  },
  // 微电网分区用能卡片统计（获取用能情况左边的tab）
  energyPartitionStatistics: {
    url: SERVICE.MICRGRID + "homeCard/energyPartitionStatistics",
    method: "get",
    mute: true
  }
}
export default api

