<template>
  <el-drawer :visible="visible" :show-close="false" :title="title" :wrapperClosable="false" :size="size" @close="handleClose">
    <template slot="title">
      <div class="iwDrawerTitle">
        {{ title }}
        <span class="drawer-close-btn" @click.stop="closeDrawer">×</span>
      </div>
      
      <slot name="header"></slot>
    </template>
    <div class="iw-drawer-body">
      <slot/>
    </div>
    <div class="iw-drawer-footer">
      <slot name="footer"/>
    </div>
  </el-drawer>
</template>

<script>
import {Drawer} from "element-ui"

export default {
  name: "iwDrawer",
  components: {
    elDrawer: Drawer
  },
  props: {
    direction: String,
    title: String,
    visible: Boolean,
    size: [Number, String]
  },
  methods: {
    closeDrawer() {
      this.handleClose()
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    }
  }
}
</script>

<style scoped lang="less">
.iwDrawerTitle{
  display: flex;
  justify-content: space-between;
  .drawer-close-btn {
    color: var(--fontColorTitle);
    font-size: 24px;
    cursor: pointer;
    font-weight: 100;
  }
}
/deep/ .el-drawer {
  overflow: visible;
  border-radius: 8px 0 0 8px;

  .el-drawer__header {
    font-size: 18px;
    font-weight: 600;
    height: 67px;
    line-height: 18px;
    padding: 0 24px;
    margin: 0;
    border-bottom: 1px solid var(--border);
  }

  .el-drawer__body {
    display: flex;
    flex-direction: column;
  }

  .iw-drawer-body {
    flex: 1;
    padding: 12px 24px;
    // height: 100%;
    overflow: auto !important;
    display: flex;
    flex-direction: column;
  }

  .iw-drawer-body::-webkit-scrollbar {
    /*滚动条整体样式*/
    width: 4px;
    /*高宽分别对应横竖滚动条的尺寸*/
    height: 4px;
  }

  .iw-drawer-body::-webkit-scrollbar-thumb {
    /*滚动条里面小方块*/
    border-radius: 8px;
    -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
    background: rgba(0, 0, 0, 0.2);
  }

  .iw-drawer-body::-webkit-scrollbar-track {
    /*滚动条里面轨道*/
    -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
    border-radius: 0;
    background: rgba(0, 0, 0, 0.1);
  }

  .iw-drawer-footer {
    padding: 0 24px 16px 24px !important;
    text-align: right;
    flex-shrink: 0;
  }
}
</style>
