<template>
  <div class="report_container">
    <div class="report_tool">
      <search-report @clickReport="clickReport" @checkTool="handleToolChange" v-if="activeTool === 1"
       @handleEditReport="getEditReport"></search-report>
      <add-report @checkTool="handleToolChange" v-if="activeTool === 2" 
      :defaultReportData="defaultReportData"  @handleReport="clickReport"></add-report>

    </div>
    <div class="report_table">
      <electrical-table :filterDatas="filterData" :activeTool="activeTool" ></electrical-table>
    </div>
  </div>
  
</template>

<script>
import searchReport from "../components/searchReport.vue"
import addReport from "../components/addReport.vue"
import electricalTable from "../components/electricalTable.vue"
export default {
  components: {
    searchReport,
    addReport,
    electricalTable
  },
  data() {
    return {
      activeTool: 1,
      filterData: {},
      defaultReportData: {}
    }
  },
  computed: {},
  mounted() {
  },
  methods: {
    clickReport(val){
      console.log(val)
      this.filterData = val
    },
    handleToolChange({activeTool}){
      this.activeTool = activeTool
      this.defaultReportData = {}
    },
    getEditReport(val){
      this.defaultReportData = JSON.parse(JSON.stringify(val))
      this.activeTool = 2
    }
  }
  
}
</script>

<style scoped lang="less">
.report_container{
  display: flex;
  height: 100%;
}
.report_tool{
  width: 356px;
  padding: 16px 16px 0 16px;
  border-radius: 8px;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--background1stLvContainer);
}
.report_table{
  width: calc(100% - 372px);
  background: var(--background1stLvContainer);
  border-radius: 8px;
  border: 1px solid var(--border);
  height:100%;
  margin-left:16px;
  padding: 0 16px 16px;
}
</style>
