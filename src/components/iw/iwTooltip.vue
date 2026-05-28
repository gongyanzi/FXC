<template>
  <el-tooltip :placement="placement" :effect="effect" :content="content" class="iw-tooltip" ref="tooltip"
              :disabled="!isOverflow">
    <div ref="content" @mouseenter="handleMouseEnter">
      <slot/>
    </div>
  </el-tooltip>
</template>

<script>
import {Tooltip} from "element-ui"

export default {
  name: "iwTooltip",
  components: {
    elTooltip: Tooltip
  },
  props: {
    content: String,
    effect: String,
    placement: String
  },
  data() {
    return {
      isOverflow: false,
      isCalculated: false
    }
  },
  methods: {
    calcIsOverflow() {
      const contentNode = this.$refs.tooltip?.$el.children?.[0]
      const {width: tooltipWidth, height: tooltipHeight} = this.$refs.tooltip.$el.getBoundingClientRect()
      if (!this.isCalculated) {
        const isWidthOverflow = tooltipWidth <= this.$refs.content?.scrollWidth
            && contentNode?.getBoundingClientRect?.()?.width > tooltipWidth
        const isHeightOverflow = tooltipHeight < (this.$refs.content?.scrollHeight - 10)
        this.isOverflow = isWidthOverflow || isHeightOverflow
        this.isCalculated = true
      }
    },
    handleMouseEnter() {
      this.calcIsOverflow()
    }
  },
  watch: {
    content: {
      immediate: true,
      handler() {
        this.isCalculated = false
      }
    }
  }
}
</script>


<style scoped lang="less">
.iw-tooltip {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
