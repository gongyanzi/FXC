<template>
  <div class="circuitBreaker_container" v-loading="loading">
    <div class="circuitBreaker_container_top">
      <circuitBreakerTopPanel :treeNodeData="treeNodeData"/>
    </div>
    <div class="circuitBreaker_container_bottom">
      <circuitBreakerBotBoard :treeNodeData="treeNodeData"/>
    </div>
  </div>
</template>

<script>
import circuitBreakerTopPanel from "./circuitBreakerTopPanel.vue"
import circuitBreakerBotBoard from "./circuitBreakerBotBoard.vue"
export default {
  name: "circuitBreaker",
  props: {
    treeNodeData: Object
  },
  components: {
    circuitBreakerTopPanel,
    circuitBreakerBotBoard
  },
  data() {
    return {
      loading: false,
      numObj: {}
    }
  }
}
</script>

<style scoped lang="less">
.circuitBreaker_container {
  width: 100%;
  height: 100%;
  .circuitBreaker_container_top{
    border-radius: 16px;
    height: 300px;
    margin-bottom: 12px;
    background: var(--background1stLvContainer);
  }
  .circuitBreaker_container_bottom{
    border-radius: 16px;
    height: calc(100% - 312px);
    background: var(--background1stLvContainer);
  }
}
</style>
