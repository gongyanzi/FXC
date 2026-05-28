<template>
  <div class="rightLayout">
    <div class="Rtop">
      <div class="head-left">
        <!-- <div :class="dataPeak==1?'actives titles':'titles'" @click="switchTitle(1)">原始数据</div>
        <div :class="dataPeak==2?'actives titles':'titles'" @click="switchTitle(2)">逐日极值</div> -->

        <search-filter :filterDatas="filterDatas" @searchClicks="searchClicks" />
      </div>
      <div class="head-right" v-if="dataPeak==1">
        <iwReportExportButton v-if="chartTable==2" class="more-filter" :size="[30, 30]" 
        :api="'reportExport'" :filterData="fileData" :filename="filename"/>
        <el-button size="small" :class="chartTable==1?'txt chartAct':'txt'" @click="changeChartTable(1)">
          <svg-icon icon-class="chartLine" class-name="chart" />
          图表
        </el-button>
        <el-button size="small" :class="chartTable==2?'txt chartAct':'txt'" @click="changeChartTable(2)">
          <svg-icon icon-class="chartTables" class-name="chart" />
          报表
        </el-button>
      </div>
    </div>
    <div class="Rbot" v-show="dataPeak==1&&chartTable==1">
      <originalChart :datas="datas" :breakerCode="filterDatas" :chartTable="chartTable" />
    </div>

    <div class="Rbots" v-show="dataPeak==1&&chartTable==2">
      <reportForm :datas="datas" :breakerCode="filterDatas" :chartTable="chartTable" @onsearchList="onsearchList"  />
    </div>
    <div class="Rbots" v-if="dataPeak==2">
      <dailyTable />
    </div>
  </div>
</template>
<script>
import iwReportExportButton from "@/components/iw/iwReportExportButton"
import SearchFilter from "./searchFilter"
import originalChart from "./originalChart"
import reportForm from "./reportForm"
import {mapGetters} from "vuex"
import dailyTable from "./dailyTable"
export default {
  components: {
    iwReportExportButton,
    originalChart,
    dailyTable,
    reportForm,
    SearchFilter
  },
  data() {
    return {
      dataPeak: 1,
      chartTable: 1,
      filterDatas: {},
      datas: {},
      fileData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    filename() {
      let times = this.datas.dateList?.[0] + "-" + this.datas.dateList?.[1]
      let title = this.filterDatas.breakerName + times + "历史参数报表"
      return title
    }
  },
  props: {
    filterData: Object
  },
  watch: {
    filterData: {
      deep: true,
      immediate: true,
      handler() {
        this.filterDatas = this.filterData
      }
    }
  },
  methods: {
    onsearchList(data){
      this.fileData = data
    },
    searchClicks(data){
      this.datas = data
    },
    switchTitle(index) {
      this.dataPeak = index
    },
    changeChartTable(index) {
      this.chartTable = index
    }
  }
}
</script>
<style lang="less" scoped>
.rightLayout {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  display: flex;
  flex-direction: column;
  .Rtop {
    display: flex;
    justify-content: space-between;
    margin: 0 16px;
    height: 60px;
    .head-left,
    .head-right {
      display: flex;
      .titles {
        font-size: 16px;
        color: var(--fontColorSecondary);
        margin-right: 16px;
        line-height: 16px;
        cursor: pointer;
        font-weight: bold;
        margin-top: 24px;
      }
      .actives {
        color: var(--fontColorTitle);
        position: relative;
        &::after {
          content: '';
          width: 64px;
          height: 2px;
          border-radius: 2px;
          position: absolute;
          left: 0;
          bottom: 0px;
          background: var(--themeColor);
        }
      }
      .chart {
        width: 16px;
        height: 16px;
        margin-right: 8px;
      }
      .txt {
        margin-top: 16px;
        margin: 16px 0 8px 0;
        display: flex;
        align-items: center;
        font-size: 16px;
        border-radius: 8px;
        box-sizing: border-box;
        border-color: var(--background1stLvContainer) !important;
      }
      .chartAct {
        border: 1px solid var(--themeColorAlpha10Per);
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
      }
    }
  }
  .Rbots {
    height: calc(100% - 60px);
  }
  .Rbot{
    flex: 1;
  }
}
.more-filter {
  margin-top: 18px;
  margin-right: 16px;
  padding: 0;
}
</style>
