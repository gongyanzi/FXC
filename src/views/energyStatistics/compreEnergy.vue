<template>
  <warrpTempZY>
    <template slot="left">
      <sysFilterBar @onSearch="onSearch" @timeChange="timeChange"/>
    </template>
    <template slot="right">
      <rightLayout class="top-content">
        <template slot="tLeft">
          <sys-energy v-if="comprehensiveEnergyUsage" :loading="loadingTop" :timeData="timeData" :energyList="energyList"
                      :comprehensiveEnergyUsage="comprehensiveEnergyUsage"/>
        </template>
        <template slot="tRight">
          <rank-energy v-if="rank" :loading="loadingTop" :energyList="energyListAll" :rank="rank" :timeData="timeData"/>
        </template>
        <template slot="Rbot">
          <sys-tabels :tableList="tableList" :loading="loading" :totals="totals" :timeData="timeData" :filterData="filterData"
                      :style="{minHeight:botHeight+ 'px'}"/>
        </template>
      </rightLayout>
    </template>
  </warrpTempZY>
</template>

<script>
import sysFilterBar from "./components/filterBar"
import rightLayout from "./components/rightLayout"
import sysEnergy from "./components/sysEnergy"
import RankEnergy from "./components/rankEnergy"
import SysTabels from "./components/SysTabels"
import {mapGetters, mapMutations} from "vuex"
import {ENERGY_TYPE} from "../../utils/constants"
import api from "api"
import http from "http"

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
    sysEnergy,
    RankEnergy,
    SysTabels,
    rightLayout
  },
  data() {
    return {
      filterData: {},
      timeData: [],
      comprehensiveEnergyUsage: {},
      rank: {},
      tableList: [],
      totals: {},
      energyList: [],
      botHeight: 0,
      loading: true,
      loadingTop: true
    }
  },
  mounted() {
    this.calcHeight()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    calcHeight() {
      let board = document.getElementsByClassName("top-content")[0]
      this.botHeight = board.offsetHeight - 349
    },
    // 左侧查询条件触发
    onSearch(data) {
      this.cancelRequest(api.queryComprehensiveEnergyUsage.url)
      this.cancelRequest(api.queryComprehensiveEnergyReport.url)
      this.comprehensiveEnergyUsage = {}
      this.rank = {}
      this.tableList = []
      this.totals = {}
      this.filterData = data
      if (data.startTimeStr && data.endTimeStr && data.domainCodeList?.length > 0) {
        let params = {
          projectId: this.getStationCode,
          ...data
        }
        this.loadingTop = true
        http(api.queryComprehensiveEnergyUsage, params).then((res) => {
          let energyList = []
          this.comprehensiveEnergyUsage = res.comprehensiveEnergyUsage
          this.rank = res.rank
          for (let item in res.energyTypeList) {
            energyList.push(ENERGY_TYPE[res.energyTypeList[item]])
          }
          this.energyList = energyList
          this.loadingTop = false
        }).finally(() => {
          this.loadingTop = false
        })
        this.loading = true
        // 数据报表
        http(api.queryComprehensiveEnergyReport, params).then((res) => {
          this.tableList = res.data
          this.totals = res.total
          this.loading = false
        }).finally(() => {
          this.loading = false
        })
      }else if(data.hasError){
        this.loadingTop = false
        this.loading = false
      }else{
        this.tableList = []
        this.totals = 0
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
</style>

