<template>
  <warrpLetTree>
    <template slot="left">
      <lazyAssetsTree @checkChange="checkChange"/>
    </template>
    <template slot="right">
      <electrical-table :treeNodeData="treeNodeData"/>
    </template>
  </warrpLetTree>
</template>

<script>
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import lazyAssetsTree from "./components/lazyAssetsTree.vue"
import electricalTable from "./components/electricalTable.vue"
export default {
  components: {
    warrpLetTree,
    lazyAssetsTree,
    electricalTable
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
    checkChange(node, checked) {
      this.treeNodeData = {node, checked}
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
