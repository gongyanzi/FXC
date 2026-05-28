<template>
  <div class="device-control-wrapper">
    <el-tabs v-model="activeTabRight" @tab-click="handleClick" style="margin-left: 12px;">
      <el-tab-pane v-for="(item,index) in tabRight" :key="index" :label="item.label" :name="item.name"/>
    </el-tabs>
    <div class="device-control-content">
      <control v-if="activeTabRight == 0"></control>
      <timingControl v-if="activeTabRight == 1"></timingControl>
      <controlRecord v-if="activeTabRight == 2"></controlRecord>
    </div>
  </div>
</template>

<script>
import {Tabs, TabPane} from "element-ui"
import control from "./components/control.vue"
import controlRecord from "./components/controlRecord.vue"
import timingControl from "./components/timingControl.vue"

export default {
  name: "RealTimeMonitor",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    control,
    timingControl,
    controlRecord
  },
  data() {
    return {
      activeTabRight: "0",
      tabRight: [
        {
          label: "一键分合",
          name: "0"
        },
        {
          label: "定时控制",
          name: "1"
        }
        // {
        //   label: "控制记录",
        //   name: "2"
        // }
      ]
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
    height: calc(100% - 55px);
  }
}
::v-deep .el-tabs .el-tabs__item {
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  font-size: 18px;
}
</style>
