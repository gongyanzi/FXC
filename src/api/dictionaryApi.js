
import {SERVICE} from "http/serviceHelper"

let api = {
  // 字典列表
  getDictQueryPageList: {
    url: SERVICE.CORE + "dict/list",
    method: "post"
  },
  // 新增字典
  addSysDict: {
    url: SERVICE.CORE + "dict/insert",
    method: "post"
  },
  // 编辑字典
  updateSysDict: {
    url: SERVICE.CORE + "dict/update",
    method: "post"
  },
  // 子项字典列表
  getSubQueryPageList: {
    url: SERVICE.CORE + "dict/subList",
    method: "post"
  },
  // 新增子项字典
  addSub: {
    url: SERVICE.CORE + "dict/insertSub",
    method: "post"
  },
  // 编辑子项字典
  updateSub: {
    url: SERVICE.CORE + "dict/subUpdate",
    method: "post"
  }
}

export default api
