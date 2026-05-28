<template>
  <div class="maintenance-schedule">
    <div class="header">
      <div class="header_left">
        <!-- <div class="switch">
          <span>当前状态</span>
          <el-switch v-model="value" active-text="只读" inactive-text="隐藏"></el-switch>
        </div> -->
        <el-checkbox v-model="checked">延续排班</el-checkbox>
        <el-date-picker v-if="checked" v-model="monthValue" type="months" :picker-options="{ disabledDate }"
          placeholder="延续排班" value-format="yyyy-MM" size="small" />
        <el-button v-if="checked" class="continue" @click="continueClose" icon="el-icon-close" />
        <el-button v-if="checked" class="continue" @click="continueOpen" icon="el-icon-check" type="primary" />
      </div>
      <div class="header_center">
        <el-button class="date_left" @click="minus" icon="el-icon-arrow-left" />
        <div class="date">{{ currentMonth }}</div>
        <el-button class="date_right" @click="add" icon="el-icon-arrow-right" />
      </div>
      <div class="header_right">
        <el-button class="export" size="medium" @click="exportScheduling">
          <svg-icon icon-class="export1" class-name="export1"></svg-icon>
          导出排班
        </el-button>
        <!-- <el-button size="medium">
          <svg-icon icon-class="export" class-name="import1"></svg-icon>
          导入排班
        </el-button> -->
        <el-button v-if="isShowButton.find(obj => obj.menuId === 10206)" 
          type="primary" size="medium" icon="el-icon-date" @click="openSchedul">
          排班设置
        </el-button>
      </div>
    </div>
    <div ref="tableDatas">
      <el-table :data="tableData" border :span-method="objectSpanMethod" style="width: 100%" max-height="calc(100vh - 240px)"
        class="fixed-height schedule-table" ref="table" :class="['classes_length_' + Object.keys(ableClasses).length]">
        <el-table-column prop="groupName" label="运维小组" align="center">
          <!-- :fixed="!isExporting" -->
          <template slot="header">
            <div class="header_title">运维小组</div>
            <div class="header_title"></div>
          </template>
          <template slot-scope="scope">
            <div class="header_body">{{ scope.row.groupName }}</div>
          </template>
        </el-table-column>
        <!-- :prop="'day' + index"  -->
        <el-table-column v-for="(item) in changeDate" :label="item.date" :key="item.date" width="50">
          <template slot="header">
            <!-- <div class="day_box">{{ item.date }}</div> -->
            <div class="day_box">{{ item.date.substring(0, item.date.indexOf("&")) }}</div>
            <div class="week_box">{{ item.weekDay }}</div>
          </template>
          <template slot-scope="scope">
            <div v-if="item.fullDate == scope.row[item.fullDate] && scope.row.shift == 'morning'"
              class="day_body_box1 active" @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">早</div>
            <div v-else-if="scope.row.shift == 'morning'" class="day_body_box1"
              @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">
              <i class="el-icon-plus"></i>
            </div>
            <div v-if="item.fullDate == scope.row[item.fullDate] && scope.row.shift == 'middle'"
              class="day_body_box2 active" @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">中</div>
            <div v-else-if="scope.row.shift == 'middle'" class="day_body_box2"
              @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">
              <i class="el-icon-plus"></i>
            </div>
            <div v-if="item.fullDate == scope.row[item.fullDate] && scope.row.shift == 'evening'"
              class="day_body_box3 active" @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">晚</div>
            <div v-else-if="scope.row.shift == 'evening'" class="day_body_box3"
              @click="scheduSet(scope.row, item, scope.row[item.fullDate])"
              :style="{ cursor: new Date().getTime() <= item.addDate ? 'pointer' : 'not-allowed' }">
              <i class="el-icon-plus"></i>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <iw-modal title="排班设置" :visible="isShowSchedul" @close="handleCancel" :width="'30%'">
      <schedulModal v-if="isShowSchedul" ref="children" @onCancel="handleCancel" @getSchedulingSet="getSchedulingSet"
        :currentTableDate="currentMonth" :defaultGroup="tableData"></schedulModal>
    </iw-modal>
  </div>
</template>

<script>
import moment from "moment"
import schedulModal from "./schedulModal"
import {DatePicker, Table, TableColumn} from "element-ui"
import {cloneDeep, flatten} from "lodash"
import bus from "components/common/bus"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import iwModal from "components/iw/iwModal"
import {domToCanvas} from "modern-screenshot"
import {screenCanvasToImg} from "utils/exports"

export default {
  name: "scheduling",
  components: {
    iwModal,
    schedulModal,
    elTable: Table,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker
  },
  props: {
    classes: Array
  },
  data() {
    return {
      currentMonth: moment().format("YYYY-MM"),
      endDateOptMonth: {
        disabledDate (time) {
          const date = new Date()
          const year = date.getFullYear()
          let month = date.getMonth() + 1 > 9 ? date.getMonth() + 1 : "0" + (date.getMonth() + 1)
          const currentdate = year.toString() + month.toString()

          const timeyear = time.getFullYear()
          let timemonth = time.getMonth() + 1 > 9 ? time.getMonth() + 1 : "0" + (time.getMonth() + 1)
          const timedate = timeyear.toString() + timemonth.toString()
          return currentdate >= timedate
        }
      },
      isExpand: true,
      value: true,
      checked: false,
      isShowSchedul: false,
      tableData: [],
      monthValue: [],
      schedulingGroup: [{
        groupName: "巡检一组",
        schedule: [
          {dates: ["2024-02-02"], shift: "morning"},
          {dates: ["2024-02-03"], shift: "middle"},
          {dates: ["2024-02-04"], shift: "evening"}
        ]
      }, {
        groupName: "巡检二组",
        schedule: [
          {dates: ["2024-02-05"], shift: "morning"},
          {dates: ["2024-02-06"], shift: "middle"},
          {dates: ["2024-02-07"], shift: "evening"}
        ]
      }, {
        groupName: "巡检三组",
        schedule: [
          {dates: ["2024-02-08"], shift: "morning"},
          {dates: ["2024-02-09"], shift: "middle"},
          {dates: ["2024-02-10"], shift: "evening"}
        ]
      }],
      formData: {
        group: [],
        calenderTime: [],
        shift: "morning"
      },
      rawList: [],
      shifts: ["morning", "middle", "evening"],
      ableClasses: {},
      isExporting: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isShowButton() {
      let buttons = []
      let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
      children.forEach(item => {
        if (item.menuName == "运维排班") {
          buttons = item.button
        }
      })
      return buttons
    },
    changeDate() {
      // 生成日期数组
      let days = []

      // 获取指定日期所在月的第一天
      let date = moment(this.currentMonth).startOf("month")._d

      // 获取当前月的总天数
      let allday = moment(this.currentMonth, "YYYY-MM").daysInMonth()

      while (days.length < allday) {
        const weekDay = ["日", "一", "二", "三", "四", "五", "六"][date.getDay()]
        days.push({
          weekDay: `${weekDay}`,
          date: `${date.getDate() + "&" + Math.random()}`,
          fullDate: this.currentMonth + "-" + (date.getDate() > 9 ? date.getDate() : "0" + date.getDate()),
          addDate: new Date(this.currentMonth + "-" + (date.getDate() > 9 ?
            date.getDate() : "0" + date.getDate())).getTime() + 24 * 60 * 60 * 1000
        })
        date.setDate(date.getDate() + 1)
      }
      return days
    }
  },
  mounted() {
    // bus.$emit("getCurrentMonth", this.currentMonth)
    this.loadData()
  },
  watch: {
    classes() {
      this.handleTableData()
    },
    rawList() {
      this.handleTableData()
    }
  },
  methods: {
    disabledDate(time) {
      const timeyear = time.getFullYear()
      let timemonth = time.getMonth() + 1 > 9 ? time.getMonth() + 1 : "0" + (time.getMonth() + 1)
      const timedate = timeyear.toString() + "-" + timemonth.toString()
      return this.currentMonth >= timedate
    },
    handleTableData() {
      const tableData = []
      const ableClasses = {}
      this.classes.filter(setting => !!setting?.status).forEach(({shift}) => ableClasses[shift] = 1)
      this.ableClasses = ableClasses
      this.rawList?.forEach?.(group => {
        group.schedule.forEach(item => {
          const shift = item?.shift
          if (this.ableClasses[shift]) {
            let dates = {}
            item?.dates?.forEach(dateStr => dates[dateStr] = dateStr)
            tableData.push({
              groupName: group.groupName,
              groupId: group.groupId,
              shift: shift,
              ...dates
            })
          }
        })
      })
      this.tableData = tableData
    },
    loadData() {
      http(api.findSchedulingList, {
        projectId: this.getStationCode,
        date: this.currentMonth
      }).then(res => {
        this.rawList = res
      })
    },
    exportScheduling() {
      this.isExporting = true
      let tHeaderNode = this.$refs.table.$el.getElementsByClassName("el-table__header-wrapper")[0]
      let tBodyDom = this.$refs.table.$el.getElementsByClassName("el-table__body")[0]
      Promise.all([domToCanvas(tHeaderNode), domToCanvas(tBodyDom)])
        .then(([headerCanvas, bodyCanvas]) => {
          const mergedCanvas = document.createElement("canvas")
          mergedCanvas.width = headerCanvas.width
          mergedCanvas.height = headerCanvas.height + bodyCanvas.height
          const context = mergedCanvas.getContext("2d")
          context.drawImage(headerCanvas, 0, 0, headerCanvas.width, headerCanvas.height)
          context.drawImage(bodyCanvas, 0, headerCanvas.height, bodyCanvas.width, bodyCanvas.height)
          screenCanvasToImg(mergedCanvas, this.currentMonth + "运维排班表")
        }).finally(() => this.isExporting = false)
    },
    continueClose() {
      this.checked = false
    },
    continueOpen() {
      if (this.monthValue.length == 0) {
        this.$message({
          type: "warning",
          message: "请选择要排班的月份"
        })
      } else {
        http(api.copyScheduling, {
          projectId: this.getStationCode,
          currentMonth: this.currentMonth,
          expandDates: this.monthValue,
          cover: false
        }).then(res => {
          if (res.length == 0) {
            this.$message({
              type: "success",
              message: "延续排班成功"
            })
            this.$set(this, "monthValue", [])
            this.loadData()
          } else {
            this.$confirm(res.join("、") + "已有排班，确认执行此操作", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            })
              .then(() => {
                http(api.copyScheduling, {
                  projectId: this.getStationCode,
                  currentMonth: this.currentMonth,
                  expandDates: this.monthValue,
                  cover: true
                }).then(res => {
                  if (res.length == 0) {
                    this.$message({
                      type: "success",
                      message: "延续排班成功"
                    })
                    this.$set(this, "monthValue", [])
                    this.loadData()
                  }
                })
              })
          }
        })
      }
    },
    add() {
      this.currentMonth = moment(this.currentMonth).add(1, "months").format("YYYY-MM")
      bus.$emit("getCurrentMonth", this.currentMonth)
      this.loadData()
    },
    minus() {
      this.currentMonth = moment(this.currentMonth).subtract(1, "months").format("YYYY-MM")
      bus.$emit("getCurrentMonth", this.currentMonth)
      this.loadData()
    },
    openSchedul() {
      this.isShowSchedul = true
    },
    objectSpanMethod({row, column, rowIndex, columnIndex}) {
      // 如果是第一列
      if (columnIndex === 0) {
        // 获取当前单元格的值
        const currentValue = row[column.property]
        // 获取上一行相同列的值
        const preRow = this.tableData[rowIndex - 1]
        const preValue = preRow ? preRow[column.property] : null
        // 如果当前值和上一行的值相同，则将当前单元格隐藏
        if (currentValue === preValue) {
          return {rowspan: 0, colspan: 0}
        } else {
          // 否则计算当前单元格应该跨越多少行
          let rowspan = 1
          for (let i = rowIndex + 1; i < this.tableData.length; i++) {
            const nextRow = this.tableData[i]
            const nextValue = nextRow[column.property]
            if (nextValue === currentValue) {
              rowspan++
            } else {
              break
            }
          }
          return {rowspan, colspan: 1}
        }
      }
    },
    getSchedulingSet(val) {
      this.tableData.forEach((item) => {
        val.group.forEach((element) => {
          if (item.shift == val.shift && item.groupName == element.groupName) {
            val.calenderTime.forEach(ele => {
              item[ele] = ele
            })
          }
        })
      })
      this.tableData = cloneDeep(this.tableData)
    },
    scheduSet(row, item, checkeddate) {
      if (new Date().getTime() <= item.addDate) {
        let group = []
        let calenderTime = []
        group.push({
          groupId: row.groupId,
          groupName: row.groupName
        })
        calenderTime.push(item.fullDate)
        let formData = {
          group,
          calenderTime,
          shift: row.shift
        }
        this.getSchedulingSet(formData)
        // 遍历对象
        if (Object.keys(row).includes(checkeddate)) {
          http(api.deleteSchedulingSettings, {
            projectId: this.getStationCode,
            groupId: row.groupId,
            date: item.fullDate,
            shift: row.shift
          }).then(res => {
            if (res) {
              this.$message({
                type: "success",
                message: "删除排班成功"
              })
              this.loadData()
            }
          })
        } else {
          http(api.saveSchedulingSettings, {
            projectId: this.getStationCode,
            group,
            date: calenderTime,
            shift: row.shift,
            single: true
          }).then(res => {
            if (res) {
              this.$message({
                type: "success",
                message: "排班设置成功"
              })
              this.loadData()
            }
          })
        }

      }
    },
    handleCancel() {
      this.isShowSchedul = false
    }
  }
}
</script>

<style scoped lang="less">
.maintenance-schedule {
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .header {
    padding: 12px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header_left {
      display: flex;
      align-items: center;

      ::v-deep .el-switch__core {
        border-radius: 4px;
      }

      ::v-deep .el-switch__core::after {
        border-radius: 4px;
      }

      ::v-deep .el-switch__core .a ::after {
        width: 1px;
        height: 3px;
        background: red;
      }

      .switch {
        margin-right: 30px;

        span {
          font-size: 14px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          color: var(--fontColorTitle);
          margin-right: 10px;
        }
      }

      ::v-deep .el-checkbox__label {
        color: var(--fontColorTitle) !important;
        margin-top: 1px;
      }

      ::v-deep .el-select {
        margin: 0 8px 0 24px;
      }

      ::v-deep .el-select .el-input__inner {
        height: 32px;
      }

      ::v-deep .el-input__icon {
        line-height: 30px;
      }

      .continue {
        width: 32px;
        height: 32px;
        margin-left: 8px !important;
        font-size: 20px;
        padding: 0;
      }
    }

    .header_center {
      display: flex;
      align-items: center;

      .date_left,
      .date_right {
        width: 32px;
        height: 32px;
        padding: 0;
      }

      .date {
        margin: 0 30px;
        font-size: 24px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        color: var(--fontColorTitle);
      }
    }

    .header_right {
      display: flex;
      align-items: center;

      .export1,
      .import1 {
        width: 16px;
        height: 16px;
        margin-right: 4px;
      }
    }
  }

  .calendar {
    border: 1px solid var(--border);
    border-collapse: collapse;

    th,
    td {
      padding: 10px 16px;
      border: 1px solid var(--border);
    }

    .addminus {
      width: 165px;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 0;

      .addminus_box {
        width: 24px;
        height: 24px;
        border-radius: 4px;
        border: 1px solid var(--border);
        text-align: center;
        line-height: 24px;
        margin-right: 20px;
        cursor: pointer;
      }

      i {
        cursor: pointer;
      }
    }
  }
}

::v-deep .schedule-table.el-table--border {
  border-right: 0 !important;

  thead tr th.el-table__cell>.cell {
    padding: 0;
    text-align: center;
  }

  tr td {
    padding: 4px !important;
    text-align: center;
  }

  tr td.el-table__cell>.cell {
    padding: 0;
    text-align: center;
    min-height: 100% !important;
  }

  .el-table__body-wrapper {
    overflow: auto;
    border-bottom: 0;

    .el-table__row:nth-last-of-type(3) {
      td:has(.header_body) {
        border-bottom: 0 !important;
      }
    }
  }

  &.classes_length_1 .el-table__body-wrapper .el-table__row:nth-last-of-type(1) {
    td:has(.header_body) {
      border-bottom: 0 !important;
    }
  }

  &.classes_length_2 .el-table__body-wrapper .el-table__row:nth-last-of-type(2) {
    td:has(.header_body) {
      border-bottom: 0 !important;
    }
  }
}

.header_title {
  height: 34px;
  line-height: 70px;
  width: 100%;
  background: var(--background1stLvContainer);
}

.header_body {
  width: 100%;
  text-align: center;
}

.day_box {
  background: var(--background1stLvContainer);
  border-bottom: 1px solid var(--border);
}

.day_body_box1,
.day_body_box2,
.day_body_box3 {
  cursor: pointer;
  width: 44px;
  height: 32px;
  line-height: 32px;
  font-size: 14px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  color: #fff;
  border-radius: 2px;

  &.isdisabled {
    cursor: not-allowed !important;
  }

  i {
    color: var(--fontColorRegular);
  }
}

.day_body_box1.active {
  background: rgba(0, 128, 255, 0.4);
}

.day_body_box2.active {
  background: rgba(242, 162, 48, 0.4);
}

.day_body_box3.active {
  background: rgba(0, 216, 195, 0.4);
}

.el-date-editor.el-input,
.el-date-editor.el-input__inner {
  margin: 0 10px 0 24px;
}

::v-deep .el-table__body-wrapper::-webkit-scrollbar {
  /*width: 0;宽度为0隐藏*/
  width: 0px;
}

::v-deep .el-table th.gutter {
  display: none;
  width: 0
}

::v-deep .el-table colgroup col[name='gutter'] {
  display: none;
  width: 0;
}

::v-deep .el-table__body {
  width: 100% !important;
}</style>
