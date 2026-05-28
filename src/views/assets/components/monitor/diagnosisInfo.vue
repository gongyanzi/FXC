<template>
  <div class="content scrollWarrp">
    <device-info :activeTab="'runningInfo'" :activeTabContent="activeTabContent"></device-info>
  </div>
</template>
<script>
import deviceInfo from "./deviceInfo.vue"

export default {
  inject: ["domain"],
  props: {
    activeTabContent: {}
  },
  components: {
    deviceInfo
  },
  data() {
    return {}
  },
  mounted() {

  },
  methods: {}
}

</script>
<style scoped lang="less">
.content {
  height: 100%;
  overflow: auto;
  padding: 0 24px;
}
</style>
