<template>
  <warrpTempZY>
    <template slot="left">
      <sysFilterBar :itemEn="true" @onSearch="onSearch" @timeChange="timeChange"/>
    </template>
    <template slot="right">
      <rightLayout class="top-content">
        <template slot="tLeft">
          <itemize-tele :filterData="filterData" :timeData="timeData" class="border-1px"/>
        </template>
        <template slot="tRight">
          <rank-energy :filterData="filterData" :timeData="timeData" class="border-1px"/>
        </template>
        <template slot="Rbot">
          <sys-tabels :filterData="filterData" :timeData="timeData" class="border-1px" :style="{minHeight:botHeight+ 'px'}"/>
        </template>
      </rightLayout>
    </template>
  </warrpTempZY>
</template>

<script>
import sysFilterBar from "./components/filterBar.vue"
import rightLayout from "./components/rightLayout"
import itemizeTele from "./itemComponents/itemizeTele"
import RankEnergy from "./itemComponents/rankEnergy.vue"
import SysTabels from "./itemComponents/SysTabels.vue"

export default {
  name: "index",
  directives: {
    print
  },
  components: {
    sysFilterBar,
    itemizeTele,
    RankEnergy,
    SysTabels,
    rightLayout
  },
  data() {
    return {
      filterData: {},
      timeData: [],
      botHeight: 0
    }
  },
  computed: {},
  mounted() {
    this.calcHeight()
  },
  methods: {
    // 左侧查询条件触发
    onSearch(data, filter) {
      this.filterData = {
        ...data,
        ...filter
      }
    },
    timeChange(item) {
      this.timeData = item
    },
    calcHeight(){
      let board = document.getElementsByClassName("top-content")[0]
      this.botHeight = board.offsetHeight - 349
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .right {
  padding-bottom: 0 !important;
  border: none !important;
}

.border-1px {
  border: 1px solid var(--border);
}
</style>
