<template>
  <div class="schedule-container scrollWarrp">
    <div class="header">
      <div class="header_left">
        <el-date-picker v-model="searchObj.date" type="month" placeholder="选择月" value-format="yyyy-MM"
        @change="changeMonth"/>
        <el-input v-model="searchObj.name" placeholder="姓名" clearable suffix-icon="el-icon-search"/>
      </div>
      <div class="header_right">
        <!-- <el-button size="medium" @click="importScheduling">
          <svg-icon icon-class="export" class-name="import1"></svg-icon>导入排班
        </el-button>
        <el-button class="export" size="medium" @click="exportScheduling">
          <svg-icon icon-class="export1" class-name="export1"></svg-icon>导出排班
        </el-button> -->
        <el-button type="primary" size="medium" icon="el-icon-date" @click="openShiftSet">班次设置</el-button>
      </div>
    </div>
    <div class="line"></div>
    <scheduTable ref="scheduTable" :searchObj="searchObj" :current-month-date="currentMonthDate" 
      @clearCurrentMonth="clearCurrentMonth" @getCurrentMonth="getCurrentMonth"/>
    <shiftSetting :visible.sync="isShowClasses" :current-month-date="currentMonthDate"/>
    <import-modal v-if="importModalVisible" @success="handleImportSuccess" @close="importModalVisible = false"
      :upload-api="uploadApi" :template-href="templateHref" :action="checkUploadApi.url"/>
  </div>
</template>

<script>
import api from "api"
import moment from "moment"
import {DatePicker} from "element-ui"
import scheduTable from "./components/scheduTable"
import shiftSetting from "./components/shiftSetting.vue"
import importModal from "./components/importModal.vue"
export default {
  name: "scheduling",
  data() {
    return {
      searchObj: {
        date: ""
      },
      importModalVisible: false,
      uploadApi: api.importBreakerInfo,
      templateHref: api.exportBreakerInfoTemplate.url,
      checkUploadApi: api.checkImportBreakerInfo,
      isShowClasses: false,
      currentMonthDate: moment().format("YYYY-MM")
    }
  },
  components: {
    elDatePicker: DatePicker,
    shiftSetting,
    importModal,
    scheduTable
  },
  methods: {
    changeMonth(date) {
      if (date) {
        this.currentMonthDate = moment(date).format("YYYY-MM")
      }else {
        this.currentMonthDate = moment().format("YYYY-MM")
      }
    },
    importScheduling() {
      this.importModalVisible = true
    },
    exportScheduling() {
      this.$refs.scheduTable.exportScheduling()
    },
    openShiftSet() {
      this.isShowClasses = true
    },
    getCurrentMonth(val) {
      this.currentMonthDate = val
    },
    clearCurrentMonth() {
      this.searchObj.date = ""
    }
  }
}
</script>

<style scoped lang="less">
.schedule-container {
  width: auto;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 16px;
  margin: 0 16px 0 0;
  border-radius: 24px;
  background: var(--background1stLvContainer);
  border: solid 1px var(--border);

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    .header_left{
      display: flex;
      align-items: center;
      .el-input{
        width: 240px;
        margin-right: 16px;
      }
    }
    .header_right {
      display: flex;
      .export1,
      .import1 {
        width: 16px;
        height: 16px;
        margin-right: 4px;
      }

      .header_right_box {
        color: var(--fontColorRegular);
        background: var(--backgroundWhole);
        border: 1px solid var(--backgroundWhole) !important;
      }
      .header_right_box:hover {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per) !important;
      }
      .header_right_box.active {
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColorAlpha10Per) !important;
      }
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background: var(--border);
  }

  .calendar {
    border: 1px solid var(--border);
    border-collapse: collapse;
  }

  .calendar td {
    border: 1px solid var(--border);
  }

  .calendar th {
    border: 1px solid var(--border);
  }
}</style>
