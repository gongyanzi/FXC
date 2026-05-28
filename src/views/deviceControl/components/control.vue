<template>
  <warrpLetTree>
    <template slot="left">
      <lazyAssetsTree :showCheckbox="true" @clickNode="clickNode" @changeDomain="changeDomain"></lazyAssetsTree>
    </template>
    <template slot="right">
      <onePieceControlContent :energySubMameList="energySubMameList" :faultNum="faultNum" :openNum="openNum"
        :closeNum="closeNum" :domainList="domainList"></onePieceControlContent>
    </template>
  </warrpLetTree>
</template>

<script>
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import lazyAssetsTree from "./lazyAssetsTree.vue"
import onePieceControlContent from "./onePieceControlContent.vue"

export default {
  name: "timingControl",
  components: {lazyAssetsTree, warrpLetTree, onePieceControlContent},
  data() {
    return {
      domainList: [],
      faultNum: 0,
      closeNum: 0,
      openNum: 0,
      energySubMameList: []
    }
  },
  methods: {
    clickNode(node) {
      this.nodeData = node
      this.filters = {}
      this.pageNo = 1
    },
    changeDomain(item) {
      this.domainList = item.domainList
      this.faultNum = item.faultNum
      this.openNum = item.openNum
      this.closeNum = item.closeNum
      let arr = item.energySubMameList
      let newArr = [...new Set(arr)]
      this.energySubMameList = []
      newArr.forEach(item => {
        let num = 0
        arr.forEach(i => {
          if (item == i) {
            num++
          }
        })
        this.energySubMameList.push({
          name: item,
          num
        })
      })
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
