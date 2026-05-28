<template>
  <div class="power-monitor">
    <div class="power-monitor-title">
      <div>
        <slot name="topLeft"></slot>
      </div>
      <div class="suspend-right">
        <slot name="topRight"></slot>
      </div>
    </div>
    <div class="bot-content">
      <slot name="content"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: "indexTem",
  components: {},
  data() {
    return {}
  },
  methods: {}
}
</script>

<style lang="less" scoped>
.power-monitor {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &-title {
    height: 48px;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--background1stLvContainer);
    padding: 0px 16px 0 32px;
    border-bottom: 1px solid var(--border);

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
  }

  .button-spec {
    color: var(--fontColorTitle);
  }
}

.suspend-right {
  display: flex;
  justify-content: flex-end;
  box-sizing: border-box;
  padding: 8px 0;
}

.suspend2 {
  padding: 6px 16px;
  line-height: 14px;
  font-size: 14px;
  color: var(--fontColorRegular);
  cursor: pointer;
  font-weight: bold;
  box-sizing: border-box;
  &+.suspend2{
    margin-left: 10px;
  }
}

.actives {
  border-radius: 8px;
  border: 1px solid var(--themeColorAlpha10Per);
  background: var(--themeColorAlpha10Per);
  color: var(--themeColor);
}

.bot-content {
  flex: 1;
  width: 100%;
  overflow: hidden;
}
</style>
