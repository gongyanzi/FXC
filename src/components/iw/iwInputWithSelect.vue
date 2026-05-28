<template>
  <el-input :placeholder="inputPlaceholder"  class="input-with-select" :suffix-icon="suffixIcon" :clearable="clearable"
            :prefix-icon="prefixIcon" :value="value?.input" @input="onInput" :size="size" :maxlength="maxLength">
    <el-select :value="value?.select" :slot="selectPos" :placeholder="selectPlaceholder" @change="onSelect"
               :size="size" :clearable="clearable" filterable :popper-class="popperClass" :disabled="selectDisabled"
               :popper-append-to-body="popperAppendToBody">
      <el-option v-for="option in options" :key="option.value" :label="option.label" :value="option.value">
      </el-option>
    </el-select>
  </el-input>
</template>

<script>
import {trim} from "lodash"

export default {
  name: "iwInputWithSelect",
  props: {
    value: {}, // {input: '', select: ''}
    options: Array, // [{value: '01', label: '塑壳'}]
    inputPlaceholder: String,
    selectPlaceholder: {
      type: String,
      default: "请选择"
    },
    size: String,
    clearable: Boolean,
    suffixIcon: {
      type: String,
      default: "el-icon-search"
    },
    prefixIcon: String,
    maxLength: {
      type: Number,
      default: 30
    },
    popperClass: String,
    selectDisabled: Boolean,
    popperAppendToBody: {
      type: Boolean,
      default: () => true
    },
    selectPos: {
      type: String,
      default: "prepend"
    } // prepend, append
  },
  model: {
    prop: "value",
    event: "change"
  },
  methods: {
    onInput(value) {
      this.$emit("change", {...this.value, input: trim(value)})
    },
    onSelect(value) {
      this.$emit("change", {...this.value, select: value})
    }
  }
}
</script>

<style scoped lang="less">
.input-with-select {
  border-radius: 8px;
  border: 1px solid var(--border);
  width: 320px;

  /deep/ .el-input__inner {
    border: none !important;
  }

  /deep/ .el-input-group__prepend, /deep/ .el-input-group__append {
    border: none !important;
    position: relative;
    padding: 0;
    background: transparent;

    &.el-input-group__prepend {
      .el-select::after {
        right: 0;
      }

      .el-select {
        .el-input__inner {
          padding: 0 30px 0 15px !important;
        }
      }
    }

    &.el-input-group__append {
      input {
        text-align: end;
      }
    }

    .el-select {
      background: transparent !important;
      border-radius: 4px;
      margin: 0;
      left: 0;
      right: 0;
      top: 0;
      width: 120px;

      &::after {
        content: '';
        width: 1px;
        background: var(--border);
        position: absolute;
        top: 0;
        bottom: 0;
        height: 60%;
        margin: auto;
      }
    }
  }
}

</style>
