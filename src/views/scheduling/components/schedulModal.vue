<template>
  <div>
    <el-form :model="formData" :rules="rules" ref="ruleForm">
      <el-form-item prop="shift">
        <el-radio-group v-model="formData.shift" style="margin-bottom: 15px;" @input="radioChange">
          <el-radio-button v-if="classes.find(obj => obj.shift === 'morning')" label="morning">早班</el-radio-button>
          <el-radio-button v-if="classes.find(obj => obj.shift === 'middle')" label="middle">中班</el-radio-button>
          <el-radio-button v-if="classes.find(obj => obj.shift === 'evening')" label="evening">晚班</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <p class="schedule_title">运维小组<span style="color: #D92B38;">*</span></p>
      <el-form-item prop="group">
        <el-select v-model="formData.group" placeholder="请选择" @change="selectChange" multiple collapse-tags>
          <el-option v-for="item in groupArray" :key="item.groupId" :label="item.groupName" :value="item.groupId">
          </el-option>
        </el-select>
      </el-form-item>
      <p class="schedule_title">排班日期<span style="color: #D92B38;">*</span></p>
      <iwCalender ref="iwcalender" @checkedTime="checkedTime" :findSelectDate="findSelectDate"
        :currentTableDate="currentTableDate" @changeCalendar="changeCalendar" @deleteDate="deleteDate"></iwCalender>
      <el-form-item style="margin: 20px 0 10px 0; text-align: right;">
        <el-button @click="handleCancel()">取消</el-button>
        <el-button type="primary" @click="handleConfirm('ruleForm')">确认</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import iwCalender from "components/iw/iwCalender"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default {
  components: {
    iwCalender
  },
  props: {
    defaultGroup: Array,
    isShowSchedul: Boolean,
    currentTableDate: String
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      classes: [],
      rules: {
        group: [
          {required: true, message: "请选择运维小组", trigger: "change"}
        ]
      },
      groupArray: [], // 运维小组所有人员
      selectArr: [], // 选中的运维小组人员
      findSelectDate: [], // 日历中排班回显
      formData: {
        group: [],
        calenderTime: [],
        shift: "morning"
      },
      changeCalendarDate: "",
      groupRecomArray: [] // 根据排班表格第一个运维小组显示排班
    }
  },
  mounted() {
    this.getOperateGroupList()
    this.findClasses()
  },
  methods: {
    // 查询启用状态下的班次
    findClasses() {
      http(api.findClasses, {
        projectId: this.getStationCode,
        date: this.currentTableDate,
        status: 1 //只查取启用的
      }).then(res => {
        this.classes = res
        if (this.classes.find(obj => obj.shift === "morning")) {
          this.formData.shift = "morning"
        } else if (this.classes.find(obj => obj.shift === "middle")) {
          this.formData.shift = "middle"
        } else {
          this.formData.shift = "evening"
        }
      })
    },
    // 获取运维小组列表
    getOperateGroupList() {
      http(api.operateGroupList, {
        projectId: this.getStationCode
      }).then(res => {
        res.forEach(element => {
          this.groupArray.push({
            groupId: element.groupId,
            groupName: element.name
          })
          // this.formData.group[0] = this.groupArray[0].groupId
        })
        // this.formData.group[0] = this.defaultGroup[0].groupId
        // this.groupRecomArray.push({
        //   groupId: this.defaultGroup[0].groupId,
        //   groupName: this.defaultGroup[0].groupName
        // })
        // this.findScheduling([this.groupRecomArray[0]])
      })
    },
    // 查询排班设置回显
    findScheduling(initgroup) {
      let date = []
      // let currentDate = this.$refs.iwcalender.currentYear + "-" + this.$refs.iwcalender.currentMonth
      // date.push(currentDate)

      // 如果在日历中切换年月
      if (this.changeCalendarDate) {
        date.push(this.changeCalendarDate)
      } else {
        date.push(this.currentTableDate)
      }
      http(api.findSchedulingSettings, {
        projectId: this.getStationCode,
        group: initgroup || this.selectArr,
        date,
        shift: this.formData.shift
      }).then(res => {
        this.findSelectDate = res.date
      })
    },
    radioChange(val) {
      this.formData.shift = val
      this.$refs.iwcalender.clearCalender()
      if (this.selectArr.length > 0) {
        this.findScheduling()
      }
    },
    selectChange(val) {
      if (val.length > 0) {
        this.selectArr = val.map(id => this.groupArray.find(obj => obj.groupId === id))
        this.findScheduling()
      }else{
        this.$refs.iwcalender.clearCalender()
      }
    },
    checkedTime(val) {
      this.formData.calenderTime = val
    },
    changeCalendar(val) {
      this.changeCalendarDate = val
      if (this.selectArr.length > 0) {
        this.findScheduling()
      } else {
        this.findScheduling([this.groupRecomArray[0]])
      }
    },
    // 保存排班设置
    handleConfirm(formName) {
      // const filteredArr = this.formData.calenderTime.filter(date => 
      //   new Date().getTime() <=  new Date(date).getTime() + 24 * 60 * 60 * 1000)
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.formData.calenderTime.length == 0) {
            this.$message({
              type: "warning",
              message: "请选择排班日期"
            })
          } else {
            http(api.saveSchedulingSettings, {
              projectId: this.getStationCode,
              group: this.selectArr?.length > 0 ? this.selectArr : [this.groupRecomArray[0]],
              date: this.formData.calenderTime,
              shift: this.formData.shift,
              single: false
            }).then(res => {
              if (res) {
                this.$message({
                  type: "success",
                  message: "排班设置成功"
                })
                this.$parent.$parent.$parent.loadData()
                this.$emit("onCancel")
                this.$emit("getSchedulingSet", this.formData)
                this.$refs.iwcalender.clearCalender()
              }
            })
          }
        }
      })
    },
    // 取消
    handleCancel() {
      this.$emit("onCancel")
    },
    // 删除日历
    deleteDate(filteredArray) {
      http(api.deleteSchedulingSettings, {
        projectId: this.getStationCode,
        groupId: this.selectArr?.length > 0 ? this.selectArr[0].groupId : this.groupRecomArray[0].groupId,
        date: filteredArray[0],
        shift: this.formData.shift
      }).then(() => {
        this.$message({
          type: "success",
          message: "删除成功"
        })
        this.$parent.$parent.$parent.loadData()
      })
    }
  }
}
</script>

<style scoped lang="less">
.el-select {
  display: block;
  margin-bottom: 15px;
}

.schedule_title {
  margin-bottom: 10px;
  font-size: 14px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  color: var(--fontColorTitle);
}

::v-deep .el-radio-button__orig-radio:checked+.el-radio-button__inner {
  color: var(--background1stLvContainer);
}

::v-deep .el-radio-button__inner {
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  color: var(--fontColorRegular);
}

::v-deep .el-radio-button:first-child .el-radio-button__inner {
  border-left: 1px solid var(--border);
}

::v-deep .el-form-item__content {
  margin-left: 0 !important;
}

.el-form-item {
  margin-bottom: 0;
}

::v-deep .el-form-item__error {
  position: absolute;
  top: 70%;
}
</style>
