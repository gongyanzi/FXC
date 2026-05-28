<template>
  <el-dialog :title="title" :append-to-body="appendToBody" @close="handleClose"
             :close-on-click-modal="closeOnClickModal" :show-close="showClose"
             :visible="visible" :destroy-on-close="destroyOnClose" :width="width">

    <template slot="title">
      <slot name="title"/>
    </template>
    <slot></slot>
    <template slot="footer">
      <slot name="footer"/>
    </template>
  </el-dialog>
</template>

<script>
import {Dialog} from "element-ui"

export default {
  name: "iwModal",
  props: {
    title: String,
    visible: Boolean,
    appendToBody: Boolean,
    destroyOnClose: Boolean,
    width: String,
    showClose: {
      type: Boolean,
      default: true
    },
    closeOnClickModal: Boolean
  },
  components: {
    elDialog: Dialog
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .el-dialog {
  border-radius: 24px !important;
  max-height: 80%;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .el-dialog__header {
    margin: 0;
    padding: 16px;
    text-align: start;

    .el-dialog__title, .el-dialog__headerbtn {
      font-size: 18px !important;
      font-weight: bold;
      color: var(--fontColorTitle) !important;
      line-height: 18px;
    }
  }

  .el-dialog__body {
    padding: 24px;
    overflow: auto !important;

  }

  .el-dialog__body::-webkit-scrollbar {
    /*滚动条整体样式*/
    width: 4px;
    /*高宽分别对应横竖滚动条的尺寸*/
    height: 4px;
  }

  .el-dialog__body::-webkit-scrollbar-thumb {
    /*滚动条里面小方块*/
    border-radius: 8px;
    -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
    background: rgba(0, 0, 0, 0.2);
  }

  .el-dialog__body::-webkit-scrollbar-track {
    /*滚动条里面轨道*/
    -webkit-box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.2);
    border-radius: 0;
    background: rgba(0, 0, 0, 0.1);
  }

  .el-dialog__footer {
    padding: 24px;
    border-top: none;
    margin: 0;
  }
}
</style>
