import {SERVICE} from "http/serviceHelper"

let api = {
  // 项目配置-设备管理-设备列表
  equipmentManageList: {
    url: SERVICE.CORE + "breaker/pageList",
    method: "post"
  },
  // 项目配置-设备管理-新增设备-设备类型下拉列表
  breakerLargeGroupList: {
    url: SERVICE.CORE + "breaker/largeGroupList",
    method: "post"
  },
  // 项目配置-设备管理-新增设备-设备型号下拉列表
  breakerLargeTypeList: {
    url: SERVICE.CORE + "breaker/largeTypeList",
    method: "post"
  },
  // 项目配置-设备管理-设备名称重复校验
  breakerNameCheckUnique: {
    url: SERVICE.CORE + "breaker/checkNameUnique",
    method: "post"
  },
  // 项目配置-设备管理-新增设备-新增设备
  addEquipmentManage: {
    url: SERVICE.CORE + "breaker/save",
    method: "post"
  },
  // 项目配置-设备管理-新增设备-修改设备
  updateEquipmentManage: {
    url: SERVICE.CORE + "breaker/update",
    method: "post"
  },
  // 项目配置-设备管理-新增设备-删除设备
  deleteEquipmentManage: {
    url: SERVICE.CORE + "breaker/delete",
    method: "get"
  },
  // 项目配置-设备管理-修改4G卡号
  updateCardNumber: {
    url: SERVICE.CORE + "breaker/updateCardNumber",
    method: "post"
  },
  // 项目配置-设备管理-设备下载模板 
  exportEquipmentTemplate: {
    url: SERVICE.CORE + "breaker/export",
    method: "get",
    export: true
  },
  //项目配置-设备管理-设备批量导入
  importEquipment: {
    url: SERVICE.CORE + "breaker/import",
    method: "post",
    form: true
  },
  //项目配置-设备管理-错误信息下载
  exportEquipmentError: {
    url: SERVICE.CORE + "breaker/exportError",
    method: "get",
    export: true
  }
}

export default api
