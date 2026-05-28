import {SERVICE} from "./serviceHelper"

let api = {
  // 实时监测-资产树
  getRealMonitorTree: {
    url: SERVICE.ELECTRIC + "monitor/tree/list",
    method: "get"
  },
  // 配电结构配置-左侧树
  monitorTreeList: {
    url: SERVICE.ELECTRIC + "monitor/tree/list",
    method: "get"
  },
  // 获取设备基本信息
  queryBreakerBasicInfoSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerBasicInfoSingle",
    method: "get"
  },
  // 获取设备诊断信息
  queryBreakerDiagnosticAndOperationalInfo: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerDiagnosticAndOperationalInfo",
    method: "get"
  },
  // 获取设备诊断信息
  queryBreakerProtectionParametersSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerProtectionParametersSingle",
    method: "get"
  },
  // 获取设备健康信息
  queryBreakerHealthStatus: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerHealthStatus",
    method: "get"
  },
  // 获取设备运行信息
  queryBreakerOperationalInfoSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerOperationalInfoSingle",
    method: "get"
  },
  // 获取设备健康状态
  queryBreakerHealthStatusSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerHealthStatusSingle",
    method: "get"
  },
  // 获取设备温度湿度、故障预警信息
  queryBreakerFailuresWarningTemperatureHumidity: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryBreakerFailuresWarningTemperatureHumidity",
    method: "get"
  },
  // 获取设备在线分合闸信息
  queryOneLineAndLockStatusSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryOneLineAndLockStatusSingle",
    method: "get"
  },
  // 获取电力监控 电压电流信息
  electricalParamsCurrentAndVoltage: {
    url: SERVICE.ELECTRIC + "monitor/electrical/params/currentAndVoltage",
    method: "get"
  },
  // 获取电力监控 不平衡度信息
  electricalParamsBalance: {
    url: SERVICE.ELECTRIC + "monitor/electrical/params/balance",
    method: "get"
  },
  // 获取电力监控 电能信息
  electricalParamsEnergy: {
    url: SERVICE.ELECTRIC + "monitor/electrical/params/energy",
    method: "get"
  },
  // 获取电力监控 历史参数select信息
  electricalColumHistory: {
    url: SERVICE.ELECTRIC + "monitor/electrical/colum/history",
    method: "get"
  },
  // 获取电力监控 历史参数信息
  electricalParamsHistory: {
    url: SERVICE.ELECTRIC + "monitor/electrical/params/history",
    method: "get"
  },
  // 获取电力监控 功率信息
  electricalParamsPower: {
    url: SERVICE.ELECTRIC + "monitor/electrical/params/power",
    method: "get"
  },
  // 获取变压器负载率和分接电压信息
  BYQMonitorQueryLoadInfo: {
    url: SERVICE.ELECTRIC + "BYQMonitor/queryLoadInfo",
    method: "get"
  },
  // 获取变压器实时电气参数
  BYQCurrentAndVoltage: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/currentAndVoltage",
    method: "get"
  },
  // 获取变压器历史曲线参数可展示列
  BYQColumHistory: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/colum/history",
    method: "get"
  },
  // 获取变压器历史曲线
  electricalBYQHistory: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/history",
    method: "get"
  },
  // 获取变压器温度
  electricalBYQTemperature: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/temperature",
    method: "get"
  },
  // 获取变压器温度历史趋势
  electricalBYQHistoryTemperature: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/history/temperature",
    method: "get"
  },
  // 获取变压器温度报警状态
  electricalBYQAlert: {
    url: SERVICE.ELECTRIC + "BYQMonitor/electrical/BYQ/alert",
    method: "get"
  },
  // 集团设备状态查询卡片
  queryBreakerStatusByCustomId: {
    url: SERVICE.ELECTRIC + "groupHomePage/queryBreakerStatusByCustomId",
    method: "get"
  },
  // 项目设备状态查询卡片
  queryBreakerStatusByProjectId: {
    url: SERVICE.ELECTRIC + "projectHomePage/queryBreakerStatusByProjectId",
    method: "get"
  },
  // 集团设备统计卡片
  getBreakerGroupStat: {
    url: SERVICE.ELECTRIC + "groupHomePage/getBreakerGroupStat",
    method: "get"
  },
  // 项目设备统计卡片
  getBreakerGroupStatProject: {
    url: SERVICE.ELECTRIC + "projectHomePage/getBreakerGroupStat",
    method: "get"
  },
  //查询设备状态
  getMonitorQueryBreakerStatus: {
    url: SERVICE.ELECTRIC + "monitor/query/breaker/status",
    method: "get"
  },
  //设备控制
  getMonitorControlBreakerStatus: {
    url: SERVICE.ELECTRIC + "monitor/control/breaker/status",
    method: "post"
  },
  //获取指定节点类型数量
  getMonitorSpecifyNodeNum: {
    url: SERVICE.ELECTRIC + "monitor/specify/node/num",
    method: "get"
  },
  //获取指定节点类型数量
  getMonitorSpecifyNodeList: {
    url: SERVICE.ELECTRIC + "monitor/specify/node/list",
    method: "get"
  },
  //获取配电房基本信息
  getPDFMonitorBasicInfo: {
    url: SERVICE.ELECTRIC + "PDFMonitor/basicInfo",
    method: "get"
  },
  //获取配电房环境量
  getEnvMonitorFindSensorCards: {
    url: SERVICE.ELECTRIC + "env/monitor/findSensorCards",
    method: "get"
  },
  //获取配电房设备状态
  getPDFMonitorDeviceStatus: {
    url: SERVICE.ELECTRIC + "PDFMonitor/get/device/status",
    method: "get"
  },
  //获取配电房用能统计
  getPDFMonitorEnergyStatics: {
    url: SERVICE.ELECTRIC + "PDFMonitor/energyStatistical",
    method: "get"
  },
  //获取配电室列表
  getEnvMonitorFindElectricRoomList: {
    url: SERVICE.ELECTRIC + "env/monitor/findElectricRoomList",
    method: "post"
  },
  //获取配电室列表告警状态
  getEnvMonitorFindElectricRoomsWarningStatus: {
    url: SERVICE.ELECTRIC + "env/monitor/findElectricRoomsWarningStatus",
    method: "post"
  },
  //获取设备传感器
  getEnvMonitorQueryBreakerSensor: {
    url: SERVICE.ELECTRIC + "env/monitor/queryBreakerSensor",
    method: "get"
  },
  //获取传感器环境量曲线
  getEnvMonitorQuerySensorEnvCurve: {
    url: SERVICE.ELECTRIC + "env/monitor/querySensorEnvCurve",
    method: "post"
  },
  //项目卡片获取项目负责人
  getManagersProject: {
    url: SERVICE.ELECTRIC + "projectHomePage/getManagers",
    method: "get"
  },
  //项目卡片获取项目概况
  getProjectOverview: {
    url: SERVICE.ELECTRIC + "projectHomePage/getProjectOverview",
    method: "get"
  },

  // 检测详情查询
  getDetectionDetails: {
    url: SERVICE.ELECTRIC + "electric/energy/detection/details",
    method: "get"
  },
  // 设备列表查询
  getDevicesList: {
    url: SERVICE.ELECTRIC + "electric/energy/devices/search",
    method: "get"
  },
  // 获取谐波次数
  getWaveTimes: {
    url: SERVICE.ELECTRIC + "electric/energy/get/wave/times",
    method: "get"
  },
  // 历史事件统计
  getHistoryList: {
    url: SERVICE.ELECTRIC + "electric/energy/history/statics",
    method: "post"
  },
  // 配电室检测状态统计列表
  getPdfStatusStatics: {
    url: SERVICE.ELECTRIC + "electric/energy/pdf/status/statics",
    method: "get"
  },
  // 获取实时设备状态统计
  getRealtimeStatus: {
    url: SERVICE.ELECTRIC + "electric/energy/realtime/status",
    method: "get"
  },
  // 电能质量事件详情查询
  getRecordDetail: {
    url: SERVICE.ELECTRIC + "electric/energy/record/detail",
    method: "get"
  },
  // 电能质量详情参数曲线
  getDetailHistory: {
    url: SERVICE.ELECTRIC + "electric/energy/record/detail/history",
    method: "get"
  },
  // 电能质量三相不平衡数据报表
  getVoltage3Balance: {
    url: SERVICE.ELECTRIC + "electric/energy/data/voltage3BalanceDataReport",
    method: "get"
  },
  //电能质量事件分页列表查询
  getEnergyRecordList: {
    url: SERVICE.ELECTRIC + "electric/energy/record/list",
    method: "post"
  },
  //区域列表查询
  getEnergyAreaList: {
    url: SERVICE.ELECTRIC + "electric/energy/area/list",
    method: "get"
  },
  // 电能质量谐波数据报表
  getWaveDataReport: {
    url: SERVICE.ELECTRIC + "electric/energy/data/waveDataReport",
    method: "get"
  },
  //获取中压配电柜设备
  getQueryZYGCommunicationBreaker: {
    url: SERVICE.ELECTRIC + "ZYGMonitor/queryZYGCommunicationBreaker",
    method: "get"
  },
  //获取中压配电柜设备
  getQueryZYGFaultWarningPage: {
    url: SERVICE.ELECTRIC + "ZYGMonitor/queryZYGFaultWarningPage",
    method: "get"
  },
  //查询中压柜信息
  getQueryZYGInfo: {
    url: SERVICE.ELECTRIC + "ZYGMonitor/queryZYGInfo",
    method: "get"
  },
  //查询低压柜信息
  queryDYGInfo: {
    url: SERVICE.ELECTRIC + "DYGMonitor/queryDYGInfo",
    method: "get"
  },
  //查询低压柜下绑定的通讯设备故障告警
  queryDYGFaultWarningPage: {
    url: SERVICE.ELECTRIC + "DYGMonitor/queryDYGFaultWarningPage",
    method: "get"
  },
  //查询柜子下挂载的监测设备
  queryDYGCommunicationBreaker: {
    url: SERVICE.ELECTRIC + "DYGMonitor/queryDYGCommunicationBreaker",
    method: "get"
  },
  //查询柜子下挂载的监测设备
  DYGCount: {
    url: SERVICE.ELECTRIC + "DYGMonitor/DYGCount",
    method: "get"
  },
  //获取实时电气参数:电流电压
  currentAndVoltage: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/currentAndVoltage",
    method: "get"
  },
  //获取实时电气参数:功率
  queryElectricalParamsPower: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/queryElectricalParamsPower",
    method: "get"
  },
  //获取实时电气参数:不平衡度
  queryElectricalParamsBalance: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/queryElectricalParamsBalance",
    method: "get"
  },
  // 配电结构树-懒加载
  getRegionTree: {
    url: SERVICE.ELECTRIC + "monitor/tree/list-lazy",
    method: "post"
  },
  //获取实时电气参数:不平衡度
  electricEnergy: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/electricEnergy",
    method: "get"
  },
  // 获取历史曲线可展示列 历史参数select信息（电气参数和用能信息的标题）
  queryColumHistory: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/queryColumHistory",
    method: "get"
  },
  //电气参数的（历史趋势数据）
  queryHistory: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/queryHistory",
    method: "get"
  },
  // 用能信息的（历史趋势数据）
  getEnergyHistory: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/energyHistory",
    method: "get"
  },
  //查询可展示列与数据
  isOrHead: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/isOrHead",
    method: "get"
  },
  // 仪表双电源可展示列与数据
  appearance: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/appearance",
    method: "get"
  },
  // 用能信息-统计分析
  getEnergyStatistical: {
    url: SERVICE.ELECTRIC + "comprehensiveProtection/energyStatistical",
    method: "get"
  },
  // 查询双电源闸位状态
  getQueryLockStatusSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryLockStatusSingle",
    method: "get"
  },
  // // 查询不同展示方式的保护参数
  // queryProtectionParamDisplayed: {
  //   url: SERVICE.ELECTRIC + "breakerInfo/queryProtectionParamDisplayed",
  //   method: "get"
  // },
  // 获取设备远方状态
  queryDistantState: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryDistantState",
    method: "get"
  },
  // 获取设备分合闸状态
  queryPSDLockStatusSingle: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryLockStatusSingle",
    method: "get"
  },
  // 查询直流屏电气参数
  queryGZDWDcScreenElectricalParameters: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryGZDWDcScreenElectricalParameters",
    method: "get"
  },
  //获取变频器设备运行信息
  getBreakerRunState: {
    url: SERVICE.ELECTRIC + "breakerInfo/get/run/state",
    method: "get"
  },
  //获取变频器设备转速信息
  getBreakerRunSpeed: {
    url: SERVICE.ELECTRIC + "breakerInfo/get/speed/state",
    method: "get"
  },
  //获取变频器设备实时数据信息
  queryRealTimeInfo: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryRealTimeInfo",
    method: "get"
  },
  //获取变频器设备曲线
  queryRealTimeHistory: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryRealTimeHistory",
    method: "get"
  },
  // 综保-远程控制列表
  remoteControlList: {
    url: SERVICE.ELECTRIC + "monitor/switchList",
    method: "post"
  },
  // 变频器设备参数设置
  queryParameterSettingsPointInfo: {
    url: SERVICE.ELECTRIC + "breakerInfo/queryParameterSettingsPointInfo",
    method: "get"
  },
  // 查询节点(区域-设备)的负载率
  loadRate: {
    url: SERVICE.ELECTRIC + "monitor/load/rate",
    method: "get"
  },
  // 电力监测 左侧树 懒加载
  queryMonitorLazyTree: {
    url: SERVICE.ELECTRIC + "monitor/LeftTree-lazy",
    method: "get"
  }
}

export default api
