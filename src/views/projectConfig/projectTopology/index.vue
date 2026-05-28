<template>
  <div class="projectTopology">
    <div class="topLeft">
      <el-tabs v-model="activeTab">
        <template>
          <el-tab-pane
            :label="item.label"
            v-for="item in typesTotal"
            :key="item.label"
            :name="item.name"
          ></el-tab-pane>
        </template>
      </el-tabs>
    </div>
    <!-- 项目层级 -->
    <WarrpTempZY v-if="activeTab == '1'">
      <template slot="left">
        <TreeChart
          @changeAsset="handleNodeClick"
          :current-node="currentNode"
          class="level-tree"
          ref="tree"
        />
      </template>
      <template slot="right">
        <tables :currentNode="currentNode" />
      </template>
    </WarrpTempZY>
    <!-- 基本信息 -->
    <div class="tabContent" v-if="activeTab == '2'">
      <baseInfo />
    </div>
    <!-- 扩展信息 -->
    <div class="tabContent" v-if="activeTab == '3'">
      <extendInfo />
    </div>
    <!-- 责任人管理 -->
    <div class="tabContent" v-if="activeTab == '4'">
      <responsibleManagement />
    </div>
  </div>
</template>

<script>
import {TabPane, Tabs} from "element-ui"
import TreeChart from "./components/projectHierarchy/TreeChart"
import tables from "./components/projectHierarchy/tables.vue"
import responsibleManagement from "./components/responsibleManagement/index.vue"
import baseInfo from "./components/baseInfo/index.vue"
import extendInfo from "./components/extendInfo/index.vue"
export default {
  name: "RealTimeMonitor",
  components: {
    extendInfo,
    baseInfo,
    responsibleManagement,
    tables,
    TreeChart,
    elTabs: Tabs,
    elTabPane: TabPane
  },
  data() {
    return {
      currentNode: {},
      activeTab: "1",
      lazy: false,
      typesTotal: [
        {
          label: "项目层级",
          name: "1"
        },
        {
          label: "基本信息",
          name: "2"
        },
        {
          label: "扩展信息",
          name: "3"
        },
        {
          label: "责任人管理",
          name: "4"
        }
      ]
    }
  },
  computed: {},
  mounted() {},
  methods: {
    handleNodeClick(data) {
      this.currentNode = data || {}
    }
  }
}
</script>

<style lang="less" scoped>
.projectTopology {
  height: 100%;
  overflow: hidden;
  .topLeft {
    padding: 0 16px;
    display: flex;
    margin-bottom: 8px;
  }
  .tabContent{
    height: calc(100% - 58px);
    overflow: hidden;
    border-radius: 24px;
  }
  /deep/.warrpZY {
    height: calc(100% - 58px);
    background: transparent !important;
    .iw-collapse{
      overflow: visible;
    }
  }
  /deep/ .el-tabs {
    .el-tabs__header {
      margin-bottom: 0;
    }

    .el-tabs__active-bar {
      height: 3px !important;
    }

    .el-tabs__item {
      font-size: 16px;
      line-height: 48px;
      height: 48px;
    }
  }
}
</style>
