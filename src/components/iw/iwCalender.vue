<template>
  <div class="canlendar">
    <div class="change_box">
      <div class="year_change">
        <div class="date">{{ currentYear }} 年 {{ currentMonth }} 月</div>
      </div>
      <!-- <div class="year_change">
        <i class="el-icon-arrow-left" @click="handleYearPrev"></i>
        <div class="date">{{ currentYear }}</div>
        <i class="el-icon-arrow-right" @click="handleYearNext"></i>
      </div>
      <div class="month_change">
        <i class="el-icon-arrow-left" @click="handleMonthPrev"></i>
        <div class="date">{{ currentMonth }}</div>
        <i class="el-icon-arrow-right" @click="handleMonthNext"></i>
      </div> -->
    </div>
    <div class="week_header">
      <div v-for="item in weekData" :key="item">
        {{ item }}
      </div>
    </div>
    <div class="week_day">
      <div class="day_row" v-for="(item, index) in calendarArr" :key="index">
        <div class="day_box" v-for="(item1, index1) in item" :key="index1">
          <span v-if="item1.isNow" @click="checkedTd(item1)"
            :class="['currentDay', { 'isActive': selectDate.includes(item1.value)}]">
            <span v-if="nowDate == item1.value"
            :style="{ color: selectDate.includes(item1.value) ?  
              'var(--background1stLvContainer)' : 'var(--themeColor)' }">
            {{ item1.label }}</span>
            <span v-else>{{ item1.label }}</span>
            <span v-if="nowDate == item1.value" class="drop">·</span>
          </span>
          <span v-else :class="['otherDay', { 'isActive': selectDate.includes(item1.value)}]">
            {{ item1.label }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment"
const weekData = ["一", "二", "三", "四", "五", "六", "日"]
export default {
  props: {
    // mode 有多选和单选(single,multip)
    mode: {
      type: String,
      default: "multip"
    },
    // 查看历史排班
    findSelectDate: {
      type: Array,
      default: () => []
    },
    currentTableDate: String
  },
  data() {
    return {
      nowDate: moment().startOf("day").format("YYYY-MM-DD"),
      weekData,
      calendarArr: [],
      currentYear: moment().format("YYYY"),
      currentMonth: moment().format("MM"),
      active: "",
      selectDate: [],
      selectedDate: [] //已经被选过的
    }
  },
  computed: {
    //获取当月第一天是星期几
    beginDay() {
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      let date = new Date(dateToQuery)
      date.setMonth(date.getMonth(), 1)
      return date.getDay()
    },
    //获取当月最后一天
    curDays() {
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      let date = new Date(dateToQuery)
      date.setMonth(date.getMonth() + 1, 0)
      return date.getDate()
    },
    //获取上月最后一天
    prevDays() {
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      let date = new Date(dateToQuery)
      date.setDate(0)
      return date.getDate()
    }
  },
  watch: {
    findSelectDate: {
      handler(val) {
        this.selectDate = this.selectDate.concat(val)
        this.$emit("checkedTime", this.selectDate)
      },
      deep: true
    }
  },
  mounted() {
    this.currentYear = this.currentTableDate.split("-")[0]
    this.currentMonth = this.currentTableDate.split("-")[1]
    this.getInitDate()
  },
  methods: {
    handleYearPrev() {
      this.currentYear = moment(this.currentYear).subtract(1, "years").format("YYYY")
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      this.$emit("changeCalendar", dateToQuery)
      this.getInitDate()
    },
    handleYearNext() {
      this.currentYear = moment(this.currentYear).add(1, "years").format("YYYY")
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      this.$emit("changeCalendar", dateToQuery)
      this.getInitDate()
    },
    handleMonthPrev() {
      this.currentMonth = moment(this.currentMonth).subtract(1, "month").format("MM")
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      this.$emit("changeCalendar", dateToQuery)
      this.getInitDate()
    },
    handleMonthNext() {
      this.currentMonth = moment(this.currentMonth).add(1, "month").format("MM")
      const dateToQuery = this.currentYear + "-" + this.currentMonth
      this.$emit("changeCalendar", dateToQuery)
      this.getInitDate()
    },
    getInitDate() {
      let calendarArr = new Array(43)
      this.calendarArr = []
      // const date = new Date(this.selectDate)
      let dateToQuery = this.currentYear + "-" + this.currentMonth
      let date = moment(dateToQuery)._d
      this.year = date.getFullYear()
      this.month = date.getMonth() + 1
      this.day = date.getDate()
      for (let i = 1; i <= 43; i++) {
        if (i - this.beginDay > -1 && i - this.beginDay <= this.curDays) {
          calendarArr[i] = {
            label: i - this.beginDay,
            value: moment(`${this.year}-${this.month}-${i - this.beginDay}`).format("YYYY-MM-DD"),
            isNow: new Date().getTime() <= 
            new Date(`${this.year}-${this.month}-${i - this.beginDay }`).getTime() + 24 * 60 * 60 * 1000 ? true : false
            // isNow: true
          }
        } else if (i - this.beginDay <= 0) {
          let year = this.year
          let month = this.month - 1
          if (this.month === 1) {
            year = year - 1
            month = 12
          }
          calendarArr[i] = {
            label: i - this.beginDay + this.prevDays + 1,
            value: moment(`${year}-${month}-${i - this.beginDay + this.prevDays + 1}`).format("YYYY-MM-DD")
          }
        } else {
          let year = this.year
          let month = this.month + 1
          if (this.month === 12) {
            year = year + 1
            month = 1
          }
          calendarArr[i] = {
            label: i - this.beginDay - this.curDays,
            value: moment(`${year}-${month}-${i - this.beginDay - this.curDays}`).format("YYYY-MM-DD")
          }
        }
      }
      this.calendarArr = calendarArr.filter((v) => v.label)
      let resultArr = []
      for (let i = 0; i < this.calendarArr.length; i += 7) {
        let slice = this.calendarArr.slice(i, i + 7)
        resultArr.push(slice)
      }
      this.calendarArr = resultArr
    },
    checkedTd(val) {
      if (this.mode == "multip") {
        const index = this.selectDate.findIndex((item) => item === val.value)
        if (index !== -1) {
          this.selectDate.splice(index, 1)
          this.$emit("checkedTime", this.selectDate)
          return
        }else{
          this.selectDate.push(val.value)
          this.$emit("checkedTime", this.selectDate)
        }
      }else{
        this.selectDate = val.value
      }
    },
    // 清除日历
    clearCalender(){
      this.selectDate = []
    }
  }
}
</script>

<style scoped lang="less">
.canlendar {
  width: 100%;
  height: auto;
  background: var(--background1stLvContainer);
  border-radius: 3px;
  border: 1px solid var(--border);
  overflow: hidden;

  .change_box {
    display: flex;
    padding: 15px 0;
    border-bottom: 1px solid var(--border);
    justify-content: center;

    .year_change,
    .month_change {
      display: flex;
      align-items: center;

      .date {
        font-size: 16px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        color: var(--themeColor);
        margin: 0 15px;
      }

      i {
        cursor: pointer;
      }
    }
  }

  .week_header {
    color: var(--fontColorSecondary);
    font-size: 14px;
    text-align: center;
    width: 100%;
    display: flex;
    margin: 20px 0;

    div {
      width: 100px;
    }
  }

  .week_day {
    width: 100%;

    .day_row {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
    }

    .day_box {
      width: 100%;
      height: 40px;
      text-align: center;
      margin-bottom: 8px;

      .currentDay,
      .otherDay {
        color: var(--fontColorTitle);
        font-size: 16px;
        display: inline-block;
        width: 40px;
        height: 40px;
        line-height: 40px;

        &.active {
          width: 40px !important;
          height: 40px;
          border-radius: 100%;
          background: var(--themeColor);
          color: var(--background1stLvContainer);
        }

        &.isActive {
          width: 40px !important;
          height: 40px;
          border-radius: 100%;
          background: var(--themeColor);
          color: var(--background1stLvContainer);
        }

        .drop {
          display: block;
          font-size: 30px;
          line-height: 0;
          color: var(--themeColor);
        }
      }

      .otherDay {
        color: var(--fontColorDisabled);
        cursor: not-allowed;

        &.isActive {
          width: 40px !important;
          height: 40px;
          border-radius: 100%;
          background: var(--themeColorAlpha50Per);
          color: var(--background1stLvContainer);
        }
      }
    }
  }
}
</style>
