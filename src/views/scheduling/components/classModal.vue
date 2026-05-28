<template>
  <iw-modal title="班次设置" :visible="visible" @close="handleClose" :width="'35%'">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="date_text" label="班次" width="100">
        <template slot-scope="scope">
          <div v-if="scope.row.date_text == '早'" class="date_box" style="background-color: #0080FF;"></div>
          <div v-if="scope.row.date_text == '中'" class="date_box" style="background-color: #F2A230;"></div>
          <div v-if="scope.row.date_text == '晚'" class="date_box" style="background-color: #00D8C3;"></div>
          <div class="date_text">{{ scope.row.date_text }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="date_time" label="起止日期" width="400">
        <template slot-scope="scope">
          <el-time-picker is-range v-model="scope.row.date_time" range-separator="至" start-placeholder="开始时间" 
          :format="'HH:mm'" value-format="HH:mm" @change="timeChange(scope.row,scope.$index)"
          end-placeholder="结束时间" placeholder="选择时间范围" :disabled="scope.row.status == 0||scope.row.disable">
          </el-time-picker>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.status" active-text="启用" inactive-text="禁用" 
          :active-value="1" :inactive-value="0" :disabled="scope.row.disable"
          ></el-switch>
        </template>
      </el-table-column>
    </el-table>
    <template slot="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确认</el-button>
    </template>
  </iw-modal>
</template>

<script>
import iwModal from "components/iw/iwModal"
import {Table, TableColumn, TimePicker} from "element-ui"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {flatten, isEqual, map, orderBy} from "lodash"
import moment from "moment"
export default {
  components: {
    iwModal,
    elTable: Table,
    elTableColumn: TableColumn,
    elTimePicker: TimePicker
  },
  props: {
    visible: Boolean,
    currentMonthDate: String,
    classSetting: Array
  },
  data() {
    return {
      firstCurrentMonth: moment().format("YYYY-MM"),
      tableData: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    visible() {
      if (this.visible) {
        this.loadClasses()
      }
    }
  },
  methods: {
    // 查询所有班次
    loadClasses() {
      http(api.findClasses, {
        projectId: this.getStationCode,
        date: this.currentMonthDate ? this.currentMonthDate : this.firstCurrentMonth,
        status: null //查询全部
      }).then(res => {
        const dateTextMap = {morning: "早", middle: "中", evening: "晚"}
        this.tableData = res?.map(element =>
          ({...element, date_time: [element.startTime, element.endTime], date_text: dateTextMap[element.shift]}))
      })
    },
    timeChange(row, index) {
      this.tableData[index].startTime = row.date_time[0]
      this.tableData[index].endTime = row.date_time[1]
    },
    handleClose() {
      this.$emit("update:visible", false)
    },
    handleCancel() {
      this.$emit("update:visible", false)
    },
    isValidTimeSet() {
      let usefulTime = this.tableData.filter(item => !!item.status)
      const timesOrderByStart = flatten(orderBy(usefulTime, ["startTime"], ["asc"])
        .map(item => item.date_time))
      const times = orderBy(flatten(map(usefulTime, "date_time")))
      return isEqual(timesOrderByStart, times)
    },
    // 班次设置
    handleConfirm() {
      if (!this.isValidTimeSet()) {
        this.$message.error("已启用的班次时间设置不能重叠")
      } else {
        http(api.classesSet, {
          projectId: this.getStationCode,
          shiftsDefines: this.tableData,
          date: this.currentMonthDate ? this.currentMonthDate : this.firstCurrentMonth
        }).then(() => {
          this.$message({
            type: "success",
            message: "班次设置成功"
          })
        })
        this.$emit("getDayTime", this.tableData)
        this.$emit("update:visible", false)
      }
    }
  }
}
</script>

<style scoped lang="less">
.classBox {
  width: 100%;
  height: 264px;
  border: 1px solid var(--border);
  margin: 10px auto;
}

.date_box {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.date_text {
  margin: 0 8px;
  font-size: 16px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  color: var(--fontColorTitle);
  line-height: 16px;
}
</style>
