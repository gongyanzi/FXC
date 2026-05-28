<template>
  <div class="project-level">
    <iw-tree-collapse class="tree-collapse">
      <level-tree @clickNode="handleNodeClick" :current-node="currentNode" class="level-tree" ref="tree"/>
    </iw-tree-collapse>

    <div class="right-container">
      <el-tabs class="tabs" v-model="activeTab" type="card" v-if="tabs.length">
        <el-tab-pane v-for="tab in tabs" :label="tab.dictValue" :name="tab.dictKey" :key="tab.dictKey"/>
      </el-tabs>

      <span v-else class="no-data">暂无数据</span>

      <!--      基本信息-->
      <template v-if="activeTab === '1'">
        <component v-bind:is="basicInfoComponent" :tab-value="activeTab" :domain="currentNode"
                   :key="currentNode.domainCode"
                   :current-system="currentSystem" @saveSuccess="updateTreeNode(currentNode.domainCode)"/>
      </template>

      <!--      扩展信息-->
      <template v-if="activeTab === '2'">
        <component v-bind:is="extendInfoComponent" :systems="nodeSystems" :current-system="currentSystem"
                   @changeSystem="handleSystemChange" :domain="currentNode" :tab-value="activeTab"
                   @saveSuccess="updateTreeNode(currentNode.domainCode)" :key="currentNode.domainCode"/>
      </template>

      <!--      数据采集-->
      <template v-if="activeTab === '3'">
        <data-collection :domain="currentNode" :key="currentNode.domainCode"/>
      </template>

      <!--能量连接设置-项目-->
      <template v-if="activeTab === '4'">
        <project-energy-connection :domain="currentNode"  :key="currentNode.domainCode"/>
      </template>
      <template v-if="activeTab === '10000'">
        <energyConnection :tab-value="activeTab" :domain="currentNode" :key="currentNode.domainCode" 
        :current-system="currentSystem" :current-node-dom="currentNodeDoms"/>
      </template>

      <!--      监测设备-->
      <monitoring-equipment v-if="activeTab === '5'" :domain="currentNode" :key="currentNode.domainCode"/>
    </div>
  </div>
</template>

<script>
import api from "api"
import {TabPane, Tabs} from "element-ui"
import http from "http"
import {find, get} from "lodash"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "utils/constants"
import levelTree from "../common/tree/commonSet/TreeChart"
import BuildingBasicInfo from "./basicInfo/buildingBasicInfo"
import DistributionRoomBasicInfo from "./basicInfo/distributionRoomBasicInfo"
import EquipmentBasicInfo from "./basicInfo/equipmentBasicInfo"
import FloorBasicInfo from "./basicInfo/floorBasicInfo"
import LoopBasicInfo from "./basicInfo/loopBasicInfo"
import ProjectBasicInfo from "./basicInfo/projectBasicInfo"
import RoomBasicInfo from "./basicInfo/roomBasicInfo"
import TransformerBasicInfo from "./basicInfo/transformerBasicInfo"
import ProjectExtendInfo from "./extendInfo/projectExtendInfo"
import MonitoringEquipment from "view/setStructure/monitoringEquipment/monitoringEquipment"
import IwTreeCollapse from "components/iw/iwTreeCollapse"
import DataCollection from "view/setStructure/dataCollection/dataCollection"
import energyConnection from "./energyConnection/index"
import projectEnergyConnection from "./projectEnergyConnection/index"

import {isProject} from "utils/breakers"
import DownTownBasicInfo from "view/setStructure/basicInfo/downTownBasicInfo.vue"

export default {
  name: "projectLevel",
  components: {
    levelTree,
    elTabs: Tabs,
    elTabPane: TabPane,
    ProjectBasicInfo,
    BuildingBasicInfo,
    FloorBasicInfo,
    DownTownBasicInfo,
    DistributionRoomBasicInfo,
    RoomBasicInfo,
    LoopBasicInfo,
    TransformerBasicInfo,
    EquipmentBasicInfo,
    ProjectExtendInfo,
    MonitoringEquipment,
    IwTreeCollapse,
    DataCollection,
    energyConnection,
    projectEnergyConnection
  },
  data() {
    return {
      currentNode: {},
      currentNodeDoms: {},
      type: "",
      activeTab: "",
      tabs: [],
      basicInfoMap: {
        [DOMAIN_CATEGORY.PROJECT.category]: "ProjectBasicInfo",
        [DOMAIN_CATEGORY.BUILDING.category]: "BuildingBasicInfo",
        [DOMAIN_CATEGORY.FLOOR.category]: "FloorBasicInfo",
        [DOMAIN_CATEGORY.DOWN_TOWN.category]: "DownTownBasicInfo",
        [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.category]: "DistributionRoomBasicInfo",
        [DOMAIN_CATEGORY.ROOM.category]: "RoomBasicInfo",
        [DOMAIN_CATEGORY.EQUIPMENT.category]: "EquipmentBasicInfo",
        [EQUIPMENT_TYPE.LOOP.type]: "LoopBasicInfo",
        [EQUIPMENT_TYPE.TRANSFORMER.type]: "TransformerBasicInfo"
      },
      extendInfoMap: {
        [DOMAIN_CATEGORY.PROJECT.category]: "ProjectExtendInfo"
      },
      nodeSystems: [],
      currentSystem: {},
      projectDomainCode: ""
    }
  },
  computed: {
    basicInfoComponent() {
      return this.basicInfoMap[this.currentNode.domainType] || this.basicInfoMap[this.currentNode.domainCategory]
    },
    extendInfoComponent() {
      return this.extendInfoMap[this.currentNode.domainType] || this.extendInfoMap[this.currentNode.domainCategory]
    },
    currentNodeDom() {
      return this.$refs?.tree?.getNodeDom?.(this.currentNode.domainCode)
    }
  },
  methods: {
    handleSystemChange(system) {
      this.currentSystem = system
    },
    handleNodeClick(data) {
      this.currentNode = data || {}
      if (isProject(data?.domainType)) {
        this.projectDomainCode = data.domainCode
      }
      this.loadNodeSystems(this.currentNode.domainCode)
    },
    loadNodeSystems(domainCode) {
      if (this.activeTab > 0 && isProject(this.currentNode.domainType) && !this.nodeSystems.length) {
        http(api.queryNodeSystems, {domainCode, tabValue: this.activeTab})
          .then(res => this.nodeSystems = res || [])
          .catch(() => this.nodeSystems = [])
          .finally(() => this.currentSystem = this.nodeSystems[0] || {})
      }
    },
    updateTreeNode(nodeKey) {
      this.$refs.tree.updateTreeNode(nodeKey)
    },
    loadNodeTabs() {
      http(api.queryNodeTabs, {domainCode: this.currentNode.domainCode})
        .then(res => this.tabs = res || [])
        .catch(() => this.tabs = [])
        .finally(() => {
          if (!find(this.tabs, ["dictKey", this.activeTab])) {
            this.activeTab = get(this.tabs, "[0].dictKey")
          }
        })
    }
  },
  watch: {
    currentNode(newV, oldV) {
      if (newV.domainCode !== oldV.domainCode) {
        this.loadNodeTabs()
      }
      this.currentNodeDoms = this.$refs?.tree?.getNodeDom?.(newV)
    },
    activeTab() {
      this.loadNodeSystems(this.currentNode.domainCode)
    }
  }
}
</script>

<style scoped lang="less">
.project-level {
  display: flex;
  height: 100%;
  overflow: hidden;
  background: var(--backgroundWhole);

  .tree-collapse {
    width: 340px;
    flex-shrink: 0;
  }

  .level-tree {
    background: var(--background1stLvContainer);
    border-right: 1px solid var(--border);
    width: 100%;
    box-sizing: border-box;
  }

  .right-container {
    margin: 16px;
    background: var(--background1stLvContainer);
    width: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 8px;
    border: 1px solid var(--border);
    position: relative; // 显示loading，不能删除

    .tabs {
      margin-left: 4px;

      /deep/ .el-tabs__header {
        height: 48px;
      }

      /deep/ .el-tabs__item {
        padding: 0 28px !important;
        font-size: 16px;

        &:not(.is-active) {
          color: var(--fontColorTitle) !important;
        }
      }
    }
  }
}

.no-data {
  color: var(--fontColorSecondary);
  font-size: 16px;
  margin: auto;
}
</style>
