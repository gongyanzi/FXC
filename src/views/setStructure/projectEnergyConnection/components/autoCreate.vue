<template>
  <div class="auto-create-bar">
    <el-button type="primary" class="autoBtn" @click="handleClick" :disabled="disabled">
      <svg-icon icon-class="auto-create" class-name="operate-icon"></svg-icon>自动生成
    </el-button>
    <div class="createStep">
      <svg-icon icon-class="auto-create-step1" class-name="step-icon operate-icon"></svg-icon>从[配电室/区域]导入配电室关联关系
      <svg-icon icon-class="auto-create-step2" class-name="step-icon line-icon"></svg-icon>
      <svg-icon icon-class="auto-create-step3" class-name="step-icon operate-icon"></svg-icon>
      连接生成配电室拓扑结构
    </div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"

export default {
  name: "flowOperateBar",
  methods: {
    handleClick() {
      if (!this.disabled) {
        this.$emit("handleAutoCreate", {nodes: this.nodes, edges: this.edges})
      }
    }
  },
  computed: {
    ...mapGetters("energyConnect", ["assetsTree"]),
    disabled() {
      return !this.assetsTree?.length
    }
  }

}
</script>

<style scoped lang="less">
.auto-create-bar {
  display: flex;
  width: 640px;
  height: 56px;
  background: var(--background1stLvContainer);
  box-shadow: 0 0 12px 0 var(--boxShadow);
  align-items: center;
  justify-content: space-between;
  border-radius: 24px;
  padding-right: 16px;
  .autoBtn{
    width: 128px;
    height: 48px;
    border-radius: 24px;
  }
  .createStep{
    display: flex;
    align-items: center;
    font-size: 14px;
    color:var(--fontColorRegular);
  }
  .icon-container {
    width: 24px;
    height: 24px;
    cursor: pointer;
    color: var(--fontColorRegular);
    opacity: .85;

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
    width: 16px;
    height: 16px;
    margin-right: 8px;
  }
  .step-icon{
    color: var(--themeColor);
  }
  .line-icon{
    width: 33px;
    margin-right: 8px;
    height: 4px;
  }
}
</style>
