<template>
  <div>
    <div class="top_title">
      <div class="tTit">{{ titles }} <span>{{ unit }}</span></div>
      <div class="oper">
        <div @click="dialogVisible=true;$emit('amplifys','drawChart')">
          <svg-icon icon-class="fullScreen" class-name="operIcon"/>
        </div>
        <div @click="downloadCanvasImg">
          <svg-icon icon-class="export2" class-name="operIcon"/>
        </div>
        <div class="prompt" v-if="propmptS" @mouseover="refShow=true;$emit('mouseShow',refShow)"
             @mouseout="refShow=false;$emit('mouseShow',refShow)">!
        </div>
      </div>
    </div>
    <!-- 放大 -->
    <el-dialog :visible.sync="dialogVisible" width="900px" append-to-body>
      <slot name="amplify"></slot>
    </el-dialog>
  </div>

</template>
<script>
import {Dialog} from "element-ui"

export default {
  props: {
    titles: String,
    unit: String,
    propmptS: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dialogVisible: false
    }
  },
  components: {
    elDialog: Dialog
  },
  methods: {
    downloadCanvasImg() {
      this.$emit("onDownload", "下载")
    }
  }
}
</script>
<style lang="less" scoped>
.top_title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  line-height: 18px;
  height: 18px;

  .tTit {
    font-size: 18px;
    line-height: 18px;
    font-weight: bold;
    color: var(--fontColorTitle);

    span {
      color: var(--fontColorSecondary);
      font-size: 14px;
      font-weight: 100;
      // margin-left: 16px;
    }
  }

  .oper {
    display: flex;

    .operIcon {
      width: 16px;
      height: 16px;
      margin-left: 24px;
      cursor: pointer;
    }

    .prompt {
      width: 16px;
      height: 16px;
      border-radius: 8px;
      margin-left: 24px;
      background: var(--promptBackground20);
      color: var(--background1stLvContainer);
      text-align: center;
      cursor: pointer;
    }
  }
}

/deep/ .el-dialog__header {
  padding: 23px 20px;
}
</style>
