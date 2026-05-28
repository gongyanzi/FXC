<template>
  <div class="rightLayout">
    <div class="Ltop">
      <slot name="Ltop"></slot>
    </div>
    <div class="Lbot">
      <slot name="Lbot"></slot>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {}
  }
}
</script>
<style lang="less" scoped>

.rightLayout {
  width: 100%;
  height: 100%;
  background: var(--backgroundWhole);
  display: flex;
  flex-direction: column;

  .Ltop {
    display: flex;
    flex: 1;
    overflow: hidden;
    margin-bottom: 16px;
  }

  .Lbot {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
}
</style>
