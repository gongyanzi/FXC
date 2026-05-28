<template>
  <div class="content scrollWarrp">
    <runningInfo-top :activeTab="'runningInfo'" :activeTabContent="activeTabContent" v-if="isPSTZB"></runningInfo-top>
    <device-info :activeTab="'runningInfo'" :activeTabContent="activeTabContent" 
    v-else :isKBRSVG="isKBRSVG"></device-info>
  </div>
</template>
<script>
import deviceInfo from "./deviceInfo.vue"
import runningInfoTop from "./runningInfoTop.vue"

export default {
  inject: ["domain"],
  props: {
    activeTabContent: {}
  },
  components: {
    deviceInfo,
    runningInfoTop
  },
  data() {
    return {
      isPSTZB: false,
      isKBRSVG: false
    }
  },
  watch: {
    activeTabContent: {
      deep: true,
      handler(){
        this.initData()
      }
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData(){
      this.isPSTZB = this.activeTabContent?.length ? this.activeTabContent[0].protocol === "PSL"
       || this.activeTabContent[0].protocol === "PST" : false
      this.isKBRSVG = this.activeTabContent?.length ? this.activeTabContent[0].protocol === "KBRSVG" : false
    }
  }
}
</script>
<style scoped lang="less">
.content {
  height: 100%;
  overflow: auto;
  padding: 0 24px;
}
</style>
