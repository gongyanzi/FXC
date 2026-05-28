import {SERVICE} from "./serviceHelper"

let api = {

  // 集团用户列表
  userList: {
    url: SERVICE.CORE + "user/sys/list",
    method: "post"
  },
  // 新增集团用户
  userSave: {
    url: SERVICE.CORE + "user/sys/save",
    method: "post"
  },
  // 修改集团用户
  userUpdate: {
    url: SERVICE.CORE + "user/sys/update",
    method: "post"
  },
  //修改项目用户
  projectUserUpdate: {
    url: SERVICE.CORE + "user/sys/project/update",
    method: "post"
  },
  //用户管理-修改集团用户
  userModelUpdate: {
    url: SERVICE.CORE + "user/sys/manager/update",
    method: "post"
  },
  // 集团用户详情

  userDetails: {
    url: SERVICE.CORE + "user/sys/detail",
    method: "get"
  },
  //解锁或锁定用户
  updateUserLock: {
    url: SERVICE.CORE + "user/updateUserLock",
    method: "post"
  },
  // 删除集团用户
  userRemove: {
    url: SERVICE.CORE + "user/sys/remove",
    method: "get"
  },
  // 初始化密码
  initPwd: {
    url: SERVICE.CORE + "user/init/pwd",
    method: "get"
  },
  // 项目列表
  projectList: {
    url: SERVICE.CORE + "project/search",
    method: "get"
  },
  // 用户启用禁用
  userAble: {
    url: SERVICE.CORE + "user/able",
    method: "get"
  },
  // 角色列表
  selectAllRoleList: {
    url: SERVICE.CORE + "role/selectCliqueAuthRole",
    method: "get"
  },
  // 查询用户授权区域树
  userTree: {
    url: SERVICE.CORE + "core/domain/auth/tree",
    method: "get"
  },
  // 查询用户授权区域树
  userAuth: {
    url: SERVICE.CORE + "core/domain/auth",
    method: "post"
  },
  // 查询企业管理员
  managerList: {
    url: SERVICE.CORE + "user/select/list",
    method: "post"
  },
  // 查询菜单列表
  menuList: {
    url: SERVICE.CORE + "menu/list",
    method: "post"
  },
  // 菜单启用禁用
  menuAble: {
    url: SERVICE.CORE + "bus/menu/able",
    method: "get"
  },
  // 新增菜单
  menuSave: {
    url: SERVICE.CORE + "menu/save",
    method: "post"
  },
  // 修改菜单
  menuUpdate: {
    url: SERVICE.CORE + "menu/update",
    method: "post"
  },
  // 删除菜单
  menuRemove: {
    url: SERVICE.CORE + "bus/menu/remove",
    method: "get"
  },
  // 字典 子项查询接口 带分页
  subList: {
    url: SERVICE.CORE + "sys/dict/data/subList",
    method: "post"
  },
  // 菜单排序
  menuSort: {
    url: SERVICE.CORE + "bus/menu/sort",
    method: "post"
  },
  // 菜单树
  menuTree: {
    url: SERVICE.CORE + "bus/menu/select/list",
    method: "get"
  },
  // 菜单详情
  menuDetail: {
    url: SERVICE.CORE + "menu/detail",
    method: "get"
  },
  // 上传图片
  fileUpload: {
    url: SERVICE.CORE + "file/upload",
    method: "post",
    form: true
  },
  // 下载图片
  fileDown: {url: SERVICE.CORE + "file/download",
    method: "get"
  },
  //  项目用户管理
  projectUserList: {
    url: SERVICE.CORE + "user/sys/project/list",
    method: "post"
  },
  projectRemove: {
    url: SERVICE.CORE + "user/project/remove",
    method: "POST"
  },
  projectPhoneCheck: {
    url: SERVICE.CORE + "user/username/phone/check",
    method: "POST"
  },
  projectUserAdd: {
    url: SERVICE.CORE + "user/project/add",
    method: "POST"
  },
  changeCustomAdmin: {
    url: SERVICE.CORE + "user/user/changeCustomAdmin",
    method: "POST"
  },
  // 项目用户新增角色列表
  selectProjectAuthRole: {
    url: SERVICE.CORE + "role/selectProjectAuthRole",
    method: "get"
  },
  // 角色列表
  sysRolePageList: {
    url: SERVICE.CORE + "role/selectRolePage",
    method: "post"
  },
  //根据用户名称或昵称模糊查询集团下用户
  findByUsernameOrNickName: {
    url: SERVICE.CORE + "user/findByUsernameOrNickName",
    method: "get"
  },
  //全部角色列表
  selectRoleListAll: {
    url: SERVICE.CORE + "role/selectRoleListAll",
    method: "get"
  },
  //新增角色
  sysRoleAdd: {
    url: SERVICE.CORE + "role/save",
    method: "post"
  },
  //修改角色
  sysRoleUpdate: {
    url: SERVICE.CORE + "role/update",
    method: "post"
  },
  //禁用启用角色
  sysRoleChangeStatus: {
    url: SERVICE.CORE + "role/able",
    method: "get"
  },
  //删除角色
  sysRoleRemove: {
    url: SERVICE.CORE + "role/remove",
    method: "get"
  },
  //角色对应用户列表
  memberListByRoleId: {
    url: SERVICE.CORE + "user/member/listByRoleId",
    method: "post"
  },
  //角色对应用户列表(不在此角色列表)
  memberListWithoutRole: {
    url: SERVICE.CORE + "user/project/list/withoutRole",
    method: "get"
  },
  //角色添加对应用户
  roleAddRoleMember: {
    url: SERVICE.CORE + "role/addRoleMember",
    method: "post"
  },
  //角色删除对应用户
  roleRemoveRoleMember: {
    url: SERVICE.CORE + "role/removeRoleMember",
    method: "post"
  },
  //角色对应菜单树
  roleAuthMenu: {
    url: SERVICE.CORE + "role/auth/menu",
    method: "get"
  },
  //小程序角色对应菜单树
  mproleAuthMenu: {
    url: SERVICE.CORE + "role/mp/menu",
    method: "get"
  },
  //角色菜单授权
  roleDistribute: {
    url: SERVICE.CORE + "role/distribute",
    method: "post"
  },

  //左侧区域树
  getTopoWithLoop: {
    url: SERVICE.CORE + "core/topologyTree",
    method: "post"
  },
  //左侧区域树 按回路
  getTopoWithLoopHL: {
    url: SERVICE.CORE + "core/domain/electric/tree/hl",
    method: "get"
  },
  // 配电结构统计当前节点所有设备的状态
  countTwoDimensionalBreakerStatus: {
    url: SERVICE.CORE + "/core/countTwoDimensionalBreakerStatus",
    method: "get"
  },
  // 配电结构懒加载树
  twoDimensionalLeftTopologyTreeLazy: {
    url: SERVICE.CORE + "core/twoDimensionalLeftTopologyTree-lazy",
    method: "get"
  },
  // 配电结构点击左侧树获取右侧节点
  twoDimensionalDomainInfo: {
    url: SERVICE.CORE + "core/twoDimensionalDomainInfo",
    method: "get"
  },
  //设备状态数量
  topologyBreakerState: {
    url: SERVICE.CORE + "core/topologyBreakerState",
    method: "get"
  },
  //根据项目获取用户对应按钮权限
  getUserMenuByPorId: {
    url: SERVICE.CORE + "user/menu/getUserMenuByPorId",
    method: "get"
  },
  //刷新项目登录时的菜单对应按钮权限
  refreshMenu: {
    url: SERVICE.CORE + "/refreshMenu",
    method: "get"
  },
  //查询登录日志
  loginLogPage: {
    url: SERVICE.CORE + "loginLog/page",
    method: "get"
  },
  //查询操作日志
  operLogPage: {
    url: SERVICE.CORE + "operLog/page",
    method: "get"
  },
  //查询操作模块
  operLogListTitle: {
    url: SERVICE.CORE + "operLog/list/title",
    method: "get"
  },
  //测量数据点位展示查询
  showMeasurementPointInfoPage: {
    url: SERVICE.CORE + "breaker/showMeasurementPointInfoPage",
    method: "get"
  },
  //数据点位信息新增或修改
  saveOrUpdateBreakerPointInfo: {
    url: SERVICE.CORE + "breaker/saveOrUpdateBreakerPointInfo",
    method: "post"
  },
  ///file/batchUploadFile上传文档
  batchUploadFile: {
    url: SERVICE.CORE + "file/batchUploadFile",
    method: "post",
    form: true
  },
  //新增资产文档
  cbAnnexSave: {
    url: SERVICE.CORE + "cbAnnex/save",
    method: "post"
  },
  //查询资产文档列表
  cbAnnexLis: {
    url: SERVICE.CORE + "cbAnnex/list",
    method: "get"
  },
  //删除资产文档
  cbAnnexRemove: {
    url: SERVICE.CORE + "cbAnnex/remove",
    method: "get"
  },
  //保护数据点位信息查询
  showProtectionParamsPointInfo: {
    url: SERVICE.CORE + "breaker/showProtectionParamsPointInfo",
    method: "get"
  },
  //保护数据数值修改下发到数据中台
  modifyAndIssuedValueToDataCenter: {
    url: SERVICE.CORE + "breaker/modifyAndIssuedValueToDataCenter",
    method: "post"
  },
  //保护数据数值修改下发到数据中台
  signalRecovery: {
    url: SERVICE.CORE + "breaker/signalRecovery",
    method: "post"
  },
  // 故障列表
  getFaultList: {
    url: SERVICE.OPERATE + "oam/fault/list",
    method: "post"
  },
  // 导出故障
  faultExport: {
    url: SERVICE.OPERATE + "oam/fault/export",
    method: "post",
    export: true
  },
  // 导出预警
  warningExport: {
    url: SERVICE.OPERATE + "oam/warning/export",
    method: "post",
    export: true
  },
  // 故障详情
  faultDetail: {
    url: SERVICE.OPERATE + "oam/fault/detail",
    method: "get"
  },
  // 故障故障区域树
  selectTree: {
    url: SERVICE.OPERATE + "oam/fault/select/domain/list",
    method: "get"
  }, 
  // 新增工单
  workSave: {
    url: SERVICE.OPERATE + "work/save",
    method: "post"
  },
  // 派工
  workDispatchWorkers: {
    url: SERVICE.OPERATE + "work/dispatchWorkers",
    method: "post"
  },
  // 不分页用户列表
  allProjectList: {
    url: SERVICE.CORE + "user/project/list",
    method: "post"
  },
  // 工单详情
  workFindDetails: {
    url: SERVICE.OPERATE + "work/findDetails",
    method: "post"
  },
  // 审核提交
  auditSubmit: {
    url: SERVICE.OPERATE + "work/auditSubmit",
    method: "post"
  },
  // 处理提交验收
  processSubmit: {
    url: SERVICE.OPERATE + "work/processSubmit",
    method: "post"
  },
  // 接取任务
  grabTask: {
    url: SERVICE.OPERATE + "work/grabTask",
    method: "get"
  },
  // 查询工单时间轴
  findTimeline: {
    url: SERVICE.OPERATE + "work/findTimeline",
    method: "get"
  },
  // 事件类型
  eventTypeList: {
    url: SERVICE.OPERATE + "oam/fault/select/type/list",
    method: "post"
  },
  // 预警列表
  getWarnList: {
    url: SERVICE.OPERATE + "oam/warning/list",
    method: "post"
  },
  // 预警详情
  warnDetail: {
    url: SERVICE.OPERATE + "oam/warning/detail",
    method: "get"
  },
  // 解除预警
  operateStatus: {
    url: SERVICE.OPERATE + "oam/warning/operate/status",
    method: "post"
  },
  // 解除故障
  faultOperateStatus: {
    url: SERVICE.OPERATE + "oam/fault/operate/status",
    method: "post"
  },
  //设备批量导入
  importBreakerInfo: {
    url: SERVICE.CORE + "breaker/import-breakerInfo",
    method: "post",
    form: true
  },
  // 查询客户基本信息
  customDetail: {
    url: SERVICE.CORE + "custom/detail",
    method: "get"
  },
  queryDefaultCustomLogo: {
    url: SERVICE.CORE + "custom/queryDefaultCustomLogo",
    method: "get"
  },
  // 查询客户基本信息
  setCustomNameAndLogo: {
    url: SERVICE.CORE + "custom/modifyCustomNameAndLogo",
    method: "post"
  },
  // 根据项目ID查询房间自定义类型列表
  specifyList: {
    url: SERVICE.CORE + "core/node/specify/type/list",
    method: "get"
  },
  // 能源分类列表
  EnergyProjectList: {
    url: SERVICE.CORE + "EnergyProject/list",
    method: "get"
  },
  // 综合能源分类列表
  EnergyProjectEnergyType: {
    url: SERVICE.CORE + "EnergyProject/energyType",
    method: "get"
  },
  // 能源分析区域树
  useEnergyTree: {
    url: SERVICE.CORE + "core/domain/useEnergy/tree",
    method: "get"
  },
  // 综合能源分析区域树
  synthesisEnergyTree: {
    url: SERVICE.CORE + "core/domain/synthesisEnergy/tree",
    method: "get"
  },
  // 查询项目电能源分项（设备用途)
  queryEnergyProjectSub: {
    url: SERVICE.CORE + "breakerCtr/queryEnergyProjectSub",
    method: "get"
  },
  // 查询设备控制区域结构树
  queryBreakerControlDomainTree: {
    url: SERVICE.CORE + "breakerCtr/queryBreakerControlDomainTree",
    method: "post"
  },
  // 查询设备控制区域左侧结构树-懒加载
  queryBreakerControlDomainTreeLazy: {
    url: SERVICE.CORE + "breakerCtr/queryBreakerControlDomainTree-lazy",
    method: "post"
  },
  // 控制区域结构树懒加载(新)
  queryCacheBreakerControlDomainTreeLazy: {
    url: SERVICE.CORE + "breakerCtr/queryCacheBreakerControlDomainTree-lazy",
    method: "post"
  },
  // 设备控制-模糊查询区域列表(新)
  fuzzyQueryDomainList: {
    url: SERVICE.CORE + "breakerCtr/fuzzyQueryDomainList",
    method: "get"
  },
  // 设备控制-定位查询拓扑树(新)
  controlLocateTree: {
    url: SERVICE.CORE + "breakerCtr/locateTree",
    method: "get"
  },
  // 控制密码输入校验
  controlPwdCheck: {
    url: SERVICE.CORE + "project/controlPwdCheck",
    method: "post"
  },
  // 合闸/分闸 批量
  controlBreakerOpenClose: {
    url: SERVICE.CORE + "breakerCtr/controlBreakerOpenClose",
    method: "post"
  }, 
  // 控制日志列表
  queryEventLogPage: {
    url: SERVICE.CORE + "eventLog/queryEventLogPage",
    method: "get"
  },
  // 分合闸设备控制日志列表
  queryLockEventLogPage: {
    url: SERVICE.CORE + "eventLog/queryLockEventLogPage",
    method: "get"
  },
  //添加定时控制
  controlTimingAdd: {
    url: SERVICE.CORE + "timing/add",
    method: "post"
  },
  //修改定时控制
  controlTimingModify: {
    url: SERVICE.CORE + "timing/modify",
    method: "post"
  },
  //禁用定时控制
  controlTimingAble: {
    url: SERVICE.CORE + "timing/able",
    method: "post"
  },
  //删除定时控制
  controlTimingRemove: {
    url: SERVICE.CORE + "timing/remove",
    method: "post"
  },
  //获取定时控制时间段
  controlTimingSpan: {
    url: SERVICE.CORE + "timing/get/span",
    method: "post"
  },
  //获取定时控制时间段
  controlTimingGetTree: {
    url: SERVICE.CORE + "timing/get/tree",
    method: "get"
  },
  //获取定时控制列表
  controlTimingSearch: {
    url: SERVICE.CORE + "timing/search",
    method: "post"
  },
  //获取星期统计
  controlTimingStatics: {
    url: SERVICE.CORE + "timing/statics",
    method: "get"
  },
  //获取离线设备列表
  getOamOfflineList: {
    url: SERVICE.OPERATE + "oam/offline/list",
    method: "post"
  },
  //解除/取消解除离线
  getOamOfflineUpdateState: {
    url: SERVICE.OPERATE + "oam/offline/updateState",
    method: "post"
  },
  //待办分页
  getWorkFindTodo: {
    url: SERVICE.OPERATE + "work/findTodo",
    method: "post"
  },
  //已办分页
  getWorkFindDone: {
    url: SERVICE.OPERATE + "work/findDone",
    method: "post"
  },
  //全部分页
  getWorkFindAll: {
    url: SERVICE.OPERATE + "work/findAll",
    method: "post"
  },
  //日志查询筛选条件
  queryFilterCriteria: {
    url: SERVICE.CORE + "eventLog/queryFilterCriteria",
    method: "get"
  },
  //修改密嗎
  modifyPassword: {
    url: SERVICE.CORE + "user/modifyPassword",
    method: "post"
  },
  //判断是否初始化密码
  initializePassword: {
    url: SERVICE.CORE + "user/InitializePassword",
    method: "post"
  },
  //
  //修改郵箱
  modifyEmail: {
    url: SERVICE.CORE + "user/modifyEmail",
    method: "post"
  },
  //用户修改基本信息
  modifyBasicInfo: {
    url: SERVICE.CORE + "user/modifyBasicInfo",
    method: "post"
  },
  //查询有对应设备权限的用户
  selectUserHasBreakerRole: {
    url: SERVICE.CORE + "user/selectUserHasBreakerRole",
    method: "get"
  },
  //查询有对应设备权限的用户
  selectUserRole: {
    url: SERVICE.CORE + "user/userOnProjectId",
    method: "get"
  },
  // 设备导出
  deviceExport: {
    url: SERVICE.OPERATE + "oam/offline/export",
    method: "post",
    export: true
  },
  // 工单导出
  workExport: {
    url: SERVICE.OPERATE + "work/export",
    method: "post",
    export: true
  },
  // 设备列表
  queryBreakerList: {
    url: SERVICE.MONITOR + "timingTask/breakerList",
    method: "post",
    export: true
  },
  // 定时任务列表
  queryTaskList: {
    url: SERVICE.MONITOR + "timingTask/taskList",
    method: "post",
    export: true
  },
  // 添加定时任务
  addBreakerFrom: {
    url: SERVICE.MONITOR + "timingTask/add",
    method: "post",
    export: true
  },
  // 修改定时任务
  updateTaskFrom: {
    url: SERVICE.MONITOR + "timingTask/update",
    method: "post",
    export: true
  },
  // 删除定时任务
  delTask: {
    url: SERVICE.MONITOR + "timingTask/delete",
    method: "post",
    export: true
  },
  // 状态
  ableState: {
    url: SERVICE.MONITOR + "timingTask/able",
    method: "post",
    export: true
  },
  // 定时任务详情
  queryDetail: {
    url: SERVICE.MONITOR + "timingTask/detail",
    method: "post",
    export: true
  },
  // 执行记录列表
  queryRecordList: {
    url: SERVICE.MONITOR + "timingTask/recordList",
    method: "post",
    export: true
  },
  //
  addJudge: {
    url: SERVICE.MONITOR + "timingTask/addJudge",
    method: "post",
    export: true
  },
  //
  fiveJudge: {
    url: SERVICE.MONITOR + "timingTask/fiveJudge",
    method: "post",
    export: true
  }
}
export default api
