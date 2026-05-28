<template>
  <el-input ref="input" :value="value" :disabled="disabled" :placeholder="placeholder" :size="size"
            :type="type" class="input-with-unit" @input="handleInput" :maxlength="maxLength">
    <div slot="suffix" class="unit-suffix" ref="unitDom">{{ unit }}</div>
  </el-input>
</template>

<script>
export default {
  name: "InputWithUnit",
  model: {
    prop: "value",
    event: "change"
  },
  props: {
    value: [String, Number],
    unit: String,
    placeholder: String,
    type: {
      type: String,
      default: String
    },
    disabled: Boolean,
    maxLength: {
      type: Number,
      default: 30
    },
    size: {
      type: String,
      default: ""
    },
    decimalPoint: {
      type: Number,
      default: 0
    }
  },
  methods: {
    handleInput(value) {
      if (this.type === "number") {
        let limitValue = (((value || value === 0 || value === "") ? value : this.value)?.slice(0, this.maxLength))
        if (this.decimalPoint && limitValue.indexOf(".") != -1) {
          limitValue = limitValue.slice(0, limitValue.indexOf(".") + this.decimalPoint + 1)
        }
        this.$emit("change", limitValue)
      } else {
        this.$emit("change", value)
      }
    },
    calcInputWidth() {
      const paddingRight = this.$refs.unitDom.clientWidth + 7
      const inputDom = this.$refs.input.$el.getElementsByClassName("el-input__inner")[0]
      inputDom.style.paddingRight = paddingRight + "px"
    }
  },
  watch: {
    unit: {
      immediate: true,
      handler() {
        this.$nextTick(this.calcInputWidth)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.unit-suffix {
  padding-right: 8px;
}
</style>
