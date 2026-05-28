<template>
  <el-date-picker v-model="dateRange" :picker-options="{disabledDate, onPick}" end-placeholder="结束日期"
                  range-separator="-"
                  size="small" @blur="handleBlur"
                  start-placeholder="开始日期" type="daterange">
  </el-date-picker>
</template>

<script>
import {DatePicker} from "element-ui"
import {isEmpty} from "lodash"

export default {
  name: "limitedDateRangePicker",
  components: {
    elDatePicker: DatePicker
  },
  model: {
    prop: "value",
    event: "updateValue"
  },
  props: {
    value: [Object, Array],
    limitedDays: {
      type: Number,
      default: () => 7
    }
  },
  data() {
    return {
      dateRange: "",
      pickData: {}
    }
  },
  computed: {
    dateSpan() {
      return (this.limitedDays - 1) * 24 * 60 * 60 * 1000
    }
  },
  methods: {
    disabledDate(date) {
      const today = new Date(new Date().toLocaleDateString()).getTime()
      if (date.getTime() > today) {
        return true
      }
      if (!this.pickData.minDate) {
        return false
      }
      return (date.getTime() > this.pickData.minDate.getTime() + this.dateSpan) ||
        (date.getTime() < this.pickData.minDate.getTime() - this.dateSpan)
    },
    onPick(pickedDate) {
      this.pickData = pickedDate
    },
    handleBlur() {
      this.resetPickData()
    },
    resetPickData() {
      if (isEmpty(this.dateRange)) {
        this.pickData = {}
      } else {
        this.pickData = {minDate: this.dateRange[0], maxDate: this.dateRange[1]}
      }
    }
  },
  watch: {
    dateRange() {
      this.resetPickData()
      this.$emit("updateValue", this.dateRange)
    },
    value() {
      this.dateRange = this.value
    }
  }
}
</script>

<style scoped>

</style>
