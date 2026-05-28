import {SERVICE} from "./serviceHelper"
let api = {
  // 报警策略-新增报警名称校验唯一性
  strategyCheckNameUnique: {
    url: SERVICE.OPERATE + "alarm/strategy/checkNameUnique",
    method: "post"
  },
  // 报警策略-新增报警逻辑数据回显
  strategyEtTemplate: {
    url: SERVICE.OPERATE + "alarm/strategy/etTemplate",
    method: "get"
  },
  // 报警策略-新增
  saveStrategy: {
    url: SERVICE.OPERATE + "alarm/strategy/save",
    method: "post"
  },
  // 报警策略-详情
  strategyDetail: {
    url: SERVICE.OPERATE + "alarm/strategy/detail",
    method: "get"
  },
  // 报警策略-编辑
  updateStrategy: {
    url: SERVICE.OPERATE + "alarm/strategy/update",
    method: "post"
  },
  // 报警策略-策略关联设备分页列表
  queryElectricBreakers: {
    url: SERVICE.OPERATE + "alarm/strategy/queryElectricBreakers",
    method: "post"
  },
  // 报警策略-策略冲突设备查询
  queryConflictBreakers: {
    url: SERVICE.OPERATE + "alarm/strategy/queryConflictBreakers",
    method: "post"
  },
  // 事件管理-列表
  eventList: {
    url: SERVICE.OPERATE + "eventRecord/pageList",
    method: "post"
  },
  // 事件管理-导出
  eventExport: {
    url: SERVICE.OPERATE + "eventRecord/export",
    method: "post",
    export: true
  },
  // 事件管理-详情
  eventDetails: {
    url: SERVICE.OPERATE + "eventRecord/details",
    method: "post"
  },
  // 事件管理-解除
  eventTerminated: {
    url: SERVICE.OPERATE + "eventRecord/terminated",
    method: "post"
  },
  // 事件列表-转工单
  eventListToWork: {
    url: SERVICE.OPERATE + "work/save",
    method: "get"
  },
  // 通讯异常-列表
  communicationList: {
    url: SERVICE.OPERATE + "communication/listPage",
    method: "post"
  },
  // 通讯异常-导出
  communicationExport: {
    url: SERVICE.OPERATE + "communication/export",
    method: "post",
    export: true
  },
  // 报警策略-列表
  strategyTableList: {
    url: SERVICE.OPERATE + "alarm/strategy/pageList",
    method: "post"
  },
  // 报警策略-状态禁用启用
  strategyChangeStatus: {
    url: SERVICE.OPERATE + "alarm/strategy/able",
    method: "get"
  },
  // 报警策略-报警原因查询
  getAlarmReason: {
    url: SERVICE.OPERATE + "alarm/strategy/guidance",
    method: "get"
  },
  // 报警策略-报警原因提交
  saveAlarmReason: {
    url: SERVICE.OPERATE + "alarm/strategy/editGuidance",
    method: "post"
  },
  // 报警策略-关联设备列表
  strategyBreakerList: {
    url: SERVICE.OPERATE + "alarm/strategy/breakerPageList",
    method: "post"
  },
  // 报警策略-删除
  strategyDelete: {
    url: SERVICE.OPERATE + "alarm/strategy/delete",
    method: "get"
  }
}
export default api
