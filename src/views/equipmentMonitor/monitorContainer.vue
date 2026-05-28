<template>
  <warrpLetTree>
    <template slot="left">
      <lazyAssetsTree @clickNode="clickNode"></lazyAssetsTree>
    </template>
    <template slot="right">
      <!-- <component v-if="isDevice" ref="breakerContainer" :is="currentComponent" 
        :key="currentComponent + getTheme" :treeNodeData="treeNodeData"></component>
      <div class="noContainer" v-else>请选择设备</div> -->
      <div style="height: 100%;" v-if="isDevice">
        <component v-if="hasValidBreakerGroup" ref="breakerContainer" :is="currentComponent" 
          :key="currentComponent + getTheme" :treeNodeData="treeNodeData"></component>
        <div class="noContainer" v-else>暂无数据</div>
      </div>
      <div class="noContainer" v-else>请选择设备</div>
    </template>
  </warrpLetTree>
</template>

<script>
import {mapGetters} from "vuex"
import {BREAKER_COMPONENT} from "./js/monitor"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "./js/constants"
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import lazyAssetsTree from "./common/lazyAssetsTree.vue"
import circuitBreaker from "./components/circuitBreaker.vue"

export default {
  name: "monitorContainer",
  components: {
    warrpLetTree,
    lazyAssetsTree, 
    circuitBreaker
  },
  data() {
    return {
      treeNodeData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    hasValidBreakerGroup() {
      return !!this.treeNodeData.breakerLargeGroup && EQUIPMENT_TYPE[this.treeNodeData.breakerLargeGroup]
    },
    currentComponent() {
      if (this.hasValidBreakerGroup) {
        return BREAKER_COMPONENT[this.treeNodeData.breakerLargeGroup]
      }
      return ""
    },
    isDevice(){
      return this.treeNodeData.domainCategory === DOMAIN_CATEGORY.EQUIPMENT.type
    }
  },
  methods: {
    clickNode(node) {
      this.treeNodeData = node
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .iw-collapse {
  width: 360px;
  border-radius: 24px;
}
::v-deep .left{
  border-right: none !important;
  height: 100% !important;
}
.right{
  width: calc(100% - 360px);
  height: 100%;
  .noContainer{
    height: 100%;
    border-radius: 24px;
    background: var(--background1stLvContainer);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: var(--fontColorTitle);
  }
}
</style>
