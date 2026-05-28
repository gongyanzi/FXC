<template>
  <div class="iw-input-number" :class="{focus: isFocus}">
    <el-input-number :value="value" label="描述文字" controls-position="right" @change="handleChange" @focus="onFocus"
                     @blur="onBlur" :size="size" :max="max" :min="min"/>
    <span class="unit" v-if="unit">{{ unit }}</span>
  </div>
</template>

<script>
export default {
  name: "iwInputNumber",
  model: {
    prop: "value",
    event: "change"
  },
  props: {
    value: Number,
    unit: String,
    step: Number,
    size: String,
    max: Number,
    min: Number
  },
  data() {
    return {
      isFocus: false
    }
  },
  methods: {
    handleChange(currentValue) {
      this.$emit("change", currentValue)
    },
    onFocus() {
      this.isFocus = true
    },
    onBlur() {
      this.isFocus = false
    }
  }
}
</script>

<style scoped lang="less">
.iw-input-number {
  display: inline-flex;
  border: 1px solid var(--border);
  border-radius: 4px;

  &.focus {
    border-color: var(--themeColor);
  }

  /deep/ .el-input-number {

    .el-input-number__increase, .el-input-number__decrease {
      border: none;
      width: fit-content;
      right: 0;
      padding: 1px;
      background: none;
      display: flex;
      flex-direction: column;
      justify-content: center;

      &.is-disabled i:before {
        color: var(--fontColorDisabled)
      }

      i {
        background: var(--backgroundWhole);
        height: 14px;
        width: 14px;
      }

      &.el-input-number__increase {
        top: 0;
      }

      .el-icon-arrow-up {
        &:before {
          content: "\E78F";
        }
      }

      .el-icon-arrow-down {
        &:before {
          content: "\E790";
        }
      }
    }

    .el-input__inner {
      border: none !important;
    }
  }

  .unit {
    color: var(--fontColorSecondary);
    font-size: 14px;
    line-height: 14px;
    padding: 0 13px;
    background: var(--backgroundWhole);
    border-left: 1px solid var(--border);
    border-radius: 0px 4px 4px 0px;
    display: inline-flex;
    align-items: center;
  }
}
</style>
