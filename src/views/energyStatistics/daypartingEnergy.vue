<template>
  <warrpTempZY>
    <template slot="left">
      <sysFilterBar :fromType="1" @onSearch="onSearch" @timeChange="timeChange"/>
    </template>
    <template slot="right">
      <rightLayoutTopBottom class="top-content">
        <template slot="Rcontent">
          <dayparting-top class="border-1px" :timeData="timeData" :filterData="filterData"></dayparting-top>
        </template>
        <template slot="Rbot">
          <dayparting-table class="border-1px" :timeData="timeData" 
            :filterData="filterData"  :style="{minHeight:botHeight+ 'px'}"/>
        </template>
      </rightLayoutTopBottom>
    </template>
  </warrpTempZY>
</template>

<script>
import sysFilterBar from "./components/filterBar"
import DaypartingTable from "./itemComponents/daypartingTable"
import rightLayoutTopBottom from "./components/rightLayoutTopBottom"
import DaypartingTop from "./itemComponents/daypartingTop"
import {mapGetters, mapMutations} from "vuex"

export default {
  name: "index",
  directives: {
    print
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    energyListAll() {
      let obj = {
        name: "综合能耗",
        icon: "energy5",
        key: "comprehensive"
      }
      let energyListAll = [
        obj,
        ...this.energyList
      ]
      return energyListAll
    }
  },
  components: {
    sysFilterBar,
    DaypartingTable,
    DaypartingTop,
    rightLayoutTopBottom
  },
  data() {
    return {
      filter: {},
      filterData: {},
      timeData: [],
      energyList: [],
      botHeight: 0
    }
  },
  mounted() {
    this.calcHeight()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    calcHeight() {
      let board = document.getElementsByClassName("top-content")[0]
      this.botHeight = board.offsetHeight - 496
    },
    // 左侧查询条件触发
    onSearch(data) {
      if (data.startTimeStr && data.endTimeStr && data.domainCodeList?.length > 0) {
        this.filterData = data
      }else if(data.hasError){
        this.filterData = data
      }
    },
    timeChange(item) {
      this.timeData = item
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

