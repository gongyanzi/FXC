<template>
  <WarrpTempZY>
    <template slot="left">
      <onePieceControlLeft @changeDomain="changeDomain"></onePieceControlLeft>
    </template>
    <template slot="right">
      <onePieceControlContent :energySubMameList="energySubMameList" :faultNum="faultNum" :openNum="openNum"
                              :closeNum="closeNum" :domainList="domainList"></onePieceControlContent>
    </template>
  </WarrpTempZY>
</template>

<script>
import onePieceControlContent from "./components/onePieceControlContent.vue"
import onePieceControlLeft from "./components/onePieceControlLeft.vue"

export default {
  name: "timingControl",
  components: {onePieceControlLeft, onePieceControlContent},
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
/deep/.iw-collapse {
  width: 440px !important;
}
</style>
