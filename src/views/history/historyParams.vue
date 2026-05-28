<template>
  <warrpTempZY>
    <template slot="left">
      <sysFilterBar @searchBreak="onSearch"/>
    </template>
    <template slot="right">
      <span v-if="!filterData?.domainCode" class="no-support-hint">
        请在左侧树选择支持历史参数的设备节点
      </span>
      <rightLayout v-else class="top-content" :filterData="filterData"/>
    </template>
  </warrpTempZY>
</template>

<script>
import sysFilterBar from "./components/historyParam/sysFilterBar"
import rightLayout from "./components/historyParam/rightLayout"
import {mapGetters} from "vuex"

export default {
  name: "index",
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  components: {
    sysFilterBar,
    rightLayout
  },
  data() {
    return {
      filterData: {}
    }
  },
  methods: {
    // 左侧查询条件触发
    onSearch(data) {
      this.filterData = data
    }
  }
}
</script>

<style scoped lang="less">
/deep/.left{
  border: none !important;
}
/deep/ .right {
  padding-bottom: 0 !important;
  overflow: hidden;
}

.no-support-hint {
  font-size: 16px;
  text-align: center;
  margin: auto;
}
</style>
