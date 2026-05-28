<template>
  <div id="app" :user-color-scheme="getTheme">
    <!-- 其他内容 -->
    <globalNotification />
    <router-view/>
  </div>
</template>
<script>
import {mapGetters, mapMutations} from "vuex"
import {trackPageEvent} from "@/service/userTrackingService"
import globalNotification from "./components/common/globalNotification.vue"
export default {
  components: {
    globalNotification
  },
  created() {
    document.body.ondrop = event => {
      event.preventDefault()
      event.stopPropagation()
    }
  },
  mounted() {
    window.addEventListener("storage", e => this.storageUserId(e))
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("theme", ["getThemeColor"]),
    ...mapGetters("theme", ["getNavBg"]),
    ...mapGetters("login", ["getUserId", "getExactCurrentMenu"])
  },
  methods: {
    ...mapMutations("login", ["setUserId"]),
    storageUserId(e) {
      if (e.key === "userId" && !e.newValue) {
        this.setUserId(e.newValue)
        this.$router.push("/")
      }
    }
  },
  destroyed() {
    window.removeEventListener("storage", e => this.storageUserId(e))
  },
  watch: {
    getExactCurrentMenu(newV, oldV) {
      if (sessionStorage.getItem("token") != null) {
        trackPageEvent(newV, oldV)
      }
    }
  }
}
</script>
<style lang="less">
@import "./assets/less/index.less";

#app {
  color: var(--fontColorRegular);
}

.el-textarea__inner {
  font-family: Arial, Helvetica, sans-serif !important;
}
.el-message{
  z-index: 10007 !important;
}
</style>
