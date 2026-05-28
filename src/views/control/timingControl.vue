<template>
  <WarrpTempZY>
    <template slot="left">
      <timing-control-left @filterData="getFilter"></timing-control-left>
    </template>
    <template slot="right">
      <timing-control-content :filter="filter"></timing-control-content>
    </template>
  </WarrpTempZY>
</template>

<script>
import TimingControlContent from "./components/timingControlContent.vue"
import timingControlLeft from "./components/timingControlLeft.vue"

export default {
  name: "timingControl",
  components: {timingControlLeft, TimingControlContent},
  data() {
    return {
      filter: {},
      treeData: []
    }
  },
  methods: {
    getFilter(data) {
      this.filter = data
    }
  }
}
</script>

<style lang="less" scoped>
</style>
