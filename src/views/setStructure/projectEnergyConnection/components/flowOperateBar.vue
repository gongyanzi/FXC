<template>
  <div class="flow-operate-bar">
    <el-tooltip effect="dark" :content="item.name" placement="top" v-for="item in operations" :key="item.action">
      <div @click="handleClick(item)" :class="['icon-container', item.disabled && 'disabled']" >
        <svg-icon :icon-class="item.icon" class-name="operate-icon"/>
      </div>
    </el-tooltip>
  </div>
</template>

<script>
import {Tooltip} from "element-ui"

export default {
  name: "flowOperateBar",
  components: {
    elTooltip: Tooltip
  },
  props: {
    currentNode: {},
    undoAble: Boolean,
    redoAble: Boolean
  },
  computed: {
    operations() {
      const hasCurrentNode = !!this.currentNode
      return [
        {name: "撤销", action: "undo", icon: "energy-connect-revoke-node", disabled: !this.undoAble},
        {name: "恢复", action: "redo", icon: "energy-connect-recover-node", disabled: !this.redoAble},
        {name: "添加子节点", action: "add-child", icon: "energy-connect-add-node", disabled: !hasCurrentNode},
        {name: "清空画布", action: "clear-flow", icon: "energy-connect-clear"},
        {name: "删除当前节点", action: "remove-node", icon: "energy-connect-remove-node", disabled: !hasCurrentNode},
        {
          name: "删除当前节点及其子节点",
          action: "remove-node-with-kids",
          icon: "energy-connect-remove-node-kids",
          disabled: !hasCurrentNode
        },
        {name: "美化", action: "beautify", icon: "energy-connect-beautify"},
        {name: "保存", action: "save-flow", icon: "energy-connect-save"}
      ]
    }
  },
  methods: {
    handleClick(operate) {
      console.log(this.currentNode)
      if (!operate.disabled) {
        this.$emit(operate.action, this.currentNode)
      }
    }
  }
}
</script>

<style scoped lang="less">
.flow-operate-bar {
  display: flex;
  width: fit-content;
  height: 56px;
  background: var(--background1stLvContainer);
  box-shadow: 0 0 12px 0 var(--boxShadow);
  align-items: center;
  padding: 0 16px;

  .icon-container {
    width: 24px;
    height: 24px;
    cursor: pointer;
    color: var(--fontColorRegular);
    opacity: .85;
    flex-shrink: 0;

    &:hover {
      color: var(--themeColor);
    }

    &:not(:last-of-type) {
      margin-right: 24px;
    }

    &.disabled {
      cursor: not-allowed;
      color: var(--fontColorDisabled);
    }
  }

  .operate-icon {
    width: 100%;
    height: 100%;
  }
}
</style>
