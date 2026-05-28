import {SERVICE} from "http/serviceHelper"

let api = {
  // 区域列表
  domainList: {
    url: SERVICE.CORE + "domain/list",
    method: "post"
  },
  // 区域类型列表
  domainCategoryList: {
    url: SERVICE.CORE + "domainCategory/list",
    method: "post"
  },
  // 区域类型修改
  domainCategoryEdit: {
    url: SERVICE.CORE + "domainCategory/edit",
    method: "post"
  },
  // 判断区域名称是否唯一
  checkdomainNameUnique: {
    url: SERVICE.CORE + "domain/checkNameUnique",
    method: "post"
  },
  // 批量设置负责人
  batchSetCharge: {
    url: SERVICE.CORE + "domain/batchSetCharge",
    method: "post"
  },
  // 新增区域
  saveDomain: {
    url: SERVICE.CORE + "domain/save",
    method: "post"
  },
  // 修改区域
  updateDomain: {
    url: SERVICE.CORE + "domain/update",
    method: "post"
  },
  // 删除区域
  deleteDomain: {
    url: SERVICE.CORE + "domain/delete",
    method: "get"
  },
  // 区域详情
  cacheDomainByCode: {
    url: SERVICE.CORE + "domain/cacheDomainByCode",
    method: "get"
  },
  // 基本信息
  projectDetail: {
    url: SERVICE.CORE + "project/projectDetail",
    method: "get"
  },
  // 区域列表责任人列表查看
  domainDetailList: {
    url: SERVICE.CORE + "domain/details",
    method: "get"
  },
  // 区域树懒加载
  lazyLoadingTree: {
    url: SERVICE.CORE + "domain/lazyLoadingTree",
    method: "post"
  },
  // 区域列表不分页
  domainQueryList: {
    url: SERVICE.CORE + "domain/queryList",
    method: "post"
  },
  // 导出区域模板
  domainExport: {
    url: SERVICE.CORE + "domain/export",
    method: "get",
    export: true
  },
  // 导入区域
  domainImport: {
    url: SERVICE.CORE + "domain/import",
    method: "get",
    export: true
  },
  // 扩展信息查询
  extensionInformation: {
    url: SERVICE.CORE + "domain/extensionInformation",
    method: "get"
  },
  // 保存扩展信息
  updateExtensionInformation: {
    url: SERVICE.CORE + "domain/updateExtensionInformation",
    method: "post"
  },
  // 多级责任人列表
  morePersonList: {
    url: SERVICE.CORE + "responsiblePerson/typeList",
    method: "post"
  },
  // 修改多级责任人列表
  typeUpdate: {
    url: SERVICE.CORE + "responsiblePerson/typeUpdate",
    method: "post"
  },
  // 责任人列表带分页
  selectRolePageList: {
    url: SERVICE.CORE + "responsiblePerson/selectRolePage",
    method: "post"
  },
  // 责任人列表不带分页
  selectList: {
    url: SERVICE.CORE + "responsiblePerson/selectList",
    method: "post"
  },
  // 批量设置通知时间
  batchSetNotice: {
    url: SERVICE.CORE + "responsiblePerson/updateNotifyTimeBatch",
    method: "post"
  },
  // 新增责任人
  saveResponsiblePerson: {
    url: SERVICE.CORE + "responsiblePerson/save",
    method: "post"
  },
  // 多级责任人列表
  checkPhoneUnique: {
    url: SERVICE.CORE + "responsiblePerson/checkPhoneUnique",
    method: "post"
  },
  // 修改责任人
  updateResponsiblePerson: {
    url: SERVICE.CORE + "responsiblePerson/update",
    method: "post"
  },
  // 删除责任人
  deleteResponsiblePerson: {
    url: SERVICE.CORE + "responsiblePerson/delete",
    method: "get"
  },
  // 重置允许违规用电次数
  resetIllegalPower: {
    url: SERVICE.CORE + "domain/resetIllegalPower",
    method: "get"
  }
}

export default api
