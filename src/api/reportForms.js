import {SERVICE} from "http/serviceHelper"

let api = {
  // 新增分组
  personalTableGroupInsert: {
    url: SERVICE.CORE + "personalTableGroup/insert",
    method: "post"
  },
  // 修改分组
  personalTableGroupUpdate: {
    url: SERVICE.CORE + "personalTableGroup/update",
    method: "post"
  },
  // 删除分组
  personalTableGroupDel: {
    url: SERVICE.CORE + "personalTableGroup/delete",
    method: "post"
  },
  //删除报表
  personalTableDelete: {
    url: SERVICE.CORE + "personalTable/delete",
    method: "post"
  },
  // 分组列表
  personalTableGroupList: {
    url: SERVICE.CORE + "personalTableGroup/list",
    method: "get"
  },
  // 采集周期
  timeSpan: {
    url: SERVICE.CORE + "personalTable/timeSpan",
    method: "get"
  },
  // 表格
  pageList: {
    url: SERVICE.CORE + "personalTable/pageList",
    method: "post"
  },
  // 导出表格
  personalTableExport: {
    url: SERVICE.CORE + "personalTable/personalTable/export",
    method: "post",
    export: true
  },
  //查询设备大类字典
  getDomainTypeName: {
    url: SERVICE.CORE + "personalTable/domainTypeName",
    method: "get"
  },
  //新建报表
  insertReport: {
    url: SERVICE.CORE + "personalTable/insert",
    method: "post"
  },
  //修改报表
  updateReport: {
    url: SERVICE.CORE + "personalTable/update",
    method: "post"
  },
  //报表详情
  reportLoad: {
    url: SERVICE.CORE + "personalTable/load",
    method: "get"
  },
  //查询设备是否有测点
  queryPointByCodeList: {
    url: SERVICE.CORE + "personalTable/queryPointByCodeList",
    method: "post"
  },
  // 新的报告报表
  // 报表列表查询
  newReportTableList: {
    url: SERVICE.OPERATE + "report/pageList",
    method: "post"
  },
  // 报表时间列表
  newReportTimeList: {
    url: SERVICE.OPERATE + "report/timeList",
    method: "post"
  },
  // 报表导出
  newReportExport: {
    url: SERVICE.OPERATE + "report/export",
    method: "post",
    export: true
  }
}

export default api
