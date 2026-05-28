<template>
  <div>
    <div class="top_title">
      <div class="tTit">{{ titles }} <span>{{ unit }}</span></div>
      <div class="oper" v-show="showTool" :class="{'not-display': hiddenOperation}">
        <el-button class="monitor" @click="amplifys" v-if="amplify">
          <svg-icon icon-class="fullScreen" class-name="operIcon"/>
        </el-button>
        <el-button class="monitor"  @click="downloadCanvasImg" v-if="downLoad">
          <svg-icon icon-class="export2" class-name="operIcon"/>
        </el-button>
        <div class="el-icon-warning" v-if="propmptS" @mouseover="mouseOvers"
             @mouseout="mouseOuts"></div>
        <!-- <div class="prompt" v-if="propmptS" @mouseover="refShow=true;$emit('mouseShow',refShow)"
          @mouseout="refShow=false;$emit('mouseShow',refShow)">!</div> -->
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
    },
    amplify: {
      type: Boolean,
      default: true
    },
    downLoad: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      showTool: true,
      hiddenOperation: false
    }
  },
  components: {
    elDialog: Dialog
  },
  methods: {
    downloadCanvasImg() {
      this.hiddenOperation = true
      setTimeout(()=>{
        this.$emit("onDownload", "下载")
        this.hiddenOperation = false
      }, 500)
    },
    amplifys(){
      this.dialogVisible = true
      this.$emit("amplifys", "drawChart")
    },
    mouseOvers(){
      this.$emit("mouseShow", true)
    },
    mouseOuts(){
      this.$emit("mouseShow", false)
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
    align-items: center;
    opacity: 1;
    transition: opacity 0.5s;
    &.not-display {
      opacity: 0;
      transition: opacity 0.5s;
    }
    .monitor{
      width: 30px;
      height: 30px;
      border-radius: 4px;
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
    }
    .operIcon {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .el-icon-warning {
      font-size: 18px;
      color: var(--promptBackground20);
      margin: -1px 0 0 16px;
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
