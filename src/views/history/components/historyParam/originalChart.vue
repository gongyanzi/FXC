<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <!-- <span class="updateTimes" v-if="chartList.requestTime">数据更新时间: {{ chartList.requestTime}}</span> -->
      </template>
      <template slot="created">
        <el-button class="more-filter" @click="onDownload">
          <svg-icon icon-class="export2" class-name="operIcon" />
        </el-button>
        <!-- <el-button class="more-filter" @click="printJson">
          <svg-icon icon-class="print" class-name="operIcon" />
        </el-button> -->
        <div class="txt" @click="maximunAna">
          最值分析
        </div>
      </template>
      <template slot="table">
        <div ref="downloadCanvasImg" class="chartsConte" v-loading="loding">
          <chartLine class="chartLine" :chartList="chartList" />
        </div>
      </template>
    </Warrp-temp>

    <iw-drawer @close="handleClose" class="dayPartingDrawer" title="最值分析" v-if="visible" :visible="visible" size="60%">
      <template slot="header">
        <div titles="最值分析" class="drawer-top-title">
          <!-- <span class="updateTimes" v-if="updateTime">数据更新时间: {{ updateTime}}</span> -->
        </div>
        <iwReportExportButton :size="[30, 30]" :api="'listExport'" :filterData="chartDataRequestParams" :filename="filename" />
      </template>
      <div class="customTable" v-if="tableList.length>0">
        <el-table :data="tableList" style="width: 100%;height:100% !important" class="fixed-height" 
        @sort-change="changeSort">
          <el-table-column label="参数名称" min-width="100" show-overflow-tooltip>
            <template slot-scope="scope">
              <div class="params-name">
                <div class="custom-name" :style="'color:'+getClass(scope.row.name)"></div>
                <span>{{ scope.row.name }}{{ scope.row.unit?' ( '+scope.row.unit+' )':'' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="最大值" min-width="150" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="weight-name max-name">{{ scope.row.maxValue }}</span>
              <span class="times">{{ scope.row.maxValueDate }}</span>
            </template>
          </el-table-column>
          <el-table-column label="最小值" min-width="150" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="weight-name min-name">{{ scope.row.minValue }}</span>
              <span class="times">{{ scope.row.minValueDate }}</span>
            </template>
          </el-table-column>
          <el-table-column label="平均值" prop="averageValue" min-width="80" show-overflow-tooltip>
            <template slot-scope="scope">
              <span class="weight-name aver-name">{{ scope.row.averageValue }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="nodate" v-else>
        暂无数据
      </div>
    </iw-drawer>
  </div>
</template>
<script>
import iwReportExportButton from "@/components/iw/iwReportExportButton"
import chartLine from "./chartLine"
import http from "http"
import {screenshotDomToPng} from "utils/exports"
import api from "api"
import {mapGetters} from "vuex"
import iwDrawer from "../../../../components/iw/iwDrawer"
import {Table, TableColumn} from "element-ui"
export default {
  components: {
    chartLine,
    iwReportExportButton,
    elTable: Table,
    elTableColumn: TableColumn,
    iwDrawer
  },
  data() {
    return {
      visible: false,
      group: [],
      dateList: [],
      checkList: [],
      controlType: "",
      tableList: [],
      chartList: {},
      loding: false,
      colors: [
        "#D1E60F", "#00CC00", "#0080FF", "#5252CC", "#002BFF", "#BB33FF",
        "#FF6699", "#5DB9FF", "#52EBD1", "#98B8D9", "#D9B500", "#B2BFFF", "#2BD680"],
      classColors: "",
      updateTime: ""
    }
  },
  props: {
    breakerCode: Object,
    datas: Object,
    chartTable: Number
  },
  computed: {
    filename() {
      let times = this.datas.dateList?.[0] + "-" + this.datas.dateList?.[1]
      let title = this.breakerCode.breakerName + times + "历史参数最值列表"
      return title
    },
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    chartDataRequestParams() {
      return {
        projectId: this.getStationCode,
        startTime: this.datas?.dateList?.[0],
        endTime: this.datas?.dateList?.[1],
        groupCodeList: this.datas?.checkList,
        breakerCode: this.breakerCode?.breakerCode
      }
    }
  },
  watch: {
    datas: {
      deep: true,
      handler() {
        this.chartList = {}
        this.tableList = []
        this.loding = false
        if (this.datas?.checkList?.length && this.chartTable == 1) {
          this.searchBreak()
        }
      }
    },
    chartTable: {
      deep: true,
      handler() {
        if (this.chartTable == 1) {
          this.searchBreak()
        }
      }
    },
    breakerCode: {
      deep: true,
      handler() {
        this.chartList = {}
        this.tableList = []
      }
    }
  },
  methods: {
    handleClose() {
      this.visible = false
    },
    getClass(name) {
      if (name.indexOf("A") != -1) {
        return "#F2A230"
      } else if (name.indexOf("B") != -1) {
        return "#D92B38"
      } else if (name.indexOf("C") != -1) {
        return "#00D8C3"
      } else {
        let num = Math.floor(Math.random() * 16)
        return this.colors[num]
      }
    },
    // 设备类型
    searchBreak() {
      this.loding = true
      http(api.rawDataChart, this.chartDataRequestParams).then(res => {
        this.loding = false
        this.chartList = res
      }).finally(() => {
        this.loding = false
      })
    },
    maximunAna() {
      this.visible = true
      this.loding = true
      let params = {
        projectId: this.getStationCode,
        startTime: this.datas?.dateList[0],
        endTime: this.datas?.dateList[1],
        groupCodeList: this.datas?.checkList,
        breakerCode: this.breakerCode.breakerCode
      }
      http(api.rawDataList, params).then(res => {
        this.loding = false
        this.tableList = res.dataList || []
        this.updateTime = res.requestTime
      }).finally(() => {
        this.loding = false
      })
    },
    searchClick() { },
    // 下载
    onDownload() {
      let times = this.datas.dateList?.[0] + "-" + this.datas.dateList?.[1]
      let title = this.breakerCode.breakerName + times + "历史参数图表.png"
      screenshotDomToPng(this.$refs.downloadCanvasImg, title, {scale: 1.5})
    },
    // 打印
    printJson() {
      this.$emit("printJson", true)
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  height: 100%;
  border: none;
  padding: 8px 16px !important;
}
.more-filter {
  width: 30px;
  height: 30px;
  padding: 0;
  text-align: center;
  cursor: pointer;
}
.drawer-top-title {
  font-size: 18px;
}
.updateTimes {
  font-size: 14px;
  color: var(--fontColorSecondary);
  margin:0 16px;
  margin-top:7px;
  font-weight: 100;
}
/deep/.cell {
  display: block !important;
  min-height: auto !important;
}
.chartsConte {
  width: 100%;
  margin-top: 10px;
  height: 100%;
  display: flex;
  .chartLine {
    flex: 1;
  }
}
/deep/.el-table {
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
  border-radius: 8px;
  .el-table__body-wrapper {
    border: none !important;
    overflow: auto;
  }
  .cell {
    padding-left: 24px;
    min-height: auto !important;
  }
  td {
    background: none !important;
    padding: 10px 0 !important;
  }
  tr:hover {
    cursor: pointer;
    background: var(--promptBackground5) !important;
  }
  th.el-table__cell.is-leaf {
    background: none !important;
    border-bottom: none !important;
  }
}
/deep/td {
  border: none !important;
  border-right: 1px solid var(--border) !important;
  line-height: 24px !important;
  height: 24px !important;
  &:last-of-type {
    border: none !important;
  }
}

/deep/th.el-table__cell {
  border: none !important;
  background: none !important;
  line-height: 20px !important;
  height: 20px !important;
  border-right: 1px solid var(--border) !important;
  &:nth-last-child(2) {
    border: none !important;
  }
  .cell {
    padding-left: 24px !important;
  }
}
/deep/.el-table__header-wrapper {
  tr {
    background: none !important;
  }
}
/deep/.el-table__header-wrapper {
  background: none !important;
}
/deep/.created {
  position: absolute;
  right: 24px;
  z-index: 99;
}
.operIcon {
  width: 14px;
  height: 14px;
}
.params-name {
  display: flex;
}
.txt {
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--decideButton);
  width: 80px;
  height: 14px;
  line-height: 14px;
  margin-top: 10px;
  margin-left: 10px;
  border-left: 1px solid var(--border);
  padding-left: 10px;
}
/deep/.search {
  width: 100% !important;
  display: flex;
  .search-inp {
    width: 240px !important;
    margin-right: 16px;
  }
  .checks {
    display: flex;
    width: 240px;
    border-radius: 4px;
    border: 1px solid var(--border);
    align-items: center;
    padding-left: 20px;
  }
}
/deep/.is-checked {
  .el-checkbox__label {
    color: var(--themeColor) !important;
  }
}
/deep/.table-container {
  height: 100%;
}
.customTable {
  border-radius: 8px;
  // border: 1px solid var(--border);
  // padding: 16px;
  margin-top: 8px;
  font-size: 14px;
  line-height: 14px;
  margin-bottom: 25px;
  overflow: hidden;
  .custom-header {
    display: flex;
    .custom-header-name {
      width: 32%;
      padding-bottom: 10px;
      font-weight: bold;
      color: var(--fontColorTitle);
      padding-left: 16px;
      border-right: 1px solid var(--border);
    }
    .header-name {
      width: 18%;
      padding-bottom: 10px;
      font-weight: bold;
      color: var(--fontColorTitle);
      padding-left: 16px;
      border-right: 1px solid var(--border);
      overflow: hidden;
      &:last-of-type {
        border: none;
      }
    }
  }
  .times {
    color: var(--fontColorSecondary);
    margin-left: 10px;
    font-weight: 100;
  }
  .custom-name {
    display: inline-block;
    width: 6px;
    height: 6px;
    border: 2px solid;
    border-radius: 8px;
    margin-right: 4px;
    margin-top: 7px;
  }

  .weight-name {
    display: inline-block;
    width: 90px;
    font-weight: bold;
  }
  .max-name {
    color: var(--warn) !important;
  }
  .min-name {
    color: var(--desReal) !important;
  }
  .aver-name {
    color: var(--decideButton) !important;
  }
}
.nodate {
  border-radius: 8px;
  border: 1px solid var(--border);
  padding: 16px;
  margin-top: 8px;
  font-size: 14px;
  margin-bottom: 25px;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
