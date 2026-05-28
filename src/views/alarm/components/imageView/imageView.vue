<template>
  <div>
    <el-image-viewer ref="imageViewer" style="z-index:3000" :on-close="closeViewer" :url-list="urlList"/>
  </div>
</template>
<script>
import ElImageViewer from "element-ui/packages/image/src/image-viewer"

export default {
  name: "imageView",
  components: {ElImageViewer},
  methods: {
    closeViewer() {
      // 右上方关闭按钮销毁该组件
      document.body.removeChild(document.getElementsByClassName("el-image-viewer__wrapper")[0])
    }
  }
}
</script>
<style scoped lang="less">
::v-deep .el-image-viewer__close {
  color: white;
}
</style>
