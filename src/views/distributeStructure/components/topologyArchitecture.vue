<template>
  <warrpLetTree>
    <template slot="left">
      <lazyAssetsTree @clickNode="clickNode"></lazyAssetsTree>
    </template>
    <template slot="right">
      <topCount :nodeData="nodeData"></topCount>
      <topoTree :nodeData="nodeData"></topoTree>
    </template>
  </warrpLetTree>
</template>

<script>
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import lazyAssetsTree from "./lazyAssetsTree.vue"
import topCount from "./topCount.vue"
import topoTree from "./topoTree.vue"

export default {
  name: "topologyArchitecture",
  components: {lazyAssetsTree, warrpLetTree, topCount, topoTree},
  data() {
    return {
      nodeData: {}
    }
  },
  methods: {
    clickNode(node) {
      this.nodeData = node
      this.filters = {}
      this.pageNo = 1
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
  border-radius: 24px;
}
</style>
