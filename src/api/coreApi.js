import {SERVICE} from "./serviceHelper"

let api = {
  // 换肤
  modifyTheme: {
    url: SERVICE.CORE + "user/modify/theme",
    method: "post"
  },
  // 查询所有用户
  queryUserListByType: {
    url: SERVICE.CORE + "user/project/queryUserListByType",
    method: "get"
  },
  // 配电结构配置-左侧树
  cateDomainTree: {
    url: SERVICE.CORE + "core/list",
    method: "get"
  },
  // 配电结构树-模糊查询区域
  twoDimensionalFuzzyQueryDomainList: {
    url: SERVICE.CORE + "core/twoDimensionalFuzzyQueryDomainList",
    method: "get"
  },

  //  配电结构树-定位查询多朴树至指定节点
  twoDimensionalLocateTree: {
    url: SERVICE.CORE + "core/twoDimensionalLocateTree",
    method: "get"
  },
  // 项目拓扑树-模糊查询区域
  fuzzyQueryDomainList: {
    url: SERVICE.CORE + "core/fuzzyQueryDomainList",
    method: "get"
  },
  // 项目拓扑树-定位查询多朴树至指定节点
  locateTreeToDomain: {
    url: SERVICE.CORE + "core/locateTree",
    method: "get"
  },
  // 项目拓扑-左侧树懒加载
  listLazy: {
    url: SERVICE.CORE + "core/treeList-lazy",
    method: "get"
  },
  // 配电结构配置-左侧树 查询节点的基本节点信息
  cateDomainTreeNodeData: {
    url: SERVICE.CORE + "core/current/detail",
    method: "get"
  },
  // 配电结构-获取消防 负责人配置
  queryFireContactorConfig: {
    url: SERVICE.CORE + "fireFighting/selectDuty",
    method: "get"
  },
  // 结构树 - 进线柜下设备
  queryTransformerTappingTree: {
    url: SERVICE.CORE + "core/select/tapping/equipments",
    method: "get"
  },
  // 配电结构树-查询到指定区域类型的结构树
  queryDomainTreeByDomainType: {
    url: SERVICE.CORE + "core/tree/domainType",
    method: "get"
  },
  // 配电结构树-查询到指定区域类型的结构树
  queryParentCombineTree: {
    url: SERVICE.CORE + "core/parent/combine/tree",
    method: "get"
  },
  // 配电结构配置-新增节点 类型
  newNodeCategories: {
    url: SERVICE.CORE + "core/category/list",
    method: "get"
  },
  // 配电结构配置-批量新增节点
  batchAddNewNode: {
    url: SERVICE.CORE + "core/node/batch/save",
    method: "post"
  },
  // 配电结构配置-批量新增 获得设备下拉列表
  queryBatchAddEquipments: {
    url: SERVICE.CORE + "core/type/list",
    method: "get"
  },
  // 配电结构树-校验父级连接区域是否合法
  verifyParentCombine: {
    url: SERVICE.CORE + "core/domain/parentCode/verify",
    method: "get"
  },
  // 配电结构配置-编辑节点 获得设备下拉列表
  queryNodeEquipments: {
    url: SERVICE.CORE + "core/equipment/select/list",
    method: "get"
  },
  // 配电结构配置-删除节点
  removeNode: {
    url: SERVICE.CORE + "core/node/remove",
    method: "get"
  },
  // 配电结构配置-获取节点支持的tabs
  queryNodeTabs: {
    url: SERVICE.CORE + "core/domain/tab",
    method: "get"
  },
  // 配电结构配置-获取节点tab支持的系统列表
  queryNodeSystems: {
    url: SERVICE.CORE + "core/domain/tab/system",
    method: "get"
  },
  // 配电结构配置-批量添加设备
  batchAddEquipmentNode: {
    url: SERVICE.CORE + "core/equipment/batch/save",
    method: "post"
  },
  // 配电结构配置-获取节点tab下信息
  queryTabDetail: {
    url: SERVICE.CORE + "core/domain/tab/detail",
    method: "get"
  },
  // 配电结构配置-基础数据 获取能源类型列表
  queryEnergyTypeList: {
    url: SERVICE.CORE + "EnergyProject/list",
    method: "get"
  },
  // 配电结构配置-基础数据 删除能源类型
  deleteEnergyType: {
    url: SERVICE.CORE + "EnergyProject/delete",
    method: "get"
  },
  // 配电结构配置-基础数据 查询能源类型详情
  queryEnergyTypeDetail: {
    url: SERVICE.CORE + "EnergyProject/detail",
    method: "get"
  },
  // 配电结构配置-基础数据 保存能源类型详情
  saveEnergyTypeDetail: {
    url: SERVICE.CORE + "EnergyProject/save",
    method: "post"
  },
  // 配电结构配置-基础数据 批量删除能源类型分项
  batchDeleteEnergySubType: {
    url: SERVICE.CORE + "EnergyProjectSub/deleteBatch",
    method: "get"
  },
  // 基础数据-能源类型 删除负载类别
  batchDeleteLoadCategory: {
    url: SERVICE.CORE + "EnergyProject/deleteLoadCategory",
    method: "get"
  },
  // 配电结构配置-获取节点tab下信息
  queryRoomTypes: {
    url: SERVICE.CORE + "core/node/specify/type/list",
    method: "get"
  },
  // 配电结构配置-设置主备进线
  setDomainIncomingLine: {
    url: SERVICE.CORE + "core/set/line",
    method: "get"
  },
  // 配电结构配置-取消设置主备进线
  removeDomainIncomingLine: {
    url: SERVICE.CORE + "core/cancel/line",
    method: "get"
  },
  // 配电结构配置-编辑节点tab下信息
  saveTabDetail: {
    url: SERVICE.CORE + "core/domain/tab/save",
    method: "post"
  },
  // 检查节点高低压侧是否可用
  voltagecheck: {
    url: SERVICE.CORE + "core/domain/high/lower/voltage/check",
    method: "get"
  },
  // 配电结构配置-查询配电柜下设备信息 分页
  queryPDGBreakers: {
    url: SERVICE.CORE + "PDGCommon/queryPDGBreakerInfo",
    method: "get"
  },
  // 配电结构配置-批量绑定配电柜监测设备
  bindMonitoringBatch: {
    url: SERVICE.CORE + "PDGCommon/bindMonitoringBatch",
    method: "post"
  },
  // 配电结构配置-批量解绑配电柜监测设备
  unbindMonitoringBatch: {
    url: SERVICE.CORE + "PDGCommon/untieMonitoringBatch",
    method: "get"
  },
  // 配电结构配置-查询中压断路器关联的综保设备列表
  queryMidVoltageBreakerMonitors: {
    url: SERVICE.CORE + "core/irp/breaker/relate",
    method: "post"
  },
  // 配电结构配置-断路器 绑定或解绑综保设备
  bindMidVoltageBreakerMonitor: {
    url: SERVICE.CORE + "core/irp/breaker/operate?operateType=0",
    method: "get"
  },
  // 配电结构配置-中压断路器 绑定或解绑综保设备
  unbindMidVoltageBreakerMonitor: {
    url: SERVICE.CORE + "core/irp/breaker/operate?operateType=1",
    method: "get"
  },
  // 配电结构配置-中压断路器 绑定或解绑中压断路器关联控制设备
  bindUnbindMidVoltageBreakerControl: {
    url: SERVICE.CORE + "core/irp/breaker/isControl",
    method: "get"
  },
  // 配电结构配置-查询电机关联的变频器设备列表
  queryDjBreakerMonitors: {
    url: SERVICE.CORE + "core/inverter/breaker/relate",
    method: "post"
  },
  // 配电结构配置-电机 绑定或解绑变频器设备
  bindDjBreakerMonitor: {
    url: SERVICE.CORE + "core/inverter/breaker/operate?operateType=0",
    method: "get"
  },
  // 配电结构配置-电机 绑定或解绑变频器设备
  unbindDjBreakerMonitor: {
    url: SERVICE.CORE + "core/inverter/breaker/operate?operateType=1",
    method: "get"
  },
  // 配电结构配置-电机 绑定或解绑电机关联控制设备
  bindUnbindDjBreakerControl: {
    url: SERVICE.CORE + "core/inverter/breaker/isControl",
    method: "get"
  },
  // 配电结构配置-删除项目房间类型
  removeProjectRoomType: {
    url: SERVICE.CORE + "core/remove/room",
    method: "get"
  },
  // 配电结构配置-删除项目房间类型
  saveProjectRoomType: {
    url: SERVICE.CORE + "core/category/custom/operate",
    method: "post"
  },
  //配电结构-查询能量链接下拉
  energyLink: {
    url: SERVICE.CORE + "core/energyLink",
    method: "post"
  },
  //配电结构-新增能量链接
  addEnergyLink: {
    url: SERVICE.CORE + "core/addEnergyLink",
    method: "post"
  },
  //配电结构-新增能量链接-新
  addEnergyLinkCustom: {
    url: SERVICE.CORE + "core/addEnergyLinkCustom",
    method: "post"
  },
  //配电结构-查询新生成结构
  energyLinkCustom: {
    url: SERVICE.CORE + "core/energyLinkCustom",
    method: "get"
  },
  //配电结构-查询能量链接树
  energyLinkTree: {
    url: SERVICE.CORE + "core/energyLinkTree",
    method: "get"
  },
  //配电结构-查询能量链接树-新
  selectEnergyLinkCustom: {
    url: SERVICE.CORE + "core/selectEnergyLinkCustom",
    method: "get"
  },
  // 字典-查询子项列表 无分页
  queryDictSubList: {
    url: SERVICE.CORE + "system/dict/data/sub/List",
    method: "get"
  },
  // 新字典查询 无分页
  queryDictList: {
    url: SERVICE.CORE + "dict/dictList",
    method: "get"
  },
  // 最大需量采集-查询已绑定的能源设备
  queryBoundDemandBreaker: {
    url: SERVICE.CORE + "demandBind/queryBoundBreaker",
    method: "get"
  },
  // 最大需量采集-查询未绑定的能源设备
  queryUnbindDemandBreaker: {
    url: SERVICE.CORE + "demandBind/queryUnbindBreaker",
    method: "get"
  },
  // 最大需量采集-批量解绑设备
  batchUnbindDemandBreaker: {
    url: SERVICE.CORE + "demandBind/delete",
    method: "get"
  },
  // 最大需量采集-批量绑定设备
  batchBindDemandBreaker: {
    url: SERVICE.CORE + "demandBind/insert",
    method: "post"
  },
  // 能耗采集-查询已绑定的能源设备
  queryBoundEnergyBreaker: {
    url: SERVICE.CORE + "energyBind/queryBoundBreaker",
    method: "get"
  },
  // 能耗采集-查询房间类型节点的房间类型
  queryRoomDomainRoomType: {
    url: SERVICE.CORE + "energyBind/findDomainRoomType",
    method: "get"
  },
  // 能耗采集-查询未绑定的能源设备
  queryUnbindEnergyBreaker: {
    url: SERVICE.CORE + "energyBind/queryUnbindBreaker",
    method: "get"
  },
  // 能耗采集-批量解绑设备
  batchUnbindEnergyBreaker: {
    url: SERVICE.CORE + "energyBind/delete",
    method: "get"
  },
  // 能耗采集-批量绑定设备
  batchBindEnergyBreaker: {
    url: SERVICE.CORE + "energyBind/insert",
    method: "post"
  },
  // 能源管理-查询能源类型
  queryEnergyTypes: {
    url: SERVICE.CORE + "energy/list",
    method: "get"
  },
  // 能源管理-查询项目区域能源分项(负载类型)
  findDomainEnergySubTypes: {
    url: SERVICE.CORE + "EnergyProjectSub/findDomainEnergySub",
    method: "get"
  },
  // 有序用电-查询项目
  findByProjectId: {
    url: SERVICE.CORE + "EnergyProjectSub/findByProjectId",
    method: "get"
  },
  // 能源管理-查询能源类型分项 负载类别
  findEnergySubTypesByEnergyTypeId: {
    url: SERVICE.CORE + "energySub/findByEnergyTypeId",
    method: "get"
  },
  // 获取设备管理页设备列表
  getBreakerManagePageList: {
    url: SERVICE.CORE + "breaker/selectBreakPage",
    method: "get"
  },
  // 获取设备详情页
  selectBreakByCode: {
    url: SERVICE.CORE + "breaker/selectBreakByCode",
    method: "get"
  },
  // 删除设备
  deleteBreaker: {
    url: SERVICE.CORE + "breaker/deleteBreak",
    method: "get"
  },
  // 配电柜类型返回
  breakerLargeTypeMap: {
    url: SERVICE.CORE + "breaker/queryTypeMap",
    method: "get"
  },
  // 新增设备
  addBreaker: {
    url: SERVICE.CORE + "breaker/insert",
    method: "post"
  },
  // 更新设备
  updateBreaker: {
    url: SERVICE.CORE + "breaker/update",
    method: "post"
  },
  // 获取设备大类下设备数量
  getBreakerLargeTypeNum: {
    url: SERVICE.CORE + "breaker/groupBreak",
    method: "get"
  },
  // 设备类别列表，不分页
  getBeakerGroupList: {
    url: SERVICE.CORE + "breaker/groupList",
    method: "get"
  },
  // 设备大类列表，不分页
  getBeakerLargeTypeList: {
    url: SERVICE.CORE + "breaker/typeList",
    method: "POST"
  },
  // 设备大类子系统列表
  typeSystems: {
    url: SERVICE.CORE + "breaker/breaker/type/systems",
    method: "get"
  },
  // 设备大类列表，不分页
  getBeakerLargeTypeList2: {
    url: SERVICE.CORE + "breaker/typeList2",
    method: "POST"
  },
  // 网关地址大类
  getGatewayTypeList: {
    url: SERVICE.CORE + "breaker/gatewayTypeList",
    method: "get"
  },
  // 单线图
  queryOneLineDiagram: {
    url: SERVICE.CORE + "project/queryOneLineDiagram",
    method: "get"
  },
  // 配置参数
  queryConfigureParameters: {
    url: SERVICE.CORE + "breakerParam/queryConfigureParameters",
    method: "get"
  },
  // 设备从网关获取参数值
  queryDataCenterCodeValue: {
    url: SERVICE.CORE + "breakerParam/queryDataCenterCodeValue",
    method: "get"
  },
  // 修改设备配置参数
  updateConfigureParameters: {
    url: SERVICE.CORE + "breakerParam/updateConfigureParameters",
    method: "post"
  },
  // 项目配置-项目列表
  queryProjectListPage: {
    url: SERVICE.CORE + "project/list",
    method: "get"
  },
  // 项目配置-修改项目负责人
  modifyProjectDutyUser: {
    url: SERVICE.CORE + "project/modifyDutyUser",
    method: "post"
  },
  // 项目配置-启用、禁用项目
  switchProjectStatus: {
    url: SERVICE.CORE + "project/able",
    method: "get"
  },
  // 项目配置-修改控制密码
  modifyControlPwd: {
    url: SERVICE.CORE + "project/modifyControlPwd",
    method: "post"
  },
  // 项目配置-打点
  modifyLatitudeAndLongitude: {
    url: SERVICE.CORE + "project/modifyLatitudeAndLongitude",
    method: "post"
  },
  // 项目配置-编辑
  updateProjectInfo: {
    url: SERVICE.CORE + "project/update",
    method: "post"
  },
  // 项目配置-区域层级
  categoryDown: {
    url: SERVICE.CORE + "domainCategory/categoryDown",
    method: "get"
  },
  // 项目配置-新增
  addProject: {
    url: SERVICE.CORE + "project/save",
    method: "post"
  },
  // 获取用户对应卡片-项目详情
  cardList: {
    url: SERVICE.CORE + "cards/cardList",
    method: "post"
  },
  // 初始卡片
  initialCards: {
    url: SERVICE.CORE + "cards/initialCards",
    method: "post"
  },
  // 卡片自定义保存
  customCards: {
    url: SERVICE.CORE + "cards/customCards",
    method: "post"
  },
  //
  // 字典卡片分类
  getBusType: {
    url: SERVICE.CORE + "cards/getBusType",
    method: "get"
  },
  // 集团首页中间地图list
  projectMaplist: {
    url: SERVICE.CORE + "project/point/list",
    method: "get"
  },
  // 卡片头部类型
  cardsEnergyType: {
    url: SERVICE.CORE + "cards/getEnergyType",
    method: "get"
  },
  // 查询网关设备信息
  queryDevicelnfo: {
    url: SERVICE.CORE + "breaker/device/queryDeviceInfo",
    method: "get"
  },
  // 集团首页-卡片能源类型
  getCenterCardEnergyTypes: {
    url: SERVICE.CORE + "cards/compare/getEnergyType",
    method: "get"
  },
  //查询设备大类的能源类型
  getBeakerLargeTypeEnergyList: {
    url: SERVICE.CORE + "breaker/energyList",
    method: "get"
  },
  //设备批量导入
  importBreakerInfo: {
    url: SERVICE.CORE + "breaker/import-breakerInfo",
    method: "post",
    form: true
  },
  //设备批量导入校验
  checkImportBreakerInfo: {
    url: SERVICE.CORE + "breaker/free/check-import-breakerInfo",
    method: "post"
  },
  //设备导入模板 下载
  exportBreakerInfoTemplate: {
    url: SERVICE.CORE + "breaker/free/export-breakerInfo-template",
    method: "get"
  },
  //获取环境监测树
  getDomainEnvTree: {
    url: SERVICE.CORE + "core/domain/env/tree",
    method: "get"
  },
  // 获取用户启用的项目列表
  getUserEnabledProjects: {
    url: SERVICE.CORE + "user/sys/selectUserProjectList",
    method: "get"
  },
  // 获取有序用电左侧树
  getCoreDemandConfigDeviceList: {
    url: SERVICE.CORE + "coreDemandConfig/device/list",
    method: "post"
  },
  // 获取有序用电节点设备列表
  getCoreDemandConfigDeviceDetailList: {
    url: SERVICE.CORE + "coreDemandConfig/deviceDetail/list",
    method: "post"
  },
  // 获取有序用电新增
  getCoreDemandConfigInsert: {
    url: SERVICE.CORE + "coreDemandConfig/insert",
    method: "post"
  },
  // 获取有序用电详情
  getCoreDemandConfigQueryById: {
    url: SERVICE.CORE + "coreDemandConfig/queryById",
    method: "get"
  },
  // 有序用电启用禁用
  getCoreDemandConfigUpdateStatus: {
    url: SERVICE.CORE + "coreDemandConfig/updateStatus",
    method: "post"
  },
  // 有序用电筛选设备列表
  getCoreDemandConfigDeviceFilterList: {
    url: SERVICE.CORE + "coreDemandConfig/deviceFilter/list",
    method: "post"
  },
  // 单线图类型查询
  diagramDict: {
    url: SERVICE.CORE + "diagram/dict",
    method: "get"
  },
  // 根据项目Id以及类型查询所有单线图列表
  diagramListall: {
    url: SERVICE.CORE + "diagram/list/all",
    method: "get"
  },
  // 根据类型查询项目根节点以及所有配电室列表
  diagramListDomain: {
    url: SERVICE.CORE + "diagram/domain/list",
    method: "get"
  },
  // 自动生成单线图
  diagramBatchSave: {
    url: SERVICE.CORE + "diagram/batch/save",
    method: "post"
  },
  // 新增单线图
  diagramDiySave: {
    url: SERVICE.CORE + "diagram/save",
    method: "post"
  },
  // 删除单线图
  diagramRemove: {
    url: SERVICE.CORE + "diagram/remove",
    method: "get"
  },
  //  充电桩用能绑定管理批量解绑
  batchUnbindCharging: {
    url: SERVICE.CORE + "chargeEnergyBind/delete",
    method: "get"
  },
  //  充电桩用能绑定管理批量绑
  batchBindCharging: {
    url: SERVICE.CORE + "chargeEnergyBind/insert",
    method: "post"
  },
  //  充电桩查询已绑定的能源设备
  queryBoundBreakerCharging: {
    url: SERVICE.CORE + "chargeEnergyBind/queryBoundBreaker",
    method: "get"
  },
  //  充电桩查询未绑定的能源设备
  queryUnbindBreakerCharging: {
    url: SERVICE.CORE + "/chargeEnergyBind/queryUnbindBreaker",
    method: "get"
  },

  //  储能用能绑定管理批量解绑
  batchUnbindStorage: {
    url: SERVICE.CORE + "storage/delete",
    method: "get"
  },
  //  储能用能绑定管理批量绑
  batchBindStorage: {
    url: SERVICE.CORE + "storage/insert",
    method: "post"
  },
  //  储能查询已绑定的能源设备
  queryBoundBreakerStorage: {
    url: SERVICE.CORE + "storage/queryBoundBreaker",
    method: "get"
  },
  //  储能查询未绑定的能源设备
  queryUnbindBreakerStorage: {
    url: SERVICE.CORE + "storage/queryUnbindBreaker",
    method: "get"
  },
  // 一级设备，变压器拓扑树
  queryByqDomainTree: {
    url: SERVICE.CORE + "storage/byqDomainTree",
    method: "get"
  },
  //  字典详情
  dictById: {
    url: SERVICE.CORE + "/system/dict/data/dictById",
    method: "get"
  },
  // 按照回路获取树结构
  getLoopTree: {
    url: SERVICE.CORE + "core/domain/tree/v1.1/hl",
    method: "get"
  },
  // 能量连接设置
  combineCode: {
    url: SERVICE.CORE + "core/modify/parent/child/combineCode",
    method: "post"
  },
  // 按照回路获取树结构
  childNodes: {
    url: SERVICE.CORE + "core/domain/hl/for/available/childNodes",
    method: "get"
  },
  //设备拓扑树
  getCoreBreakerList: {
    url: SERVICE.CORE + "core/breaker/list",
    method: "get"
  },
  //获取区域节点详情
  getCoreNodeDetail: {
    url: SERVICE.CORE + "core/node/detail",
    method: "get"
  },
  //获取设备故障列表
  findPageOamFault: {
    url: SERVICE.CORE + "assetController/findPageOamFault",
    method: "get"
  },
  //获取设备预警列表
  findBreakerWarning: {
    url: SERVICE.CORE + "assetController/findBreakerWarning",
    method: "get"
  },
  //获取设备工单列表
  findBreakerWork: {
    url: SERVICE.CORE + "assetController/findBreakerWork",
    method: "get"
  },
  //获取设备资产文档列表
  findBreakerAnnex: {
    url: SERVICE.CORE + "assetController/findBreakerAnnex",
    method: "get"
  },
  //获取设备节点详情
  getFoundationInfo: {
    url: SERVICE.CORE + "assetController/getFoundationInfo",
    method: "get"
  },
  //获取设备健康状态
  getHealthInfo: {
    url: SERVICE.CORE + "assetController/getHealthInfo",
    method: "get"
  },
  //获取变频器设备操作类型
  getEventLogBreakerInstructType: {
    url: SERVICE.CORE + "eventLog/breakerInstructType",
    method: "post"
  },
  //获取变频器设备操作记录
  getEventLogBreakerInstructRecord: {
    url: SERVICE.CORE + "eventLog/breakerInstructRecord",
    method: "get"
  },
  //获取变频器设备点位信息
  getBreakerBPQPointInfo: {
    url: SERVICE.CORE + "breaker/BPQPointInfo",
    method: "get"
  },
  // 电价设置
  // 获取用电地址
  getElectricityAddress: {
    url: SERVICE.CORE + "project/detail",
    method: "get"
  },
  // 修改密码
  ChangePassword: {
    url: SERVICE.CORE + "user/changePassword",
    method: "post"
  },
  // 获取控制策略树
  getSelectControlsDomainList: {
    url: SERVICE.CORE + "core/selectControlsDomainList",
    method: "get"
  },
  // 储能结构树
  getStorageTreeList: {
    url: SERVICE.CORE + "storage/tree/list",
    method: "post"
  },
  importLevelTree: {
    url: SERVICE.CORE + "fireFighting/import",
    method: "post"
  },
  downloadLevelTreeImportTemplate: {
    url: SERVICE.CORE + "fireFighting/export",
    method: "post"
  },
  loadTimingControlTreeLazy: {
    url: SERVICE.CORE + "timing/tree-lazy",
    method: "get"
  },
  timingControlLazySearch: {
    url: SERVICE.CORE + "timing/fuzzyQueryDomainList",
    method: "get"
  },
  timingControlLocateTree: {
    url: SERVICE.CORE + "timing/locateTree",
    method: "get"
  },
  installation: {
    url: SERVICE.CORE + "installation/company/list",
    method: "post"
  },
  installationAdd: {
    url: SERVICE.CORE + "installation/company/add",
    method: "post"
  },
  installationUpdate: {
    url: SERVICE.CORE + "installation/company/update",
    method: "post"
  },
  installationAll: {
    url: SERVICE.CORE + "installation/company/all",
    method: "post"
  }
}

export default api
