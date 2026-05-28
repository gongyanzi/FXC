<template>
  <div style="width: 100%; height: 100%;">
    <div class="statisticsCard">
      <div style="width: 26%;">
        <!-- <statisticsBar :treeNodeData="treeNodeData"></statisticsBar> -->
        <equipmentStatistics :treeNodeData="treeNodeData"></equipmentStatistics>
      </div>
      <div style="width: 26%;">
        <!-- <faultBar :treeNodeData="treeNodeData"></faultBar> -->
        <eventType :treeNodeData="treeNodeData"></eventType>
      </div>
      <div style="width: 45%;">
        <trendAnalysis :treeNodeData="treeNodeData"></trendAnalysis>
      </div>
    </div>
  </div>
</template>

<script>
import equipmentStatistics from "./equipmentStatistics.vue"
// import statisticsBar from "./statisticsBar"
// import faultBar from "./faultBar"
import eventType from "./eventType.vue"
import trendAnalysis from "./trendAnalysis"
export default {
  name: "statisticsCard",
  props: {
    treeNodeData: Object
  },
  components: {
    equipmentStatistics,
    // statisticsBar,
    // faultBar,
    eventType,
    trendAnalysis
  },
  data() {
    return {
    }
  },
  methods: {
  }
}
</script>

<style lang="less" scoped>
.statisticsCard {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
}
</style>
