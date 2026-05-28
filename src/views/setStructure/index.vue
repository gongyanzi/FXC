<template>
  <div class="project-structure">
    <div class="structure-header">
      <el-tabs v-model="activeTab" :before-leave="beforeTabChange">
        <el-tab-pane label="项目层级" name="structure"/>
<!--        <el-tab-pane label="能量连接设置" name="connect"/>-->
        <el-tab-pane label="基础数据" name="basicData"/>
      </el-tabs>
    </div>
    <project-level v-if="activeTab === 'structure'"/>
    <basic-data v-if="activeTab === 'basicData'"/>
    <projectEnergyConnection v-if="activeTab === 'connect'" ref="energyConnect"/>
  </div>
</template>

<script>
import {TabPane, Tabs} from "element-ui"
import ProjectLevel from "./projectLevel"
import BasicData from "./basicData/basicData"
import projectEnergyConnection from "./projectEnergyConnection/index.vue"
import {mapGetters} from "vuex"

export default {
  name: "index",
  components: {
    BasicData,
    elTabs: Tabs,
    elTabPane: TabPane,
    ProjectLevel,
    projectEnergyConnection
  },
  data() {
    return {
      activeTab: "structure",
      activeSystemType: "all",
      routerLeaveTimeout: null
    }
  },
  computed: {
    ...mapGetters("login", ["getToken"])
  },
  methods: {
    beforeTabChange(activeName) {
      if (this.$refs.energyConnect) {
        this.$refs.energyConnect.confirmToLeave().then(() => this.activeTab = activeName)
        return false
      } else {
        return true
      }
    },
    changeSystemType(type) {
      this.activeSystemType = type
    },
    confirmToChangeProject() {
      if (this.$refs.energyConnect) {
        return this.$refs.energyConnect.confirmToLeave()
      } else {
        return Promise.resolve()
      }
    }
  },
  destroyed() {
    this.routerLeaveTimeout && clearTimeout(this.routerLeaveTimeout)
  },
  beforeRouteLeave(to, from, next) {
    if (this.getToken && this.$refs.energyConnect) {
      this.routerLeaveTimeout && clearTimeout(this.routerLeaveTimeout)
      this.routerLeaveTimeout = setTimeout(() => {
        this.$refs.energyConnect.confirmToLeave()
          .then(next)
          .catch(() => next(new Error("EnergyConnectNotSaved")))
          .finally(() => this.routerLeaveTimeout && clearTimeout(this.routerLeaveTimeout))
      }, 200)
    } else {
      next()
    }
  }
}
</script>

<style scoped lang="less">
.project-structure {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.structure-header {
  display: flex;
  align-items: center;
  padding: 0 24px;
  border-bottom: 1px solid var(--border);
  justify-content: space-between;
  background: var(--background1stLvContainer);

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

  .system-types-wrapper {
    display: flex;

    .system-type {
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      color: var(--fontColorRegular);
      background: var(--infoBtnColor);
      border-radius: 8px;
      height: 32px;
      width: 32px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per);
      }

      & + .system-type {
        margin-left: 16px;
      }

      &.active {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per);
      }

      .system-icon {
        width: 16px;
        height: 16px;
      }
    }
  }
}
</style>
