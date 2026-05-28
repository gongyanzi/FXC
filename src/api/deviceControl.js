import {SERVICE} from "http/serviceHelper"

let api = {
  // 设备控制树懒加载
  deviceControlTreelazyLoad: {
    url: SERVICE.MONITOR + "control/lazyLoadingTree",
    method: "post"
  },
  // 设备控制树查询
  deviceControlQueryList: {
    url: SERVICE.MONITOR + "control/queryList",
    method: "post"
  },
  // 设备控制批量分合闸密码校验
  deviceControlCheckControlPwd: {
    url: SERVICE.CORE + "project/checkControlPwd",
    method: "post"
  },
  // 设备控制批量分合闸
  deviceControlBatchOpenClose: {
    url: SERVICE.MONITOR + "control/batchOpenClose",
    method: "post"
  },
  // 配电结构树懒加载
  topologyTreelazyLoad: {
    url: SERVICE.MONITOR + "topology/lazyLoadingTree",
    method: "post"
  },
  // 配电结构状态统计
  topologyStatusCount: {
    url: SERVICE.MONITOR + "topology/topologyDetails",
    method: "post"
  },
  // 配电结构根据树节点获取初始化拓扑树
  topologyGetInitTree: {
    url: SERVICE.MONITOR + "topology/tree",
    method: "get"
  }
}

export default api
