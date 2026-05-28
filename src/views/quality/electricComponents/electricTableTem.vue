<template>
  <div class="rankLayout">
    <div class="top_title">
      <div class="tTit">监测列表</div>
      <div class="oper">
        <el-tabs class="tabs" @tab-click="changeTabsType">
          <el-tab-pane label="实时监测" name="0"></el-tab-pane>
          <el-tab-pane label="报警记录" name="1"></el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <el-collapse v-model="collapseShow" v-if="tabsType == '0'" ref="collapse" style="position: relative;">
      <!-- tab右侧的icon -->
      <div v-if="listsBot.length > 0" class="collapseBtn" :class="collapseShow == '1' ? 'collapseIsShow' : ''"
        @click="openCollapse">
        <i class="btn el-icon-caret-bottom"></i>
      </div>
      <el-collapse-item name="1">
        <template slot="title">
          <div class="btnBox" @click.stop>
            <div class="checkboxs" v-for="item in listsTop" :label="item.domainName" :key="item.domainCode"
              :class="pdfActive == item.domainCode ? 'checkboxsActive' : ''" @click="pdfClick(item.domainCode)">
              <iw-tooltip :content="item.domainName" placement="bottom">
                <span class="name">{{ item.domainName }}</span>
              </iw-tooltip>
              <span v-if="item.number > 0" class="num">{{ item.number }}</span>
            </div>
          </div>
        </template>
        <div class="btnBox">
          <div class="checkboxs" v-for="item in listsBot" :label="item.domainName" :key="item.domainCode"
            :class="pdfActive == item.domainCode ? 'checkboxsActive' : ''" @click="pdfClick(item.domainCode)">
            <iw-tooltip :content="item.domainName" placement="bottom">
              <span class="name">{{ item.domainName }}</span>
            </iw-tooltip>
            <span v-if="item.number > 0" class="num">{{ item.number }}</span>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
    <!-- 实时监测搜索框 -->
    <div v-if="pdfList.length > 0 && tabsType == '0'" class="searchBox">
      <el-select v-model="faultStatus" clearable placeholder="选择状态" class="searchSelect">
        <el-option v-for="item in statusOptions" :key="item.value" :value="item.value" :label="item.label">
        </el-option>
      </el-select>
      <el-select v-model="faultTarget" clearable multiple collapse-tags placeholder="选择指标项" class="searchSelect">
        <el-option v-for="item in targetOptions" :key="item.value" :value="item.value" :label="item.label">
        </el-option>
      </el-select>
      <el-input placeholder="请输入回路名称" v-model="searchValue" class="input-with-select realTimeInput" maxlength="30"
        clearable suffix-icon="el-icon-search">
      </el-input>
    </div>
    <!-- 事件记录搜索框 -->
    <div v-else-if="pdfList.length > 0 && tabsType == '1'" class="searchBox">
      <el-input placeholder="请输入设备或报警名称" v-model="searchValue" class="input-with-select recordInput"
        maxlength="30" clearable suffix-icon="el-icon-search"/>
      <el-date-picker class="dataType" v-model="searchDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd"
        type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期"
        :picker-options="pickerOptions">
      </el-date-picker>
    </div>
    <div v-if="pdfList.length > 0" class="tables">
      <div class="table-container">
        <el-table id="out-table" ref="table" height="300px" class="fixed-height" :data="fullList"
          :header-row-style="{ background: '#F5F8FE' }" :key="tableKey"
          :header-cell-style="{ background: 'none', color: '#252631' }" :row-class-name="tableRowClassName"
          :show-summary="showTableSummary" :span-method="spanMethod" :summary-method="summaryMethod">
          <slot name="tableItems"></slot>
          <slot name="itemBtn"></slot>
        </el-table>
      </div>
      <el-pagination :current-page="pageNum" :page-size="pageSize" :page-sizes="[10, 20, 50]" :total="total" background
        layout="total,sizes,prev, pager, next, jumper" @current-change="handleCurrentChange"
        @size-change="handleSizeChange"/>
    </div>
  </div>
</template>
<script>
import iwTooltip from "components/iw/iwTooltip.vue"
import api from "api"
import {Collapse, CollapseItem, DatePicker, option, select, Table, TabPane, Tabs} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "analysisTables",
  props: {
    monitorType: String,
    tableKey: {
      type: String,
      default: () => "tableKey"
    },
    showTableSummary: Boolean,
    summaryMethod: Function
  },
  data() {
    return {
      tabsType: "0", // 实时监测0 事件记录1
      collapseShow: "",
      faultStatus: "", // 状态
      statusOptions: [{value: "0", label: "合格"}, {value: "1", label: "不合格"}], // 状态列表
      faultTarget: [], // 指标项
      targetOptions: [ // 指标列表
        {value: "1", label: "电压偏差"},
        {value: "2", label: "频率偏差"},
        {value: "3", label: "三相不平衡"},
        {value: "4", label: "谐波"},
        {value: "5", label: "电压暂降"},
        {value: "6", label: "电压短时中断"}
      ],
      searchValue: "", // 搜索内容
      searchDate: [], // 日期
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      pdfActive: null,
      pdfList: [],
      listsTop: [],
      listsBot: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      fullList: []
    }
  },
  created() {
    this.gettime()
  },
  mounted() {
    this.tabsType = this.monitorType
    this.getPdfList()
    this.$emit("getPdfActive", this.pdfActive == null ? "" : this.pdfActive)
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"])
  },
  components: {
    iwTooltip,
    elTabs: Tabs,
    elTabPane: TabPane,
    elDatePicker: DatePicker,
    elTable: Table,
    elCollapse: Collapse,
    elCollapseItem: CollapseItem,
    elSelect: select,
    elOption: option
  },
  watch: {
    pdfActive(newValue){
      this.$emit("getPdfActive", newValue == null ? "" : newValue)
    },
    // 实时监测 事件记录切换时 清空this.searchValue
    monitorType(){
      this.searchValue = ""
    },
    // 实时监测 状态搜索
    faultStatus(){
      this.changeTabsType({name: "0"})
    },
    // 实时监测 指标搜索
    faultTarget(){
      this.changeTabsType({name: "0"})
    },
    // 两个都有 搜索框搜索
    searchValue(){
      this.changeTabsType({name: this.tabsType})
    },
    // 事件记录 事件搜索
    searchDate(){
      if(this.tabsType == 1){
        this.changeTabsType({name: "1"})
      }
    }
  },
  methods: {
    // 切换 实时监测(0) 事件记录(1)
    changeTabsType({name}) {
      if(name == "0"){
        let params = {
          domainCode: this.pdfActive == null ? "" : this.pdfActive,
          domainName: this.searchValue,
          indicatorItem: this.faultTarget.join(),
          projectId: this.getStationCode,
          pageNum: this.pageNum,
          pageSize: this.pageSize,
          status: this.faultStatus
        }
        http(api.getDevicesList, params).then(res => {
          this.fullList = res.list
          this.total = res.total
        })
      }else{
        http(api.getEnergyRecordList, {
          pageNum: this.pageNum,
          pageSize: this.pageSize,
          projectId: this.getStationCode,
          type: "",
          searchValue: this.searchValue,
          startTime: this.searchDate?.length == 2 ? this.searchDate[0] : "",
          endTime: this.searchDate?.length == 2 ?  this.searchDate[1] : ""
        }).then(res => {
          this.fullList = res.list
          this.total = res.total
        })
      }
      this.tabsType = name
      this.$parent.changeMonitorType(name)
    },
    // 获取tab列表
    getPdfList() {
      http(api.getPdfStatusStatics, {projectId: this.getStationCode}).then(res => {
        this.pdfList = res
        let pageWidth = window.innerWidth || document.documentElement.innerWidth || document.body.innerWidth
        let w = pageWidth - 615
        let n = Math.floor(w / 120) - 1
        let lists = JSON.parse(JSON.stringify(this.pdfList))
        this.pdfActive = lists[0].domainCode
        this.listsTop = lists.splice(0, n)
        this.listsBot = lists
        this.changeTabsType({name: "0"})
      })
    },
    // 开关tab
    openCollapse() {
      this.collapseShow = this.collapseShow == "" ? "1" : ""
    },
    // tab点击
    pdfClick(domainCode){
      this.pdfActive = domainCode
      this.changeTabsType({name: "0"})
    },
    tableRowClassName({row, rowIndex}) {
      row.rowIndex = rowIndex
    },
    spanMethod() {
      return [1, 1]
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNum = 1
      this.changeTabsType({name: this.tabsType})
    },
    handleCurrentChange(newPage) {
      this.pageNum = newPage
      this.changeTabsType({name: this.tabsType})
    },
    getDateStr(AddDayCount) { 
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear() 
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    gettime() {
      this.searchDate = []
      this.searchDate.push(this.getDateStr(-6, this.typeDate))
      this.searchDate.push(this.getDateStr(0, this.typeDate))
    }
  }
}
</script>
<style lang="less" scoped>
.rankLayout {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .top_title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border);
    margin-bottom: 16px;

    .tTit {
      font-size: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      position: relative;
      top: -2px;
    }

    .oper {
      display: flex;
      align-items: center;

      /deep/ .el-tabs__header {
        margin-bottom: 0;

        .el-tabs__nav {
          height: 44px;
        }
      }
    }
  }

  .collapseBtn {
    width: 38px;
    height: 38px;
    background-color: var(--background1stLvContainer);
    border: 1px solid var(--border);
    border-radius: 4px;
    position: absolute;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    .btn {
      font-size: 14px;
      transition: .6s;
    }
  }

  .collapseIsShow {
    border-color: var(--themeColor);

    .btn {
      color: var(--themeColor);
      transform: rotate(180deg);

    }
  }

  .btnBox {
    width: 100%;
    display: flex;
    cursor: pointer;

    .checkboxs {
      width: 125px;
      height: 38px;
      background: var(--infoBtnColorHover);
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 0 10px;
      font-size: 16px;
      font-weight: 400;
      color: var(--fontColorRegular);
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 0 0 8px 12px;

      /deep/ .el-tooltip{
        width: 80px;
        .name {
          width: 80px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
      .num {
        font-size: 16px;
        font-weight: bold;
        color: var(--warn);
      }
    }

    .checkboxs:nth-child(1) {
      margin-left: 0;
    }

    .checkboxs:hover {
      background: var(--themeColorAlpha10Per);
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
      // font-weight: bold;
    }

    .checkboxsActive {
      background: var(--themeColorAlpha10Per);
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
      // font-weight: bold;
    }
  }

  .searchBox{
    margin-top: 8px;
    .searchSelect{
      width: 198px;
      margin-right: 24px;

      /deep/ .el-input__inner{
        &::placeholder{
          color:var(--fontColorTitle) !important;
        }
      }
    }
    
    .realTimeInput{
      width: 306px;
    }
    .recordInput{
      width: 350px;
      margin-right: 16px;
    }
  }

  /deep/ .el-collapse {
    border-top: none;

  }

  /deep/ .el-collapse-item__header {
    border-bottom: none;
  }

  /deep/ .el-collapse-item__content {
    padding-bottom: 0;
  }

  /deep/ .el-collapse-item__wrap {
    border-bottom: none;
  }

  /deep/ .el-collapse-item__arrow {
    display: none;
  }

  .input-with-select {
    width: 300px;
  }

  .tables {
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    margin-top: 16px;
    display: flex;
    flex-direction: column;

    .table-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      /deep/ .el-table {
        margin-bottom: 16px;

        td,
        th:not(.border-title) {
          border: none;
        }

        th {
          border-color: green;
        }
      }

      /deep/ tr {
        height: 56px;
        line-height: 56px;
      }

      td.el-table__cell {
        display: flex;
        align-items: center;
      }

      /deep/ .el-table__row--level-1 {
        td {
          background: var(--background2ndLvContainer) !important;
        }
      }
    }
  }

}
</style>
