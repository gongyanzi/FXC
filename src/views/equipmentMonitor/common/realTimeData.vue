<template>
  <div class="parameter-container scrollWarrp" 
    :style="{ height: realTimeList?.length <= 12 ? 'calc(100% - 150px)' : 'calc(100% - 80px)'}">
    <div class="parameter-item" v-for="(item, index) in realTimeList" :key="index" 
      :style="{ marginRight: (index + 1) % 6 === 0 ? '0' : '20px' }">
      <el-tooltip v-tipsDisplay placement="bottom">
        <div style="max-width:480px" v-html="item.value" slot="content"/>
          <div class="value">{{ item.value }}</div>
      </el-tooltip>
      <el-tooltip v-tipsDisplay placement="bottom">
        <div style="max-width:480px" v-html="item.name+item.unit" slot="content"/>
          <div class="label">{{ item.name }}({{ item.unit }})</div>
      </el-tooltip>
    </div>
  </div>
</template>

<script>
import {Tooltip} from "element-ui"
export default {
  name: "realTimeData",
  props: {
    realTimeList: Array
  },
  components: {
    elTooltip: Tooltip
  }
}
</script>

<style scoped lang="less">
.parameter-container {
  // height: calc(100% - 80px);
  display: flex;
  flex-wrap: wrap;
  overflow-y: scroll;
  .parameter-item {
    height: 40px;
    width: 15%;
    margin-bottom: 24px;
    border-right: 1px solid var(--border);
    &:nth-child(6n) {
      border-right: none;
    }
    &:last-child {
      border-right: none !important; // !important 确保覆盖其他规则
    }
  }
  .value {
    font-size: 16px;
    font-weight: 500;
    margin-bottom: 4px;
    color: var(--fontColorTitle);
    cursor: pointer;
    max-width: 140px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .label {
    font-size: 14px;
    color: var(--fontColorSecondary);
    cursor: pointer;
    max-width: 140px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
