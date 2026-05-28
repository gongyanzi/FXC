<template>
  <div class="box">
    <div class="head">
      <div class="header-left">
        <el-tabs v-model="tabType" class="tabs" @tab-click="changeActive">
          <el-tab-pane label="电能总览" name="0"></el-tab-pane>
          <el-tab-pane label="历史曲线" name="1"></el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <div class="tempStyle">
      <div class="tempLeft" :class="tabType == '0' ? 'tempLeftZero' : ''">
        <div v-if="tabType == '0'" class="Ltop">
          <real-time-status/><!-- 实时状态 -->
        </div>
        <div v-if="tabType == '0'" class="Lbot">
          <history-event/><!-- 历史事件统计 -->
        </div>
        <!-- 历史曲线的左侧 -->
        <history-left-filter v-if="tabType == '1'" :filters="leftFilters" :areaList="areaList"
          :botTreeData="botTreeData" @changeType="changeType" @filtersSearch="filtersSearch"
          @collapseClick="collapseClick" style="height: 100%;" />
      </div>
      <div class="tempRight" :class="tabType == '0' ? 'tempRightBackground' : ''">
        <ele-table v-if="tabType == '0'" /><!-- 电能总览的右侧 -->
        <div v-if="tabType == '1'" class="Rtop">
          <!-- imbalance 历史曲线右侧的三相不平衡 harmonic 历史曲线右侧的频率偏差 -->
          <imbalance v-if="chartData.xlist && leftFilters.powerParamType <= 3" :chartData="chartData"
            :waveType="leftFilters.waveTypes" :time="leftFilters.dateList" @filtersSearch="filtersSearch" />
          <harmonic v-if="chartData.xlist && leftFilters.powerParamType >= 4" :chartData="chartData"
            :time="leftFilters.dateList" />
        </div>
        <div v-if="tabType == '1'" class="Rbot">
          <!-- 历史曲线右侧的数据报表 -->
          <history-table :powerParamType="leftFilters.powerParamType" :dataReportList="dataReportList"
            :time="leftFilters.dateList" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import {TabPane, Tabs} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import eleTable from "./electricComponents/eleTable.vue" // 电能总览表格
import harmonic from "./electricComponents/harmonic.vue" // 频率偏差
import historyEvent from "./electricComponents/historyEvent.vue" // 历史事件统计
import historyLeftFilter from "./electricComponents/historyLeftFilter.vue" // 历史曲线左侧
import historyTable from "./electricComponents/historyTable.vue" // 历史曲线表格
import imbalance from "./electricComponents/imbalance.vue" // 三相不平衡
import realTimeStatus from "./electricComponents/realTimeStatus.vue" // 实时状态
export default {
  name: "index",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    realTimeStatus,
    historyEvent,
    eleTable,
    historyLeftFilter,
    harmonic,
    imbalance,
    historyTable
  },
  data() {
    return {
      tabType: "0", // 总类型 '0' 电能总览 '1' 历史曲线
      leftFilters: {}, // 历史曲线的搜索条件
      areaList: [], // 配电室数据
      dataReportList: [], // 历史曲线数据报表数据
      chartData: {},
      botTreeData: {}
    }
  }, computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {

  },
  methods: {
    getDateStr(AddDayCount) { 
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear() 
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    // 切换电能总览/历史曲线
    changeActive({name}) {
      if(name == "0"){
        this.leftFilters.powerParamType = 3
      }else if(name == "1"){ // 获取历史曲线数据
        let timeList = []
        timeList.push(this.getDateStr(-6, this.typeDate))
        timeList.push(this.getDateStr(0, this.typeDate))
        this.leftFilters.dateList = timeList

        this.leftFilters.powerParamType = this.leftFilters.powerParamType ? this.leftFilters.powerParamType : 3
        this.leftFilters.waveTypes = this.leftFilters.waveTypes ? this.leftFilters.waveTypes : 1
        if(this.leftFilters.powerParamType == 4){
          let obj = {
            waveCodes: this.leftFilters.waveCodes ? this.leftFilters.waveCodes : [1, 2, 3, 4],
            waveTimes: this.leftFilters.waveTimes ? this.leftFilters.waveTimes : []
          }
          this.leftFilters = {
            ...this.leftFilters, ...obj
          }
        }

        let params = {
          startTime: this.leftFilters.dateList[0],
          endTime: this.leftFilters.dateList[1],
          parameterCategory: this.leftFilters.powerParamType,
          projectId: this.getStationCode,
          searchValue: this.leftFilters.searchValue
        }
        http(api.getEnergyAreaList, params).then(res => {
          this.areaList = res
          this.botTreeData = this.areaList[0].areaListResList ? this.areaList[0].areaListResList[0] : {}
          
          // 获取频率偏差echarts图表数据
          this.getHistoryCharts(this.botTreeData)
          // 获取数据报表
          this.getDataReport(this.botTreeData)
        })
      }
    },
    // 获取echarts图表数据 row
    getHistoryCharts(data){
      let powerType = this.leftFilters.powerParamType
      // powerType = powerType == 3 ? "三相不平衡" : powerType == 4 ? "谐波" : ""
      let domainCode = data.domainCode
      let type = powerType == 1 || powerType == 2 || powerType == 3 ? "三相不平衡" : "谐波"
      let obj = {}
      if(powerType == 1 || powerType == 2 || powerType == 3){
        obj = {
          // domainCode: row.domainCode,
          // type: powerType
          startTime: this.leftFilters.dateList[0],
          endTime: this.leftFilters.dateList[1],
          domainCode,
          type
        }
      }else{
        obj = {
          waveTypes: this.leftFilters.waveTypes,
          waveCodes: this.leftFilters.waveCodes.join(),
          waveTimes: this.leftFilters.waveTimes.join(),
          startTime: this.leftFilters.dateList,
          endTime: this.leftFilters.dateList,
          domainCode,
          type
        }
      }
      http(api.getDetailHistory, obj).then(res => {
        this.chartData = res
      })
    },
    // 获取数据报表
    getDataReport(row){
      let powerType = this.leftFilters.powerParamType
      let apiUrl = powerType == 1 || powerType == 2 || powerType == 3 ?
        api.getVoltage3Balance : api.getWaveDataReport
      let obj = {}
      if(powerType == 3){
        obj = {
          domainCode: row.domainCode,
          endTime: this.leftFilters.dateList[1],
          startTime: this.leftFilters.dateList[0]
        }
      }else if(powerType == 4){
        obj = {
          domainCode: row.domainCode,
          waveCodes: this.leftFilters.waveCodes.join(),
          waveTimes: this.leftFilters.waveTimes.join(),
          waveTypes: this.leftFilters.waveTypes
        }
      }
      http(apiUrl, obj).then(reportRes => {
        this.dataReportList = reportRes
      })
    },
    // 历史曲线左侧电力参数筛选
    changeType(id, isChangeTime) {
      this.leftFilters.powerParamType = id
      if(id == 3){
        this.leftFilters.waveTypes = 1
      }
      if(id == 4){
        let obj = {
          waveTypes: this.leftFilters.waveTypes ? this.leftFilters.waveTypes : 1,
          waveCodes: this.leftFilters.waveCodes ? this.leftFilters.waveCodes : [1, 2, 3, 4],
          waveTimes: this.leftFilters.waveTimes ? this.leftFilters.waveTimes : []
        }
        this.leftFilters = {
          ...this.leftFilters, ...obj
        }
      }
      this.botTreeData = this.areaList[0].areaListResList ? this.areaList[0].areaListResList[0] : {}
      if(id == 3 || id == 4){
        if(id == 3){
          if(!isChangeTime){
            let timeList = []
            timeList.push(this.getDateStr(-6, this.typeDate))
            timeList.push(this.getDateStr(0, this.typeDate))
            this.leftFilters.dateList = timeList
          }
        }else{
          this.leftFilters.dateList = this.getDateStr(0, this.typeDate)
        }
        this.getHistoryCharts(this.botTreeData)
        this.getDataReport(this.botTreeData)
      }else{
        let text = id == 1 ? "电压偏差" : id == 2 ? "频率偏差" : id == 5 ? "电压波动" :
          id == 6 ? "电压闪变" : ""
        this.$message.warning(text + "正在开发中...")
      }
    },
    // 搜索条件搜索
    filtersSearch(form, waveType, isArea, isChangeTime){
      if(form){
        this.leftFilters = form
      }else{
        this.leftFilters.waveTypes = waveType
      }
      if(isArea){ // 搜索内容搜索配电室
        this.changeActive({name: "1"})
      }else{
        this.changeType(this.leftFilters.powerParamType, isChangeTime)
      }
    },
    // 选择配电室里的回路搜索
    collapseClick(row) {
      this.botTreeData = row
      if(this.leftFilters.powerParamType == 3 || this.leftFilters.powerParamType == 4){

        // 获取频率偏差echarts图表数据
        this.getHistoryCharts(row)
        // 获取数据报表
        this.getDataReport(row)
      }else{
        const {powerParamType: id} = this.leftFilters
        let text = id == 1 ? "电压偏差" : id == 2 ? "频率偏差" : id == 5 ? "电压波动" :
          id == 6 ? "电压闪变" : ""
        this.$message.warning(text + "正在开发中...")
      }
    }
  }
}
</script>

<style scoped lang="less">
.box {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.head {
  background: var(--background1stLvContainer);
  padding: 0 16px;
  display: flex;
  justify-content: flex-end;
  border-bottom: 1px solid var(--border);

  /deep/ .el-tabs__header {
    margin-bottom: 8px;
  }

  /deep/ .el-tabs__nav-wrap:after {
    background: none;
    height: 0;
  }

  /deep/ .el-tabs__item {
    width: 96px;
    height: 36px;
    border: 1px solid transparent;
    border-radius: 8px;
    line-height: 36px;
    font-size: 14px;
    text-align: center;
    padding: 0 !important;
    box-sizing: border-box;
    margin: 8px 0 0 4px;
    color: var(--fontColorRegular) !important;
  }

  /deep/ .el-tabs__item:hover {
    color: var(--themeColor) !important;
    background: var(--themeColorAlpha10Per) !important;
    border: 1px solid var(--themeColorAlpha10Per);
  }

  /deep/ .el-tabs__item.is-active {
    color: var(--themeColor) !important;
    background: var(--themeColorAlpha10Per) !important;
    border: 1px solid var(--themeColorAlpha10Per);
  }

  /deep/ .el-tabs__active-bar {
    display: none;
  }
}

.tempStyle {
  overflow: hidden;
  width: 100%;
  flex: 1;
  background: var(--backgroundWhole);
  display: flex;

  .tempLeft {
    width: 340px;
    height: 100%;
    float: left;
    overflow: hidden;
    background: var(--backgroundWhole);
    flex-shrink: 0;
    box-sizing: content-box;
    display: flex;
    flex-direction: column;

    .Ltop {
      display: flex;
      flex: 1;
      overflow: hidden;
      margin-bottom: 16px;
    }

    .Lbot {
      display: flex;
      flex: 1;
      overflow: hidden;
      margin-bottom: 32px;
    }
  }

  .tempLeftZero {
    width: 340px;
    margin: 16px 0 16px 16px;
  }

  .tempRight {
    width: 100%;
    overflow: hidden;
    margin: 16px;
    box-sizing: border-box;
    border-radius: 8px;
    display: flex;
    flex-direction: column;

    .Rtop {
      width: 100%;
      height: 380px;
      background: var(--background1stLvContainer);
      display: flex;
      justify-content: space-between;
      margin-bottom: 16px;

      .tLeft {
        width: 400px;
      }

      .tRight {
        width: calc(100% - 416px);
      }
    }

    .Rbot {
      display: flex;
      flex: 1;
      overflow: hidden;
    }
  }

  .tempRightBackground {
    background-color: var(--background1stLvContainer);
  }
}

.tempZYStyle {
  flex: 1;
}

/deep/ .right {
  padding-bottom: 0 !important;
  border: none !important;
}
</style>
