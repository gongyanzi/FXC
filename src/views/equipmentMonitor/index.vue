<template>
  <div class="device-control-wrapper">
    <!-- <el-tabs v-model="activeTabRight" @tab-click="handleClick" style="margin-left: 12px;">
      <el-tab-pane v-for="(item,index) in tabRight" :key="index" :label="item.label" :name="item.name"/>
    </el-tabs> -->
    <div class="device-control-content">
      <monitorContainer v-if="activeTabRight == 0"></monitorContainer>
    </div>
  </div>
</template>

<script>
// import {Tabs, TabPane} from "element-ui"
import monitorContainer from "./monitorContainer.vue"

export default {
  name: "RealTimeMonitor",
  components: {
    // elTabs: Tabs,
    // elTabPane: TabPane,
    monitorContainer
  },
  data() {
    return {
      activeTabRight: "0"
      // tabRight: [
      //   {
      //     label: "拓扑架构",
      //     name: "0"
      //   },
      //   {
      //     label: "消防安全",  
      //     name: "1"
      //   },
      //   {
      //     label: "宿舍管理",
      //     name: "2"
      //   }
      // ]
    }
  },
  mounted() {
    this.activeTabRight = this.$route.query.active || "0"
  },
  methods: {
    handleClick({name}) {
      this.activeTabRight = name
    }
  }
}
</script>

<style lang="less" scoped>
.device-control-wrapper {
  width: 100%;
  height: 100%;

  .device-control-content{
    width: 100%;
    // height: calc(100% - 47px);
    height: 100%;
  }
}
::v-deep .el-tabs .el-tabs__item {
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  font-size: 18px;
}
</style>
