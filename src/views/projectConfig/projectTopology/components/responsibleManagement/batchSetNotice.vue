<template>
  <div class="responseNav">
    <p class="tips">此操作会将所选责任人所有责任人级别的通知方式重新设置。</p>
    <div class="responseBot">
      <el-checkbox :true-label="1" :false-label="0" v-model="modelData.enableMessage"
        @change="enableMessageChange">短信</el-checkbox>
      <el-radio-group v-model="modelData.messageData" class="radioTime" v-show="modelData.enableMessage">
        <el-radio :label="0">全天</el-radio>
        <el-radio :label="1">时间段</el-radio>
      </el-radio-group>
      <el-time-picker v-show="modelData.messageData == 1 && modelData.enableMessage" class="radioTime" 
        v-model="modelData.timeMessage[0]" value-format="HH:mm" format="HH:mm"/>
      <span v-show="modelData.messageData == 1 && modelData.enableMessage" style="margin-left: 16px;">至</span>
      <el-time-picker v-show="modelData.messageData == 1 && modelData.enableMessage" class="radioTime" 
        v-model="modelData.timeMessage[1]" value-format="HH:mm" format="HH:mm"/>
    </div>
    <div class="responseBot">
      <el-checkbox :true-label="1" :false-label="0" v-model="modelData.enablePhone" 
        @change="enablePhoneChange">电话</el-checkbox>
      <el-radio-group v-model="modelData.phoneData" class="radioTime" v-show="modelData.enablePhone">
        <el-radio :label="0">全天</el-radio>
        <el-radio :label="1">时间段</el-radio>
      </el-radio-group>
      <el-time-picker v-show="modelData.phoneData == 1 && modelData.enablePhone" class="radioTime" 
        v-model="modelData.timePhone[0]" value-format="HH:mm" format="HH:mm"/>
      <span v-show="modelData.phoneData == 1 && modelData.enablePhone" style="margin-left: 16px;">至</span>
      <el-time-picker v-show="modelData.phoneData == 1 && modelData.enablePhone" class="radioTime" 
        v-model="modelData.timePhone[1]" value-format="HH:mm" format="HH:mm"/>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Checkbox, RadioGroup, TimePicker} from "element-ui"
export default {
  components: {
    elTimePicker: TimePicker,
    elCheckbox: Checkbox,
    elRadioGroup: RadioGroup
  },
  props: {
    multipleSelection: Array // 多选
  },
  data(){
    return {
      modelData: {
        enablePhone: 0, // 电话Checkbox开关
        enableMessage: 0, // 短信Checkbox开关
        phoneData: 0, // 电话radio选择
        messageData: 0, // 短信radio选择
        timePhone: [],
        timePhoneStart: "",
        timePhoneEnd: "",
        timeMessage: [],
        timeMessageStart: "",
        timeMessageEnd: ""
      },
      loadingBtn: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      this.modelData = {
        enablePhone: 0, // 电话Checkbox开关
        enableMessage: 0, // 短信Checkbox开关
        phoneData: 0, // 电话radio选择
        messageData: 0, // 短信radio选择
        timePhone: [],
        timePhoneStart: "",
        timePhoneEnd: "",
        timeMessage: [],
        timeMessageStart: "",
        timeMessageEnd: ""
      }
    },
    enableMessageChange(){
      this.modelData.messageData = 0
    },
    enablePhoneChange(){
      this.modelData.phoneData = 0
    },
    confirmBatchSet() {
      // if (this.modelData.enablePhone == 0 && this.modelData.enableMessage == 0) {
      //   this.$message.warning("请选择通知方式")
      //   return false
      // }
      const isPhoneTimeInvalid = this.modelData.phoneData == 1 && 
        this.modelData.enablePhone == 1 && 
        !this.isTimeRangeValid(this.modelData.timePhone)
      
      // 检查短信时间段
      const isMessageTimeInvalid = this.modelData.messageData == 1 && 
        this.modelData.enableMessage == 1 && 
        !this.isTimeRangeValid(this.modelData.timeMessage)
      
      if (isPhoneTimeInvalid || isMessageTimeInvalid) {
        this.$message.warning("请选择时间段")
        return false
      } 
      let idList = []
      this.multipleSelection.forEach(item => {
        idList.push(item.id)
      })
      let obj = {
        projectId: this.getStationCode,
        idList,
        params: {
          ...this.modelData,
          phoneData: this.modelData.enablePhone ? this.modelData.phoneData : null,
          messageData: this.modelData.enableMessage ? this.modelData.messageData : null,
          timePhoneStart: this.modelData.enablePhone ? (this.modelData.timePhone.length 
            ? this.modelData.timePhone[0] : "") : "",
          timePhoneEnd: this.modelData.enablePhone ? (this.modelData.timePhone.length 
            ? this.modelData.timePhone[1] : "") : "",
          timeMessageStart: this.modelData.enableMessage ? (this.modelData.timeMessage.length 
            ? this.modelData.timeMessage[0] : "") : "",
          timeMessageEnd: this.modelData.enableMessage ? (this.modelData.timeMessage.length 
            ? this.modelData.timeMessage[1] : "") : ""
        }
      }
      console.log(obj)
      http(api.batchSetNotice, obj).then(() => {
        this.$message.success("设置成功")
        this.$emit("closeBatchNotice")
      })
    },
    // 检查时间段是否有效
    isTimeRangeValid(timeArray) {
      // 时间段需要有两个有效的时间值（不为null/undefined/空字符串）
      if (!timeArray || timeArray.length < 2) {
        return false
      }
      
      const [startTime, endTime] = timeArray
      // 开始时间和结束时间都必须有值
      return startTime && endTime && startTime.trim() !== "" && endTime.trim() !== ""
    }
  }
}
</script>
<style scoped lang="less">
.responseNav{
  // width: 800px;
  margin: 20px 0 16px 0;
  .tips{
    font-size: 16px;
    color: var(--fontColorTitle);
    margin-bottom: 16px;
  }
  .responseTop{
    display: flex;
    margin-bottom: 16px;
    span{
      font-size: 22px;
      cursor: pointer;
    }
    .addBtn{
      color: var(--fontColorDisabled);
      margin-left: 10px;
    }
    .addBtns{
      color: var(--fontColorTitle);
      margin-left: 10px;
    }
  }
  .responseBot{
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    height: 40px;
    .radioTime{
      margin-left: 16px;
    }
  }
}
/deep/.el-form-item__error{
  top: 42px !important;
}
::v-deep .el-input{
  width: 100%;
}
::v-deep .el-select{
  width: 100% !important;
}
.el-radio-group{
  font-size: 16px;
}
::v-deep .radioTime.el-input{
  width: 100px;
}
</style>
