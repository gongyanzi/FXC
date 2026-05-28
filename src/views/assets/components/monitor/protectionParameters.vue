<template>
  <div class="content scrollWarrp">
    <protect-info :activeTab="'protectionParameters'" :activeTabContent="activeTabContent" v-if="isPSTZB"></protect-info>
    <device-info :activeTab="'protectionParameters'" :activeTabContent="activeTabContent" v-else></device-info>
  </div>
</template>
<script>
import deviceInfo from "./deviceInfo.vue"
import protectInfo from "./protectInfo.vue"


export default {
  inject: ["domain"],
  props: {
    activeTabContent: {}
  },
  components: {
    deviceInfo,
    protectInfo
  },
  data() {
    return {
      activeTab: "protectionParameters",
      isPSTZB: false
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData(){
      this.isPSTZB = this.activeTabContent?.length ? this.activeTabContent[0].protocol === "PSL"
       ||  this.activeTabContent[0].protocol === "PST" : false
    }
  }
}

</script>
<style scoped lang="less">
.content {
  height: 100%;
  overflow: auto;
  padding: 0
}
</style>
