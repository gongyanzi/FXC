<template>
  <svg :class="svgClass" aria-hidden="true" class="iw-svg">
    <use :xlink:href="iconName" />
  </svg>
</template>
<script>
export default {
  name: "SvgIcon",
  props: {
    iconClass: { // src/components/icons 中svg图片的名字,如：tree1
      type: String,
      default: ""
    },
    className: { // svg组件的类名，用以改变svg样式
      type: String,
      default: ""
    }
  },
  computed: {
    iconName () {
      return `#icon-${this.iconClass}`
    },
    svgClass () {
      if (this.className) {
        return "svg-icon " + this.className
      } else {
        return "svg-icon"
      }
    }
  }
}
</script>

<style scoped lang="less">
.iw-svg {
  display: inline-flex;
  align-items: center;
  flex-direction: row;
}
</style>
