<template>
    <div class="warrpZY">
      <div class="waleft scrollWarrp">
        <slot name="left"></slot>
      </div>
      <div class="right scrollWarrp">
        <slot name="right"></slot>
      </div>
    </div>
  </template>
<script>
export default {}
</script>
  <style lang="less" scoped>
  .warrpZY {
    overflow: hidden;
    width: 100%;
    height: 100%;
    background: var(--backgroundWhole);
    display:flex;
  
    .waleft {
      width: 420px;
      margin: 16px;
      border-radius: 8px;
      border: 1px solid var(--border);
      box-sizing: border-box;
      overflow: auto;
      background: var(--background1stLvContainer);
      border-right: 1px solid var(--border);
      flex-shrink: 0;
      box-sizing: border-box;
    }
  
    .right {
      flex: 1;
      overflow: hidden;
      padding-bottom: 16px;
      border: 1px solid var(--border);
      margin: 16px;
      margin-left: 0;
      box-sizing: border-box;
      border-radius: 8px;
      background: var(--background1stLvContainer);
      display: flex;
      flex-direction: column;
    }
  }
  </style>
  
