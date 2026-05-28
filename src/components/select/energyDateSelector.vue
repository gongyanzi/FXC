<template>
  <div class="select-search-wrapper">
    <div class="search">
      <div class="searchItem">
        <span>能源类型</span>
        <!-- <el-button-group class="mode-btn-group">
          <el-button v-for="mode in energyModes" :key="mode.key" :class="{ 'is-active': searchObj.energyType === mode.value }" 
                     class="data-mode" plain size="mini" @click="changeModeDate(mode)">
            <svg-icon :icon-class="searchObj.energyType === mode.value?mode.icon:mode.iconAct" class-name="buttonICON" />
          </el-button>
        </el-button-group> -->
        <div class="energys scrollWrapper">
          <el-tooltip  effect="dark" :content="energyType.name" placement="top" v-for="energyType in energyModes" :key="energyType.key">
            <el-button size="small" :disabled="energyType.disabled" :class="searchObj.energyType==energyType.value?'act':''" @click="changeModeDate(energyType)">
              <svg-icon :icon-class="searchObj.energyType==energyType.value?energyType.icon:energyType.iconAct" class-name="operIcon" />
            </el-button>
          </el-tooltip>
        </div>
      </div>
      <slot name="searchItem"/>
      <div class="searchItem">
        <span>日期范围</span>
        <div class="checkBox">
          <el-radio-group v-model="searchObj.dateMethod"  @change="changeType" class="">
            <el-radio v-for="(item,index) in timeList" :key="index" :label="item.value" :value="item.value">
              {{item.key}}
            </el-radio>
          </el-radio-group>
        </div>
        <!-- <el-select v-model="searchObj.dateMethod" size="small" @change="changeType">
          <el-option v-for="(item, index) in timeList" :key="index" :label="item.key" :value="item.value">
            {{ item.key }}
          </el-option>
        </el-select> -->
      </div>
      <div class="searchItem">
        <span>时间选择</span>
        <el-date-picker v-if="searchObj.dateMethod != '04' && searchObj.dateMethod != '02' && dataSelectShow"
                        v-model="searchObj.dateMethodDetail" :clearable="false" :format="dateformat"
                        :picker-options="{ disabledDate }" :type="dateType" :value-format="dateformat"
                        placeholder="选择日期"  :editable="false"
                        suffix-icon="el-icon-date" @change="changeTime"/>
        <el-date-picker v-if="searchObj.dateMethod == '02' && dataSelectShow" v-model="searchObj.dateMethodDetail" :clearable="false"
                        :format="dateformat" :picker-options="{ firstDayOfWeek: 1, disabledDate }" :type="dateType"
                        placeholder="选择日期"  suffix-icon="el-icon-date"  :editable="false"
                        @change="changeTimeWeek"/>
        <QuarterSelect v-if="searchObj.dateMethod == '04' && dataSelectShow" ref="quarter" :format="dateformat"
                       :showValue="searchObj.dateMethodDetail" @getQuarterValue="getQuarterValue"/>
      </div>
      <slot name="lastItem"/>
    </div>
  </div>
</template>
<script>
import dayjs from "dayjs"
import {DatePicker, Tooltip} from "element-ui"
import {mapGetters} from "vuex"
import QuarterSelect from "../../views/common/quarterSelect/quarterSelect"

let weekOfYear = require("dayjs/plugin/weekOfYear")
let quarterOfYear = require("dayjs/plugin/quarterOfYear")
let isoWeeksInYear = require("dayjs/plugin/isoWeeksInYear")
let isLeapYear = require("dayjs/plugin/isLeapYear") // dependent on isLeapYear plugin
let isoWeek = require("dayjs/plugin/isoWeek")
dayjs.extend(isoWeek)
dayjs.extend(isoWeeksInYear)
dayjs.extend(isLeapYear)
dayjs.extend(weekOfYear)
dayjs.extend(quarterOfYear)

export const ENERGY_MODES = [
  {key: "电", value: "electric", icon: "energy1", iconAct: "energyAct1"},
  {key: "水", value: "02", icon: "energy2", iconAct: "energyAct2", disabled: true},
  {key: "气", value: "03", icon: "energy3", iconAct: "energyAct3", disabled: true}
]

export const TIME_LIST = [
  {value: "01", key: "日"},
  {value: "02", key: "周"},
  {value: "03", key: "月"},
  {value: "04", key: "季度"},
  {value: "05", key: "年"}
]

export default {
  name: "assetsTree",
  components: {
    elTooltip: Tooltip,
    elDatePicker: DatePicker,
    QuarterSelect
  },
  props: {
    timeList: {
      type: Array,
      default: () => TIME_LIST
    },
    energyModes: {
      type: Array,
      default: () => ENERGY_MODES
    }
  },
  data() {
    return {
      dataSelectShow: true,
      searchObj: {
        dateMethod: "",
        dateMethodDetail: "",
        energyType: "",
        energyUnit: ""
      },
      dateType: "",
      dateformat: "",
      dateMap: {
        "01": {format: "yyyy-MM-dd", value: "date"},
        "02": {format: "yyyy第WW周", value: "week"},
        "03": {format: "yyyy-MM", value: "month"},
        "04": {format: "yyyy第Q季度", value: "season"},
        "05": {format: "yyyy", value: "year"}
      }
    }
  },
  computed: {...mapGetters("login", ["getStationCode"])},
  mounted() {
    this.defaultSelectFirst()
  },
  methods: {
    getQuarterValue(e) {
      this.searchObj.dateMethodDetail = e.date
      this.$emit("search", this.searchObj)
    },
    disabledDate(date) {
      const today = new Date(new Date().toLocaleDateString())
      if (this.searchObj.dateMethod === "02") {
        const day = today.getDay() || 7 // 星期天 getDay = 0
        const thisWeekLastDay = today.getTime() + (7 - day) * 24 * 60 * 60 * 1000
        return date.getTime() > thisWeekLastDay
      }
      return date.getTime() > today.getTime()
    },
    changeModeDate(mode) {
      this.searchObj.energyUnit = mode.unit
      this.searchObj.energyType = mode.energyType
      // this.$emit("search", this.searchObj)
      this.$emit("changeEnergy", this.searchObj)
    },
    changeTimeWeek(e) {
      const startTime = e && dayjs(e).startOf("week").add(1, "day").format("YYYY-MM-DD") 
      const endTime = e && dayjs(e).endOf("week").add(1, "day").format("YYYY-MM-DD") 
      this.$emit("search", {...this.searchObj, dateMethodDetail: this.formatWeek(e), startTime, endTime})
    },
    changeTime(e) {
      this.searchObj.dateMethodDetail = e
      this.$emit("search", this.searchObj)
    },
    changeType(e) {
      this.dataSelectShow = false
      this.dateformat = this.dateMap[e].format
      this.dateType = this.dateMap[e].value
      this.searchObj.startTime = ""
      this.searchObj.endTime = ""
      if (this.dateType === "date" || this.dateType === "month" || this.dateType === "year") {
        this.$set(this.searchObj, "dateMethodDetail", dayjs(new Date()).format(this.dateformat.toUpperCase()))
      } else if (this.dateType === "week") {
        const newWeek = new Date()
        const weekday = newWeek.getDay()
        const week = 0
        const we = weekday === 0 ? week - 1 : week
        const startTime = newWeek && dayjs(newWeek).add(we, "week").startOf("week").add(1, "day").format("YYYY-MM-DD") 
        const endTime = newWeek && dayjs(newWeek).add(we, "week").endOf("week").add(1, "day").format("YYYY-MM-DD") 
        this.$set(this.searchObj, "dateMethodDetail", newWeek)
        this.$set(this.searchObj, "startTime", startTime)
        this.$set(this.searchObj, "endTime", endTime)
      } else if (this.dateType === "season") {
        this.searchObj.dateMethodDetail = this.formatSeasonQuarter(new Date())
      }
      let {dateMethodDetail} = this.searchObj
      dateMethodDetail = this.dateType === "week" ? this.formatWeek(dateMethodDetail) : dateMethodDetail
      this.$emit("search", {...this.searchObj, dateMethodDetail})
      this.$nextTick(() => {
        this.dataSelectShow = true
      })
    },
    formatSeasonQuarter(date) {
      return dayjs(date).year() + "-" + dayjs(date).quarter()
    },
    formatWeek(date) {
      return dayjs(date).get("year") + "-" + dayjs(date).week()
    },
    defaultSelectFirst() {
      this.searchObj.dateMethod = this.timeList[0].value
      // this.searchObj.energyType = this.energyModes[0].value
      this.changeType(this.timeList[0].value)
    }
  },
  watch: {
    timeList() {
      if (this.timeList.length > 0) {
        this.defaultSelectFirst() 
      }
    },
    energyModes() {
      if (this.energyModes.length) {
        this.changeModeDate(this.energyModes[0])
      }
    }
  }
}
</script>

<style lang="less" scoped>
.search {
  padding: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
  width: 100%;

  .searchItem {
    display: flex;
    align-items: center;
    font-size: 1.2rem;
    padding-bottom: 16px;
    color: var(--fontColorRegular);

    .energys {
        display: flex;
        overflow: auto;
        button {
          width: 40px;
          height: 40px;
          border-radius: 4px;
          background: var(--backgroundWhole);
          display: flex;
          align-items: center;
          justify-content: center;
          &+button{
            margin-left: 16px;
          }
        }
        .act {
          border: 1px solid var(--themeColor) !important;
          background: var(--themeColorAlpha10Per);
        }
      }

    > span {
      flex-shrink: 0;
      margin-right: 16px;
      font-size: 14px;
      color: var(--fontColorTitle);
    }

    > div {
      width: 100%;
      display: flex;
    }
  }
}

/deep/ .el-input,
.el-input__inner {
  margin-left: 10px;
  line-height: 40px;
  height: 40px;
}

.mode-btn-group {
  display: flex;
  text-align: right;
  justify-content: flex-start;
  //width: 235px !important;
}

.data-mode {
  color: var(--border);
  border-radius: 3px !important;
  width: 18% !important;
  // padding: 0 5px;
  margin-left: 10px !important;

  &.is-active {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per) !important;
    border: 1px solid var(--themeColor)!important;
  }
}

.buttonICON {
  vertical-align: middle;
  width: 24px;
  height: 24px;
}
/deep/.el-radio{
  margin:0 10px 0 5px ;
  line-height: 36px;
  width: 26%;
}
.checkBox {
  // display: inline-block!important;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  border: 1px solid var(--border);
  border-radius: 4px;
  outline: 0;
  // margin-left: 10px;
  padding:0 5px;
  // justify-content: space-around;
  width: 100%;
}
.operIcon {
  width: 24px;
  height: 24px;
}
/deep/ .el-input, .el-input__inner{
  margin-left: 0;
}
</style>
