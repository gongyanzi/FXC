<template>
  <div class="maintenance-schedule">
    <div class="header_container">
      <div class="header_left">
        <el-checkbox v-model="checked">延续排班</el-checkbox>
        <el-date-picker v-if="checked" v-model="monthValue" type="months" :picker-options="pickerOptions"
          placeholder="延续排班" value-format="yyyy-MM" size="small" />
        <el-button v-if="checked" class="continue" @click="continueClose" icon="el-icon-close" />
        <el-button v-if="checked" class="continue" @click="continueOpen" icon="el-icon-check" type="primary" />
      </div>
      <div class="header_center">
        <el-button class="date_left" @click="minus" icon="el-icon-arrow-left" />
        <div class="date">{{ currentMonth }}</div>
        <el-button class="date_right" @click="add" icon="el-icon-arrow-right" />
      </div>
    </div>
    <div class="table-container" ref="tableDatas">
      <el-table ref="table" :data="tableData" border :span-method="objectSpanMethod" 
        :max-height="650" class="schedule-table">
        <el-table-column prop="groupName" label="姓名" align="center" min-width="200" fixed>
          <template slot="header">
            <div class="header_title">姓名</div>
            <div class="header_title"></div>
          </template>
          <template slot-scope="scope">
            <div class="header_body">
              <el-tooltip v-tipsDisplay placement="top" :content="scope.row.groupName + '（' + scope.row.phone + '）'">
                <span class="overHiddlen">{{ scope.row.groupName }}（{{ scope.row.phone }}）</span>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column v-for="(item) in changeDate" :label="item.date" :key="item.date" width="100">
          <template slot="header">
            <div class="day_box" :class="{ 'isWeekend': item.weekDay === '日' || item.weekDay === '六' }">
              {{ item.date.substring(0, item.date.indexOf("&")) }}
            </div>
            <div class="week_box" :class="{ 'isWeekend': item.weekDay === '日' || item.weekDay === '六' }">
              {{ item.weekDay }}
            </div>
          </template>
          <template slot-scope="scope">
            <div v-if="scope.row[item.fullDate]" class="day_body_border"></div>
            <!-- 存在该日期的班次时，显示班次名称 v-if="scope.row[item.fullDate]" -->
            <div class="day_body" v-if="scope.row[item.fullDate]" >
              <el-tooltip v-tipsDisplay placement="top" :content="scope.row[item.fullDate]">
                <div class="day_body_box1 active"
                  :style="{ cursor: currentTime <= item.addDate ? 'pointer' : 'not-allowed' }">
                  <span>{{ scope.row[item.fullDate] }}</span>
                </div>
              </el-tooltip>
              <i :style="{ cursor: currentTime <= item.addDate ? 'pointer' : 'not-allowed' }"
                class="el-icon-edit active" @click="scheduSet(item, scope.row)"></i>
            </div>
            <!-- 不存在该日期的班次时，显示“+” -->
            <div v-else class="day_body_box1"
              :style="{ cursor: currentTime <= item.addDate ? 'pointer' : 'not-allowed' }">
              <i class="el-icon-edit" @click="scheduSet(item, scope.row)"></i>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <iw-modal title="排班设置" :visible="isShowSchedul" @close="isShowSchedul = false" :width="'30%'">
      <schedulModal v-if="isShowSchedul" ref="children" @onCancel="handleCancel"
        :currentTableDate="currentMonth" :scheduSetObj="scheduSetObj"></schedulModal>
    </iw-modal>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import moment from "moment"
import {mapGetters} from "vuex"
import {Table, TableColumn, DatePicker, Tooltip} from "element-ui"
import bus from "components/common/bus"
import iwModal from "components/iw/iwModal"
import schedulModal from "./schedulModal"

export default {
  name: "scheduTable",
  components: {
    iwModal,
    schedulModal,
    elTooltip: Tooltip,
    elDatePicker: DatePicker,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    currentMonthDate: {
      type: String,
      default: moment().format("YYYY-MM")
    },
    searchObj: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      checked: false,
      monthValue: [],
      newSchedulingGroup: [],
      scheduSetObj: {},
      currentMonth: moment().format("YYYY-MM"),
      isShowSchedul: false,
      tableData: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    pickerOptions() {
      return {
        disabledDate: (time) => {
          const timeyear = time.getFullYear()
          let timemonth = time.getMonth() + 1 > 9 ? time.getMonth() + 1 : "0" + (time.getMonth() + 1)
          const timedate = timeyear.toString() + "-" + timemonth.toString()
          let fixCurrentMonth = moment().format("YYYY-MM")
          if (this.currentMonth >= fixCurrentMonth) {
            return this.currentMonth >= timedate
          } else {
            return fixCurrentMonth >= timedate
          }
        }
      }
    },
    currentTime(){
      return new Date().getTime() + 1000 * 60 * 60 * 24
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
    bus.$on("shiftSetting", ()=>{
      this.loadData()
    })
    this.loadData()
  },
  watch: {
    currentMonthDate: {
      handler(val){
        this.currentMonth = moment(val).add(val, "months").format("YYYY-MM")
        this.loadData()
      },
      deep: true
    },
    searchObj: {
      handler(){
        this.loadData()
      },
      deep: true
    }
  },
  methods: {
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
        http(api.shiftScheduCopy, {
          projectId: this.getStationCode,
          currentMonth: this.currentMonth,
          expandDates: this.monthValue,
          cover: true
        }).then(res => {
          console.log(res)
          if (res) {
            this.$message({
              type: "success",
              message: "延续排班成功"
            })
            this.$set(this, "monthValue", [])
            this.checked = false
            this.$emit("clearCurrentMonth")
            this.loadData()
          }
        })
      }
    },
    loadData() {
      http(api.operationScheduList, {
        projectId: this.getStationCode,
        ...this.searchObj,
        date: this.searchObj.date ? this.searchObj.date : this.currentMonth
      }).then(res => {
        this.newSchedulingGroup = res.records
        this.handleTableData()
      })
    },
    handleTableData() {
      const tableData = []

      // 1. 遍历每个人的排班信息
      this.newSchedulingGroup.forEach(person => {
        const {id, phone, name, dataList, personId, shiftId} = person

        // 跳过无班次或无日期的情况
        if (!dataList || !Array.isArray(dataList)) {
          return 
        }
        // 2. 查找当前人是否已存在于表格数据中（避免重复）
        let existingPerson = tableData.find(item => item.groupName === name)

        if (!existingPerson) {
          // 3. 若不存在，初始化数据结构
          existingPerson = {
            id: id,
            phone: phone,
            groupName: name,
            personId: personId,
            shiftId: shiftId,
            ...Object.values(dataList).reduce((acc, monthObj) => ({...acc, ...monthObj}), {})
          }
          tableData.push(existingPerson)
        }
      })

      // 更新有效班次和表格数据
      this.tableData = tableData
    },
    add() {
      this.currentMonth = moment(this.currentMonth).add(1, "months").format("YYYY-MM")
      this.$emit("getCurrentMonth", this.currentMonth)
      this.$emit("clearCurrentMonth")
      this.loadData()
    },
    minus() {
      this.currentMonth = moment(this.currentMonth).subtract(1, "months").format("YYYY-MM")
      this.$emit("getCurrentMonth", this.currentMonth)
      this.$emit("clearCurrentMonth")
      this.loadData()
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
    scheduSet(item, row) {
      this.scheduSetObj = {
        id: row.id,
        date: item.fullDate,
        personId: row.personId,
        shiftId: row.shiftId,
        shiftName: row[item.fullDate],
        personName: row.groupName,
        phone: row.phone
      }
      if (this.currentTime > item.addDate ) {
        this.$message.warning("不能设置当前日期及之前的日期！")
        return
      }
      this.isShowSchedul = true
    },
    importScheduling() {
    },
    exportScheduling() {  
      let params = {
        projectId: this.getStationCode,
        ...this.searchObj,
        date: this.searchObj.date ? this.searchObj.date : this.currentMonth
      }
      http(api.exportScheduling, params).then((res) => {
        let str = this.getStationInfo.projectName + "运维排班"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".xlsx")
        document.body.appendChild(link)
        link.click()
      })
    },
    handleCancel() {
      this.isShowSchedul = false
      this.loadData()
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
  height: 100vh; /* 确保容器有确定的高度 */

  .header_container{
    display: flex;
    align-items: center;
  }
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
    margin: 0 auto;
    padding: 12px 0;
    display: flex;
    align-items: center;
    justify-content: center;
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
}

::v-deep .schedule-table.el-table--border {
  border-right: 0 !important;
  border-radius: 24px 24px 0 0;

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

.day_box.isWeekend, .week_box.isWeekend {
  color: #FFAB33;
}

.day_body{
  display: flex;
  justify-content: center;
  align-items: center;
  margin: auto;
  position: relative;
  
  .el-icon-edit{
    margin-left: 10px;
  }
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
  margin: auto;

  &.isdisabled {
    cursor: not-allowed !important;
  }

  i {
    color: var(--fontColorRegular);
  }
  span {
    cursor: pointer;
    display: inline-block;
    max-width: 50px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}

.el-icon-edit.active{
  color: var(--themeColor);
}

.day_body_box1.active {
  // background: rgba(0, 128, 255, 0.4);
  color: var(--themeColor);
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
}

.day_body_border{
  position: absolute;
  left: 0px;
  top: 0px;
  width: 100px;
  height: 55px;
  // border: 1px solid var(--themeColor) !important;
  background: var(--themeColorAlpha10Per);
}

::v-deep .el-table.fixed-height .el-table__body-wrapper {
  padding-bottom: 1px;
}
.overHiddlen {
  cursor: pointer;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}
</style>
