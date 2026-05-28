import {SERVICE} from "./serviceHelper"

let api = {
  // [集团]故障top5
  groupHomeFaultTop5: {
    url: SERVICE.OPERATE + "GroupHome/fault/Top5",
    method: "get",
    mute: true
  },
  // [集团]告警top5
  groupHomeWarningTop5: {
    url: SERVICE.OPERATE + "GroupHome/warning/Top5",
    method: "get",
    mute: true
  },
  // [集团]项目故障数
  findProjectFaultCount: {
    url: SERVICE.OPERATE + "GroupHome/customer/findProjectFaultCount",
    method: "get",
    mute: true
  },
  // [集团]项目告警数
  projectWaningCount: {
    url: SERVICE.OPERATE + "GroupHome/customer/projectWaningCount",
    method: "get",
    mute: true
  },
  // [项目]告警top5
  ProjectHomeWarning: {
    url: SERVICE.OPERATE + "ProjectHome/warning/Top5",
    method: "get",
    mute: true
  },
  // [项目]故障top5
  ProjectHomefault: {
    url: SERVICE.OPERATE + "ProjectHome/fault/Top5",
    method: "get",
    mute: true
  },
  // [集团]设备趋势
  GroupHomeDeviceTrend: {
    url: SERVICE.OPERATE + "GroupHome/customer/deviceTrend",
    method: "get",
    mute: true
  },
  // [项目]设备趋势
  ProjectHomeDeviceTrend: {
    url: SERVICE.OPERATE + "ProjectHome/project/deviceTrend",
    method: "get",
    mute: true
  },
  // [项目]设备趋势New
  ProjectHomeDeviceTrendNew: {
    url: SERVICE.ENERGY + "projectHomePage/deviceTrend",
    method: "post",
    mute: true
  },
  // [项目]查询项目的故障预警数量
  oamFaultNum: {
    url: SERVICE.OPERATE + "oam/fault/query/num",
    method: "get",
    mute: true
  },
  // [集团]设备趋势-项目分页列表
  deviceTrendPage: {
    url: SERVICE.OPERATE + "GroupHome/customer/deviceTrendPage",
    method: "get",
    mute: true
  },
  // [集团]工单top5
  workTop5GroupHome: {
    url: SERVICE.OPERATE + "GroupHome/work/Top5",
    method: "get",
    mute: true
  },
  // [项目]工单top5
  workTop5ProjectHome: {
    url: SERVICE.OPERATE + "ProjectHome/work/Top5",
    method: "get",
    mute: true
  },
  // 集团首页-项目工单排名
  getRepairStatisticsByProject: {
    url: SERVICE.OPERATE + "GroupHome/work/stat",
    method: "post",
    mute: true
  },
  // [集团]底部卡片-设备状态数量统计
  bottomCardBreakerStatusNum: {
    url: SERVICE.OPERATE + "GroupHome/customer/bottomCardBreakerStatusNum",
    method: "get",
    mute: true
  },
  // 项目首页-底部卡片-设备状态数量统计
  bottomCardBreakerStatusNumProject: {
    url: SERVICE.OPERATE + "ProjectHome/project/bottomCardBreakerStatusNum",
    method: "get",
    mute: true
  },
  // 项目首页-底部卡片-今日功率
  getTodayPowerData: {
    url: SERVICE.MICRGRID + "homeCard/powerToday",
    method: "get",
    mute: true
  },
  // 项目首页-底部卡片-报警记录
  getAlarmRecordData: {
    url: SERVICE.MICRGRID + "homeCard/warningAndFault/top",
    method: "get",
    mute: true
  },
  // [项目]设备趋势New
  projectHomePageGetOperation: {
    url: SERVICE.ENERGY + "projectHomePage/getOperation",
    method: "get",
    mute: true
  },
  // 新运维排班
  // 排班列表
  operationScheduList: {
    url: SERVICE.OPERATE + "shiftSchedule/pageList",
    method: "post"
  },
  // 班次设置列表
  shiftScheduList: {
    url: SERVICE.OPERATE + "shiftSchedule/configList",
    method: "get"
  },
  // 复制排班
  shiftScheduCopy: {
    url: SERVICE.OPERATE + "shiftSchedule/copy",
    method: "post"
  },
  // 班次设置修改
  shiftScheduUpdate: {
    url: SERVICE.OPERATE + "shiftSchedule/configUpdate",
    method: "post"
  },
  // 排班设置修改
  schedulingUpdate: {
    url: SERVICE.OPERATE + "shiftSchedule/update",
    method: "post"
  },
  // 导入排班
  importScheduling: {
    url: SERVICE.OPERATE + "shiftSchedule/import",
    method: "post"
  },
  // 导出排班
  exportScheduling: {
    url: SERVICE.OPERATE + "shiftSchedule/export",
    method: "post",
    export: true
  },
  // 运维排班
  // 初始化班次
  initClasses: {
    url: SERVICE.OPERATE + "oamShiftsDefine/init",
    method: "get",
    mute: true
  },
  // 查询所有班次
  findClasses: {
    url: SERVICE.OPERATE + "oamShiftsDefine/findAll",
    method: "get",
    mute: true
  },
  // 班次设置
  classesSet: {
    url: SERVICE.OPERATE + "oamShiftsDefine/updateBatch",
    method: "post",
    mute: true
  },
  // 查询排班列表
  findSchedulingList: {
    url: SERVICE.OPERATE + "oamShiftsSetting/queryList",
    method: "get",
    mute: true
  },
  // 查询排班设置回显
  findSchedulingSettings: {
    url: SERVICE.OPERATE + "oamShiftsSetting/querySettings",
    method: "post",
    mute: true
  },
  // 保存排班设置
  saveSchedulingSettings: {
    url: SERVICE.OPERATE + "oamShiftsSetting/save",
    method: "post",
    mute: true
  },
  // 删除排班设置
  deleteSchedulingSettings: {
    url: SERVICE.OPERATE + "oamShiftsSetting/delete",
    method: "post",
    mute: false
  },
  // 延续排班
  copyScheduling: {
    url: SERVICE.OPERATE + "oamShiftsSetting/copy",
    method: "post",
    mute: false
  },
  
  // 运维小组
  // 获取运维小组列表
  operateGroupList: {
    url: SERVICE.OPERATE + "oamOperateGroup/list",
    method: "get",
    mute: true
  },
  // 新增运维小组列表
  addOperateGroup: {
    url: SERVICE.OPERATE + "oamOperateGroup/insert",
    method: "post",
    mute: false
  },
  // 获取运维小组详情
  operateGroupDetail: {
    url: SERVICE.OPERATE + "oamOperateGroup/load",
    method: "get",
    mute: true
  },
  // 编辑运维小组列表
  updateOperateGroup: {
    url: SERVICE.OPERATE + "oamOperateGroup/update",
    method: "post",
    mute: false
  },
  // 删除运维小组列表
  deleteOperateGroup: {
    url: SERVICE.OPERATE + "oamOperateGroup/delete",
    method: "post",
    mute: true
  },
  // 报警策略
  // 监控对象下拉列表
  getMonitorList: {
    url: SERVICE.OPERATE + "alarmStrategy/findQurBreaker",
    method: "get",
    mute: true
  },
  // 报警策略分页
  getAlarmStrategyList: {
    url: SERVICE.OPERATE + "alarmStrategy/page",
    method: "post",
    mute: true
  },
  // 更新报警策略状态
  updateAlarmStatus: {
    url: SERVICE.OPERATE + "alarmStrategy/update",
    method: "post",
    mute: false
  },
  // 删除报警策略
  deleteAlarmStatus: {
    url: SERVICE.OPERATE + "alarmStrategy/delete",
    method: "get",
    mute: false
  },
  //报警策略根据设备类别查询设备
  findBreakerByGroupCode: {
    url: SERVICE.OPERATE + "alarmStrategy/findBreakerByGroupCode",
    method: "get",
    mute: true
  },
  //查询报警类型
  findEventInfo: {
    url: SERVICE.OPERATE + "alarmStrategy/findEventInfo",
    method: "post",
    mute: true
  },
  //查询参数名称
  findBreakerParams: {
    url: SERVICE.OPERATE + "alarmStrategy/findBreakerParams",
    method: "post",
    mute: true
  },
  //查询设备大类
  findBreakerLargeType: {
    url: SERVICE.OPERATE + "alarmStrategy/findBreakerLargeType",
    method: "get",
    mute: true
  },
  //告警策略查询设备类别
  findGroupBreak: {
    url: SERVICE.OPERATE + "alarmStrategy/groupBreak",
    method: "get",
    mute: true
  },
  // 遥测列表
  TelemetryOverLimitList: {
    url: SERVICE.OPERATE + "TelemetryOverLimit/list",
    method: "post"
  },
  // 设备列表
  breakerTypelist: {
    url: SERVICE.OPERATE + "RemoteSignalDisplacement/largeTypeList",
    method: "get"
  },
  // 遥测导出
  TelemetryOverLimitExport: {
    url: SERVICE.OPERATE + "TelemetryOverLimit/export",
    method: "post",
    export: true
  },
  // 遥信列表
  RemoteSignalDisplacementList: {
    url: SERVICE.OPERATE + "RemoteSignalDisplacement/list",
    method: "post"
  },
  // 遥信导出
  RemoteSignalDisplacementExport: {
    url: SERVICE.OPERATE + "RemoteSignalDisplacement/export",
    method: "post",
    export: true
  },
  // 区域树列表
  strategyList: {
    url: SERVICE.CORE + "core/strategy/list",
    method: "get"
  },
  // 区域大类组列表
  categoryList: {
    url: SERVICE.CORE + "core/strategy/category/list",
    method: "get"
  },
  //新增阈值策略
  thresholdStrategyAdd: {
    url: SERVICE.OPERATE +  "alarmStrategy/save",
    method: "post"
  },
  //查询策略详情
  findStrategy: {
    url: SERVICE.OPERATE + "alarmStrategy/findStrategy",
    method: "get"
  },
  // 查询节点阈值列表
  thresholdList: {
    url: SERVICE.OPERATE + "alarmStrategy/threshold/list",
    method: "get"
  },
  // 查询项目control类型
  getControlByProjectId: {
    url: SERVICE.OPERATE + "control/controlByProjectId",
    method: "get"
  },
  // 更新项目control类型
  updateControlByProjectId: {
    url: SERVICE.OPERATE + "control/updateControlByProjectId",
    method: "get"
  },
  //查询绑定设备
  getBindDevice: {
    url: SERVICE.OPERATE + "control/getBindDevice",
    method: "post"
  },
  //查询勾选list
  findControlStrategyByBreakerCodes: {
    url: SERVICE.OPERATE + "control/findControlStrategyByBreakerCodes",
    method: "post"
  },
  //查询首页控制list
  findControlList: {
    url: SERVICE.OPERATE + "control/list",
    method: "post"
  },
  //绑定
  controlStrategyBind: {
    url: SERVICE.OPERATE + "control/controlStrategyBind",
    method: "post"
  },
  //解绑
  controlStrategyUnBind: {
    url: SERVICE.OPERATE + "control/controlStrategyUnBind",
    method: "get"
  },
  //删除
  controlDeleteById: {
    url: SERVICE.OPERATE + "control/deleteById",
    method: "get"
  },
  queryDangerEvents: {
    url: SERVICE.OPERATE + "oam/dangerElectric/list",
    method: "post"
  },
  exportDangerEvents: {
    url: SERVICE.OPERATE + "oam/dangerElectric/export",
    method: "post",
    export: true
  },
  loadOperateDomainTreeLazy: {
    url: SERVICE.OPERATE + "oam/fault/domain/list-lazy",
    method: "get"
  },
  operateDomainLazySearch: {
    url: SERVICE.OPERATE + "oam/fault/domain/fuzzyQueryDomainList",
    method: "get"
  },
  operateDomainLocateTree: {
    url: SERVICE.OPERATE + "oam/fault/domain/locateTree",
    method: "get"
  },
  // 事件统计（报警、故障）
  newEventRecordCount: {
    url: SERVICE.OPERATE + "eventRecord/recordCount",
    method: "get"
  },

  // 事件工单
  // 事件工单tab
  eventWorkOrderTabs: {
    url: SERVICE.OPERATE + "work/tableCount",
    method: "get"
  },
  // 事件工单列表
  eventWorkOrderList: {
    url: SERVICE.OPERATE + "work/pageList",
    method: "post"
  },
  // 事件工单配置工单流程查询
  eventWorkConfigList: {
    url: SERVICE.OPERATE + "work/configList",
    method: "get"
  },
  // 事件工单配置工单流程提交
  eventWorkConfigUpdate: {
    url: SERVICE.OPERATE + "work/configUpdate",
    method: "post"
  },
  // 事件工单审核
  eventWorkAudit: {
    url: SERVICE.OPERATE + "work/workAudit",
    method: "post"
  },
  // 事件工单派工
  eventWorkDispatch: {
    url: SERVICE.OPERATE + "work/workAssignment",
    method: "post"
  },
  // 事件工单详情
  eventWorkDetails: {
    url: SERVICE.OPERATE + "work/details",
    method: "get"
  },
  // 控制记录列表
  controlRecordList: {
    url: SERVICE.OPERATE + "control/issued/listPage",
    method: "post"
  },
  // 变位记录列表
  displacementRecordList: {
    url: SERVICE.OPERATE + "event/monitor/listPage",
    method: "post"
  }
}

export default api
