<template>
  <index-tem :tabRight="tabRight" class="tabRight">
    <template slot="topRight">
      <div class="suspend2" :class="activeTabRight==index?'actives':''" v-for="(item,index) in tabRight" :key="index"
           @click="toggle(index)">{{ item }}
      </div>
    </template>
    <template slot="content">
      <control v-if="activeTabRight==0"></control>
      <timing-control v-if="activeTabRight==1"></timing-control>
      <controlRecord v-if="activeTabRight==2"></controlRecord>
    </template>
  </index-tem>
</template>

<script>
import control from "./control.vue"
import controlRecord from "./controlRecord.vue"
import indexTem from "../assets/indexTem.vue"
import timingControl from "./timingControl.vue"

export default {
  name: "RealTimeMonitor",
  components: {
    indexTem,
    control,
    timingControl,
    controlRecord
  },
  data() {
    return {
      activeTabRight: 0,
      tabRight: [
        "一键分合",
        "定时控制",
        // "场景控制",
        "控制记录"
      ]
    }
  },
  mounted() {
    this.activeTabRight = this.$route.query.active || 0
  },
  methods: {
    toggle(str) {
      this.activeTabRight = str
    },
    handleClick(val) {
      console.log(val)
    }

  }
}
</script>

<style lang="less" scoped>
.tabRight{
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.real-time-monitor-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.assets-tree {
  width: 330px;
  box-sizing: border-box;
  height: 100%;
  flex-shrink: 0;
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0 20px 0 20px;

  .name-wrapper {
    display: flex;
    align-items: center;
  }

  .asset-name {
    font-size: 20px;
    font-weight: bold;
    margin-right: 20px;
    max-width: 400px;
  }

  /deep/ .el-tabs__header {
    margin-bottom: 0;

    .el-tabs__active-bar {
      display: none !important;
    }

    .el-tabs__item {
      height: 60px;
      line-height: 60px;
      color: var(--fontColorRegular);
      font-size: 14px;

      &.is-disabled {
        color: var(--fontColorDisabled) !important;
        cursor: not-allowed;
      }
    }

    .el-tabs__nav-wrap::after {
      display: none;
    }
  }
}

.real-time-monitor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
  margin: 16px;
  border-radius: 8px;
}

.scrollWarrp {
  overflow: auto;
  width: 100%;
  flex: 1;
}

.nomenu {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  background: var(--background1stLvContainer);
}
</style>
