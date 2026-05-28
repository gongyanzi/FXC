<template>
  <div class="rightLayout">
    <div class="Rtop">
      <div class="topContent">
        <slot name="Rcontent"></slot>
      </div>
    </div>
    <div class="Rbot">
      <slot name="Rbot"></slot>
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
  // display: flex;
  flex-direction: column;
  overflow-y: scroll;

  .Rtop {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;

    .topContent{
      flex: 1;
    }

    .tLeft {
      width: 400px;
    }

    .tRight {
      width: calc(100% - 416px);
    }
  }

  .Rbot {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
}
.rightLayout::-webkit-scrollbar {
  display: none;
}
</style>
