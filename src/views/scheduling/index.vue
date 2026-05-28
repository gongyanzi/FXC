<template>
  <div class="schedule-container scrollWarrp">
    <div class="header">
      <div class="header_left">
        <classSetting v-if="activeTab == 'tab1'" @classChange="updateClasses"/>
      </div>
      <div class="header_right">
        <el-button class="header_right_box" @click="activeTab = 'tab1'" :class="{ active: activeTab === 'tab1' }">
          月排班
        </el-button>
        <el-button class="header_right_box" @click="activeTab = 'tab2'" :class="{ active: activeTab === 'tab2' }">
          运维小组
        </el-button>
      </div>
    </div>
    <div class="line"></div>
    <scheduTable v-if="activeTab === 'tab1'" :classes="classes"/>
    <operationList v-if="activeTab === 'tab2'"></operationList>
  </div>
</template>

<script>
import scheduTable from "./components/scheduTable"
import operationList from "./components/operationList"
import classSetting from "./components/classSetting"
import {cloneDeep} from "lodash"
export default {
  name: "scheduling",
  data() {
    return {
      // 初始化日期数组
      activeTab: "tab1",
      classes: []
    }
  },
  components: {
    scheduTable,
    classSetting,
    operationList
  },
  methods: {
    updateClasses(classes) {
      this.classes = cloneDeep(classes)
    }
  }
}
</script>

<style scoped lang="less">
.schedule-container {
  width: auto;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin: 16px;
  padding: 16px;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  border: solid 1px var(--border);

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    .header_right {
      display: flex;

      .header_right_box {
        color: var(--fontColorRegular);
        background: var(--backgroundWhole);
        border: 1px solid var(--backgroundWhole) !important;
      }
      .header_right_box:hover {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per) !important;
      }
      .header_right_box.active {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per) !important;
      }
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background: var(--border);
  }

  .calendar {
    border: 1px solid var(--border);
    border-collapse: collapse;
  }

  .calendar td {
    border: 1px solid var(--border);
  }

  .calendar th {
    border: 1px solid var(--border);
  }
}</style>
