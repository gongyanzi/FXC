<template>
  <div class="single">
    <iframe class="ifremBOX scrollWarrp" width="100%" height="100%" :src="url" ref="singleIframe"
      @load="iframeLoaded"/>
  </div>
</template>

<script>
import {mapGetters} from "vuex"

export default {
  created() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getSingleLine"])
  },
  components: {},
  destroyed() {
    // 注意移除监听！注意移除监听！注意移除监听！
    window.removeEventListener("message", this.handleMessage, false)
  },
  mounted() {
    this.id = this.$route.query.id
    this.url = this.diagramIpConfig + "home/?sceneId=" + this.id
    this.activeName = this.$route.query.activeName
    window.addEventListener("message", this.handleMessage, false)
  },
  props: {},
  data() {
    return {
      url: "",
      id: "",
      diagramIpConfig: window.diagramIpConfig
    }
  },
  methods: {
    iframeLoaded() {
      this.$nextTick(() => {
        // 确保iframe已经加载完成
        this.focusIframe()
      })
    },
    focusIframe() {
      const iframe = this.$refs.singleIframe
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.focus()
      }
    },
    handleMessage(e) {
      if (e.data === "back") {
        this.$router.push({path: "/monitor/ele/structure", query: {id: this.id, activeName: this.activeName}})
      } else if (e.data?.action === "running") {
        window.location.href = e.data?.url
      }
    }
  },


  watch: {}
}
</script>

<style lang="less" scoped>
.single {
  width: 100%;
  height: 100%;
  position: relative;
  padding: 16px;
}

.ifremBOX {
  border: 1px solid var(--border) !important;
  overflow: hidden;
  border-radius: 8px;
}

.ifrem {
  width: 100%;
  height: 100%;
  // margin-top: 10px;
}

.ifrem {
  border: 0 !important;
}

</style>
