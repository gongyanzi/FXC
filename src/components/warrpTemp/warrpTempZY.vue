<template>
  <div class="warrpZY">
    <iw-tree-collapse>
      <div class="left">
        <slot name="left"></slot>
      </div>
    </iw-tree-collapse>
    <div class="right scrollWarrp">
      <slot name="right"></slot>
    </div>
  </div>
</template>
<script>
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"

export default {
  components: {
    IwTreeCollapse
  }
}
</script>
<style lang="less" scoped>
.warrpZY {
  overflow: hidden;
  height: 100%;
  background: var(--backgroundWhole);
  display:flex;

  .iw-collapse {
    width: 300px;
    flex-shrink: 0;
    border-radius: 24px;
    overflow: hidden;
  }

  .left {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--background1stLvContainer);
    // border: 1px solid var(--border);
    box-sizing: border-box;
    border-radius: 24px;
    overflow: hidden;
  }

  .right {
    width: 100%;
    overflow: hidden;
    // border: 1px solid var(--border);
    margin: 0 16px;
    box-sizing: border-box;
    border-radius: 24px;
    background: var(--background1stLvContainer);
    display: flex;
    flex-direction: column;
  }
}
</style>
