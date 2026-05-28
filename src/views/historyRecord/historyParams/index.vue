<template>
  <warrpLetTree>
    <template slot="left">
      <lazyAssetsTree @clickNode="clickNode"/>
    </template>
    <template slot="right">
      <filterTab :treeNodeData="treeNodeData"/>
    </template>
  </warrpLetTree>
</template>

<script>
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import lazyAssetsTree from "./components/lazyAssetsTree.vue"
import filterTab from "./components/filterTab.vue"
export default {
  components: {
    warrpLetTree,
    lazyAssetsTree,
    filterTab
  },
  data() {
    return {
      activeTool: 1,
      treeNodeData: {
        node: {},
        checked: {
          checkedKeys: []
        }
      },
      defaultReportData: {}
    }
  },
  computed: {},
  mounted() {
  },
  methods: {
    clickNode(node) {
      this.treeNodeData = node
    }
  }
}
</script>

<style scoped lang="less">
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
