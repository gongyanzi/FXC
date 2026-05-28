<template>
  <div class="info-layout">
    <div class="info-content scrollWarrp">
      <slot/>
    </div>
    <div class="info-footer">
      <el-button type="primary" @click="handleSubmit" :loading="isSaving">保存</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: "infoLayout",
  data() {
    return {
      isSaving: false
    }
  },
  methods: {
    handleSubmit() {
      this.isSaving = true
      this.$emit("submit", this.handleSubmitFinish)
    },
    handleSubmitFinish() {
      this.isSaving = false
    }
  }
}
</script>

<style scoped lang="less">
.info-layout {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 0 32px 32px;

  .info-content {
    overflow: auto;
    padding-right: 32px;

    /deep/ .el-form {
      width: 975px;

      .field-group {

        .el-form-item {
          width: 66.6%;
          flex-shrink: 0;
          display: inline-block;
        }

        &.inline {
          .el-form-item {
            width: 33.3%;
            flex-shrink: 0;
            display: inline-block;
          }
        }

        span.title {
          font-size: 18px;
          font-weight: bold;
          color: var(--fontColorTitle);
          line-height: 18px;
          margin-bottom: 24px;
          margin-top: 16px;
          display: block;
        }

        .el-form-item {

          & > .el-form-item__content > div:not(.el-col) {
            width: 100%;
          }

          &:has(.el-form-item) {
            margin-bottom: 0;
          }
        }
      }
    }
  }

  .info-footer {
    margin-top: 14px;
  }
}
</style>
