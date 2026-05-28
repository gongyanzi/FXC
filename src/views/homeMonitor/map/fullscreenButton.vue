<template>
  <el-button type="text" class="fullscreen-button" @click="handleClick">
    <svg-icon :icon-class="isFullscreen ? 'fullScreen-exit' : 'fullScreen'" class-name="icon"/>
  </el-button>
</template>

<script>
import bus from "components/common/bus"

export default {
  name: "fullscreenButton",
  data() {
    return {
      isFullscreen: false
    }
  },
  mounted() {
    window.addEventListener("resize", this.handleWindowResize)
  },
  methods: {
    handleWindowResize() {
      if (this.isFullscreen && !(document.mozFullScreen || document.fullScreen || document.webkitIsFullScreen ||
          document.webkitRequestFullScreen || document.mozRequestFullScreen || document.msFullscreenEnabled)) {
        this.isFullscreen = false
        this.$emit("changeScreenMode", this.isFullscreen)
      }
    },
    handleClick() {
      if (this.isFullscreen) {
        this.exitFullscreen()
      } else {
        this.fullscreenMap()
      }
      this.$emit("changeScreenMode", this.isFullscreen)
      bus.$emit("isScreen", this.isFullscreen)  //点击发送数据
    },
    fullscreenMap() {
      const container = this.$parent.$refs.container
      this.isFullscreen = true
      if (container?.requestFullscreen) {
        container.requestFullscreen()
      } else if (container?.webkitRequestFullScreen) {
        container.webkitRequestFullScreen()
      } else if (container?.mozRequestFullScreen) {
        container.mozRequestFullScreen()
      } else if (container?.msRequestFullscreen) {
        container.msRequestFullscreen()
      } else {
        this.isFullscreen = false
      }
    },
    exitFullscreen() {
      this.isFullscreen = false
      if (document?.exitFullscreen) {
        document.exitFullscreen()
      } else if (document?.webkitCancelFullScreen) {
        document.webkitCancelFullScreen()
      } else if (document?.mozCancelFullScreen) {
        document.mozCancelFullScreen()
      } else if (document?.msExitFullscreen) {
        document.msExitFullscreen()
      } else {
        this.isFullscreen = true
      }
    }
  }
}
</script>

<style scoped lang="less">
.fullscreen-button {
  background: var(--background1stLvContainer);
  cursor: pointer;
  color: var(--fontColorRegular);
  width: 48px;
  height: 48px;
  border-radius: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  .icon {
    width: 20px;
    height: 20px;
  }
}
</style>
