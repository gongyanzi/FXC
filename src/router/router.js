let router = [
  {
    path: "/home",
    redirect: "/homePage",
    component: () => import("components/common/Home.vue"),
    children: [
      {
        path: "/monitor/ele/quality",
        name: "assetsQuality",
        component: () => import("view/quality/electricQuality.vue"),
        meta: {title: "电能质量"}
      },
      {
        path: "/monitor/ele/control",
        name: "assetsControl",
        component: () => import("view/deviceControl/deviceControl.vue"),
        meta: {title: "设备控制"}
      },
      {
        path: "/monitor/ele/monitoring",
        name: "realTimeMonitor",
        component: () => import("view/equipmentMonitor/index.vue"),
        meta: {title: "设备监测"}
      },
      {
        path: "/monitor/ele/structure-singleEdit",
        name: "singleEdit",
        component: () => import("view/singleLine/singleEdit.vue"),
        meta: {title: "编辑器"}
      },
      {
        path: "/monitor/ele/structure",
        name: "distributionTree",
        component: () => import("view/distributeStructure/index.vue"),
        meta: {title: "配电结构"}
      },
      {
        path: "/energy/analysis/trends",
        name: "analysisTrend",
        component: () => import("view/energyStatistics/analysisTime.vue"),
        meta: {title: "趋势分析"}
      },
      {
        path: "/energy/statistics/comprehensive",
        name: "compreEnergy",
        component: () => import("view/energyStatistics/compreEnergy.vue"),
        meta: {
          title: "综合用能"
        }
      },
      {
        path: "/energy/analysis/itemize",
        name: "itemizeEnergy",
        component: () => import("view/energyStatistics/itemizeEnergy.vue"),
        meta: {
          title: "分项用能"
        }
      },
      {
        path: "/energy/analysis/costManagement",
        name: "costManagement",
        component: () => import("view/costManagement/index.vue"),
        meta: {title: "费用管理"}
      },
      {
        path: "/energy/analysis/flow",
        name: "flowEnergy",
        component: () => import("view/energyMag/flowEnergy.vue"),
        meta: {title: "能源流向"}
      },
      {
        path: "/energy/analysis/daypartingEnergy",
        component: () => import("view/energyStatistics/daypartingEnergy"),
        name: "timeEnergy",
        meta: {title: "分时段用电"}
      },
      {
        path: "/repairMag/repairList",
        name: "repairMag",
        component: () => import("view/eventTicket/index.vue"),
        meta: {
          title: "报警工单",
          keepAlive: true
        }
      },
      {
        path: "/repairMag/repairList-warningDetail",
        name: "warningDetail",
        component: () => import("view/eventTicket/components/warningDetail.vue"),
        meta: {title: "报警工单详情"}
      },
      {
        path: "/faultMag-warningDetail",
        name: "warningDetail",
        component: () => import("view/eventTicket/components/warningDetail.vue"),
        meta: {title: "告警详情"}
      },
      {
        path: "/faultMag",
        name: "faultMag",
        component: () => import("view/eventManagement/alarm/errorWarningRecords.vue"),
        meta: {title: "故障告警"}
      },
      {
        path: "/faultMag/offLineMag",
        name: "offLineMag",
        component: () => import("view/eventManagement/communicateAbnormal/index.vue"),
        meta: {title: "设备离线"}
      },
      {
        path: "/faultMag/dangerEvent",
        name: "dangerEvent",
        component: () => import("view/alarm/dangerEvent.vue"),
        meta: {title: "危险用电报警"}
      },
      {
        path: "/monitor/ele/environment",
        name: "environment",
        component: () => import("view/environment/environment.vue"),
        meta: {
          title: "环境监测"
        }
      },
      {
        path: "/assetManagement",
        name: "assetManagement",
        component: () => import("view/assetManagement/index.vue"),
        meta: {
          title: "设备资产"
        }
      },
      {
        path: "/homeMonitor",
        name: "homeMonitor",
        component: () => import("view/homeMonitor/index.vue"),
        meta: {
          title: "项目首页"
        }
      },
      {
        path: "/equipment",
        name: "equipment",
        component: () => import("view/projectConfig/equipmentManage/index.vue"),
        meta: {
          title: "设备管理"
        }
      },
      {
        path: "/powerManagement",
        name: "powerManagement",
        component: () => import("view/powerManagement/index.vue"),
        meta: {
          title: "电能管理"
        }
      },
      {
        path: "/equipment-equipmentDetails",
        name: "equipmentDetails",
        component: () => import("view/equipment/equipmentDetails.vue"),
        meta: {title: "设备详情"}
      },
      {
        path: "/treeMag",
        name: "treeMag",
        component: () => import("view/projectConfig/projectTopology/index.vue"),
        meta: {
          title: "项目拓扑",
          watchProjectChange: true
        }
      },
      {
        path: "/userMag",
        name: "userMag",
        component: () => import("view/authorityMag/userMag.vue"),
        meta: {
          title: "人员管理"
        }
      },
      {
        path: "/roleMag",
        name: "roleMag",
        component: () => import("view/authorityMag/roleMag.vue"),
        meta: {
          title: "角色管理"
        }
      },
      {
        path: "/projectUser",
        name: "projectUser",
        component: () => import("view/authorityMag/projectUser.vue"),
        meta: {
          title: "用户管理"
        }
      },
      {
        path: "/installCompanyManage",
        name: "installCompanyManage",
        component: () => import("view/installCompanyManage/index.vue"),
        meta: {title: "安装公司管理"}
      },
      {
        path: "/permission",
        name: "permission",
        component: () => import("view/permission/index.vue"),
        meta: {
          title: "菜单管理"
        }
      },
      {
        path: "/companyInfo",
        name: "companyInfo",
        component: () => import("view/companyInfo/index.vue"),
        meta: {
          title: "企业信息"
        }
      }, {
        path: "/personal",
        name: "personal",
        component: () => import("view/personal/index.vue"),
        meta: {
          title: "个人中心"
        }
      },
      {
        path: "/exportAll",
        name: "exportAll",
        component: () => import("view/exportAll/index.vue"),
        meta: {
          title: "导出"
        }
      },
      {
        path: "/stationSet",
        name: "stationSet",
        component: () => import("view/stationSet/stationSet.vue"),
        meta: {
          title: "项目配置"
        }
      },
      {
        path: "/dictManage",
        name: "dictManage",
        component: () => import("view/dictManage/index.vue"),
        meta: {
          title: "字典管理"
        }
      },
      {
        path: "/stationMap",
        name: "stationMap",
        component: () => import("view/stationSet/stationMap.vue"),
        meta: {
          title: "项目打点"
        }
      },
      {
        path: "/thresholdStrategy",
        name: "thresholdStrategy",
        component: () => import("view/eventManagement/thresholdStrategy/thresholdStrategy.vue"),
        meta: {
          title: "设备告警"
        }
      },
      {
        path: "/thresholdStrategy-create",
        name: "thresholdStrategy-create",
        component: () => import("view/eventManagement/thresholdStrategy/thresholdCreate.vue"),
        meta: {
          title: "阈值编辑"
        }
      },
      {
        path: "/energyUnitPrice",
        name: "energyUnitPrice",
        component: () => import("view/electricPrice/index.vue"),
        meta: {
          title: "能源单价"
        }
      },
      {
        path: "/logMag",
        name: "logMag",
        component: () => import("view/authorityMag/logMag.vue"),
        meta: {
          title: "登录日志"
        }
      },
      {
        path: "/operationMag",
        name: "operationMag",
        component: () => import("view/authorityMag/operationMag.vue"),
        meta: {
          title: "操作日志"
        }
      },
      {
        path: "/stayTuned",
        name: "stayTuned",
        component: () => import("view/others/stayTuned.vue"),
        meta: {
          title: "敬请期待"
        }
      },
      {
        path: "/noPermission",
        name: "noPermission",
        component: () => import("view/others/noPermission.vue"),
        meta: {
          title: "暂无权限"
        }
      },

      {
        path: "/operation/repairMag/scheduling",
        name: "scheduling",
        component: () => import("view/operationScheduling/index.vue"),
        meta: {title: "运维排班"}
      },
      {
        path: "/operation/faultList/strategy",
        name: "strategy",
        component: () => import("view/others/stayTuned.vue"),
        meta: {title: "报警策略"}
      },
      {
        path: "/eventMag/telemetry",
        name: "history",
        component: () => import("view/history/telemetry.vue"),
        meta: {title: "遥测越限"}
      },
      {
        path: "/eventMag/remoteSignal",
        name: "history",
        component: () => import("view/historyRecord/conjugationRecord/index.vue"),
        meta: {title: "变位记录"}
      },
      {
        path: "/eventMag",
        name: "eventMag",
        component: () => import("view/historyRecord/controlRecord/index.vue"),
        meta: {title: "控制记录"}
      },
      {
        path: "/eventMag/history",
        name: "history",
        component: () => import("view/historyRecord/historyParams/index.vue")
      },
      {
        path: "/report/tables",
        name: "tables",
        component: () => import("view/reportTables/index.vue"),
        meta: {title: "报表"}
      },
      {
        path: "/report/forms",
        name: "inform",
        component: () => import("view/report/index.vue"),
        meta: {title: "报告"}
      },
      {
        path: "/report-Detail",
        name: "reportDetail",
        component: () => import("view/reportForms/components/reportDetail.vue"),
        meta: {title: "报告详情"}
      },
      {
        path: "/assets/management",
        name: "assetsManagement",
        component: () => import("view/assets/assetsManagement"),
        meta: {title: "资产管理"}
      },
      {
        path: "/openCloseStrategy",
        name: "openCloseStrategy",
        component: () => import("view/openCloseStrategy/openCloseStrategy.vue"),
        meta: {title: "分合策略"}
      },
      {
        path: "/electricEnergy",
        name: "electricEnergy",
        component: () => import("view/electricEnergy/index.vue"),
        meta: {
          title: "电能管理"
        }
      }
    ]
  },
  {
    path: "/homeCenter",
    name: "homeCenter",
    component: () => import("view/homeCenter/index.vue")
  },
  {
    path: "/",
    name: "login",
    component: () => import("view/login/index.vue")
  },
  {
    path: "/password",
    name: "password",
    component: () => import("view/password/password.vue")
  },
  {
    path: "/center",
    name: "center",
    component: () => import("view/center/index.vue")
  },
  {
    path: "/centerSet",
    name: "centerSet",
    component: () => import("view/centerSet/centerSet.vue"),
    meta: {
      title: "首页配置"
    }
  },
  {
    path: "*",
    redirect: "/homeCenter"
  }
]

export default router
