<template>
  <div class="demo-drawer__content">
    <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelData">
      <el-form-item label="联系方式" prop="phone">
        <el-input v-model.trim="modelData.phone" @blur="checkPhoneUnique" :maxlength="30"
          :disabled="modalType == 2"></el-input>
      </el-form-item>
      <el-form-item label="姓名" prop="name">
        <el-input v-model.trim="modelData.name" :maxlength="30"></el-input>
      </el-form-item>
      <!-- 动态生成责任人级别的表单字段 -->
      <el-form-item v-for="(val, index) in modelData.paramList" :key="index"
        :label="index === 0 ? '责任人级别' : ''" :prop="'paramList.' + index + '.personType'"
        :rules="getPersonTypeRules(index)" class="person-type-item">
        <div class="responseNav">
          <div class="responseTop">
            <el-select v-model="val.personType" placeholder="请选择责任人级别" style="width: 100%" clearable 
              @change="changePersonType(val, index)">
              <el-option v-for="(item, i) in getDynamicList(index)" :value="item.type" 
              :label="item.name+'('+item.roleName +')'" :key="i" :disabled="item.disabled"></el-option>
            </el-select>
            <span :class="val.personType?'addBtn addBtns':'addBtn'" @click="addPerson"
              v-if="modelData.paramList.length-1 == index && index < 2">+</span> 
            <span class="addBtns" v-if="modelData.paramList.length>1" @click="deletePerson(index)">-</span> 
          </div>
          <div class="responseBot" v-show="val.personType">
            <el-checkbox :true-label="1" :false-label="0" v-model="val.enableMessage"
              @change="enableMessageChange($event, index)">短信</el-checkbox>
            <el-radio-group v-model="val.messageData" class="radioTime" v-show="val.enableMessage">
              <el-radio :label="0">全天</el-radio>
              <el-radio :label="1">时间段</el-radio>
            </el-radio-group>
            <el-time-picker v-show="val.messageData == 1 && val.enableMessage" class="radioTime" 
              v-model="val.timeMessage[0]" value-format="HH:mm" format="HH:mm"/>
            <span v-show="val.messageData == 1 && val.enableMessage" style="margin-left: 16px;">至</span>
            <el-time-picker v-show="val.messageData == 1 && val.enableMessage" class="radioTime" 
             v-model="val.timeMessage[1]" value-format="HH:mm" format="HH:mm"/>
          </div>
          <div class="responseBot" v-show="val.personType">
            <el-checkbox :true-label="1" :false-label="0" v-model="val.enablePhone" 
              @change="enablePhoneChange($event, index)">电话</el-checkbox>
            <el-radio-group v-model="val.phoneData" class="radioTime" v-show="val.enablePhone">
              <el-radio :label="0">全天</el-radio>
              <el-radio :label="1">时间段</el-radio>
            </el-radio-group>
            <el-time-picker v-show="val.phoneData == 1 && val.enablePhone" class="radioTime" 
              v-model="val.timePhone[0]" value-format="HH:mm" format="HH:mm"/>
            <span v-show="val.phoneData == 1 && val.enablePhone" style="margin-left: 16px;">至</span>
            <el-time-picker v-show="val.phoneData == 1 && val.enablePhone" class="radioTime" 
             v-model="val.timePhone[1]" value-format="HH:mm" format="HH:mm"/>
          </div>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {checkPhone} from "utils/rules"
import {Checkbox, RadioGroup, TimePicker} from "element-ui"
import {sm4Encrypt} from "utils/sm4Util"
export default {
  components: {
    elTimePicker: TimePicker,
    elCheckbox: Checkbox,
    elRadioGroup: RadioGroup
  },
  props: {
    modalType: Number, // 1新增 2修改
    form: Object, // 表单数据
    triggerModes: Array
  },
  data(){
    return {
      phoneEncryption: "",
      personList: [],
      modelData: {
        name: "", // 用户姓名，
        phone: "", // 用户联系方式
        paramList: [{
          personType: "", // 责任人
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
        }]
      },
      rules: {
        name: [ 
          {required: true, message: "请输入姓名", trigger: "blur"}
        ],
        phone: [
          {required: true, message: "请输入联系方式", trigger: "blur"},
          {validator: this.modalType == 1 ? checkPhone : "", trigger: "blur"}
        ]
      },
      showLocationModal: false, // 显示位置选择弹窗
      loadingBtn: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    selectedValues() {
      let arr = []
      this.modelData.paramList.forEach(item => {
        arr.push(item.personType)
      })
      return arr.filter(Boolean)
    },
    // 第一个下拉框的可用选项
    availableOptions0() {
      return this.personList.map(item => ({
        ...item,
        disabled: this.selectedValues.includes(item.type) && this.modelData.paramList[0]?.personType !== item.type
      }))
    },
    // 第二个下拉框的可用选项
    availableOptions1() {
      return this.personList.map(item => ({
        ...item,
        disabled: this.selectedValues.includes(item.type) && this.modelData.paramList[1]?.personType !== item.type
      }))
    },
    // 第三个下拉框的可用选项
    availableOptions2() {
      return this.personList.map(item => ({
        ...item,
        disabled: this.selectedValues.includes(item.type) && this.modelData.paramList[2]?.personType !== item.type
      }))
    }
  },
  mounted() {
    this.loadingBtn = false
    this.sysAccountList()
    this.initData()
  },
  methods: {
    initData() {
      if(this.modalType == 2){
        this.form.paramList.forEach(item => {
          this.$set(item, "timePhone", item.timePhoneStart && item.timePhoneEnd ? [item.timePhoneStart, item.timePhoneEnd] : [])
          this.$set(item, "timeMessage", item.timeMessageStart && item.timeMessageEnd ? [item.timeMessageStart, item.timeMessageEnd] : [])
        })
        this.$set(this.modelData, "name", this.form.name)
        this.$set(this.modelData, "phone", this.form.phone)
        this.$set(this, "phoneEncryption", this.form.phoneEncryption)
        this.$set(this.modelData, "paramList", this.form.paramList)
      }else{
        this.modelData = {
          name: "", // 用户姓名，
          paramList: [{
            personType: "", // 责任人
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
          }]
        }
      }
    },
    enableMessageChange(val, index){
      if(val){
        this.modelData.paramList[index].messageData = 0
      }
    },
    enablePhoneChange(val, index){
      if(val){
        this.modelData.paramList[index].phoneData = 0
      }
    },
    changePersonType(value, index){
      if (value.personType == "" && index > 0) {
        this.modelData.paramList.splice(index, 1)
        value.timePhone = []
        value.timeMessage = []
        value.enablePhone = 0
        value.enableMessage = 0
        value.phoneData = 0
        value.messageData = 0
      } else if (value.personType == "" && index == 0) {
        value.timePhone = []
        value.timeMessage = []
        value.enablePhone = 0
        value.enableMessage = 0
        value.phoneData = 0
        value.messageData = 0
      }
    },
    checkPhoneUnique(){
      let params =  {
        phone: sm4Encrypt(this.modelData.phone), 
        projectId: this.getStationCode, 
        id: this.form.id
      }
      http(api.checkPhoneUnique, params).then(res => {
        if (res) {
          this.modelData.name = res
        }
      }).catch(() => {
        this.modelData.phone = ""
      })
    },
    addPerson(){
      const lastItem = this.modelData.paramList[this.modelData.paramList.length - 1]
      
      // 检查责任人级别是否选择
      if(!lastItem.personType){
        this.$message.warning("请选择责任人级别")
        return
      }
      // 添加新的责任人级别
      this.modelData.paramList.push({
        personType: "", // 责任人
        enablePhone: 0,
        enableMessage: 0,
        phoneData: 0, // 电话radio选择
        messageData: 0, // 短信radio选择
        timePhone: [],
        timeMessage: []
      })
    },
    deletePerson(index){
      this.modelData.paramList.splice(index, 1)
    },
    getDynamicList(index) {
      return this["availableOptions" + index]
    },
    // 获取责任人级别的校验规则
    getPersonTypeRules(index) {
      return [
        {
          required: true,
          validator: (rule, value, callback) => {
            const item = this.modelData.paramList[index]
            if (!item || !item.personType) {
              return callback(new Error(`请选择第${index + 1}个责任人级别`))
            }
            
            // 检查短信和电话是否都勾选
            // if (item.enablePhone !== 1 || item.enableMessage !== 1) {
            //   return callback(new Error(`第${index + 1}个责任人必须同时勾选短信和电话`))
            // }
            
            // 检查电话时间段
            // if (item.enablePhone === 1 && item.phoneData === 1) {
            //   if (!item.timePhone || item.timePhone.length !== 2 || !item.timePhone[0] || !item.timePhone[1]) {
            //     return callback(new Error(`第${index + 1}个责任人请选择完整的电话时间段`))
            //   }
            // }
            
            // 检查短信时间段
            // if (item.enableMessage === 1 && item.messageData === 1) {
            //   if (!item.timeMessage || item.timeMessage.length !== 2 || !item.timeMessage[0] || !item.timeMessage[1]) {
            //     return callback(new Error(`第${index + 1}个责任人请选择完整的短信时间段`))
            //   }
            // }
            
            callback()
          },
          trigger: "change"
        }
      ]
    },
    checkTimeDataExist(item) {
      return new Promise((resolve, reject) => {
        // 检查电话时间段
        const isPhoneTimeInvalid = item.phoneData == 1 && 
          item.enablePhone == 1 && 
          !this.isTimeRangeValid(item.timePhone)
        
        // 检查短信时间段
        const isMessageTimeInvalid = item.messageData == 1 && 
          item.enableMessage == 1 && 
          !this.isTimeRangeValid(item.timeMessage)
        
        if (isPhoneTimeInvalid || isMessageTimeInvalid) {
          reject(new Error("请选择时间段"))
        } else {
          resolve()
        }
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
    },
    //新增
    confirmAdd() {
      this.loadingBtn = true
      this.$refs.modelData.validate((valid) => {
        if (valid) {
          Promise.all(this.modelData.paramList.map(item => this.checkTimeDataExist(item))).then(() => {
            if (this.modalType == 1) {
              this.sysAccountAdd()
            } else {
              this.sysAccountUpdate()
            }
          }).catch((error) => {
            this.$message.warning(error.message)
            this.loadingBtn = false
          })
        } else {
          return false
        }
      })
    },
    // 新增
    sysAccountAdd() {
      // const lastItem = this.modelData.paramList[this.modelData.paramList.length - 1]
      // // 检查短信和电话是否都勾选
      // if(lastItem.enablePhone !== 1 || lastItem.enableMessage !== 1){
      //   this.$message.warning("请勾选短信和电话")
      //   return
      // }
      let paramList = []
      this.modelData.paramList.forEach(item => {
        let obj = {
          personName: this.personList.filter(items => items.type == item.personType)[0]?.roleName,
          personType: item.personType,
          enablePhone: item.enablePhone,
          enableMessage: item.enableMessage, 
          phoneData: item.enablePhone ? item.phoneData : null,
          messageData: item.enableMessage ? item.messageData : null,
          timePhoneStart: item.enablePhone ? (item.timePhone.length ? item.timePhone[0] : "") : "",
          timePhoneEnd: item.enablePhone ? (item.timePhone.length ? item.timePhone[1] : "") : "",
          timeMessageStart: item.enableMessage ? (item.timeMessage.length ? item.timeMessage[0] : "") : "",
          timeMessageEnd: item.enableMessage ? (item.timeMessage.length ? item.timeMessage[1] : "") : ""
        }
        paramList.push(obj)
      })
      let obj = {
        projectId: this.getStationCode,
        ...this.modelData,
        phone: sm4Encrypt(this.modelData.phone),
        paramList: paramList
      }
      this.$refs.modelData.validate((valid) => {
        if (valid) {
          http(api.saveResponsiblePerson, obj).then(() => {
            this.$message.success("新增成功")
            this.loadingBtn = false
            this.$emit("close", this.loadingBtn)
          })
        } else {          
          this.loadingBtn = false
        }
      })
    },
    // 修改
    sysAccountUpdate(){
      // const lastItem = this.modelData.paramList[this.modelData.paramList.length - 1]
      // // 检查短信和电话是否都勾选
      // if(lastItem.enablePhone !== 1 || lastItem.enableMessage !== 1){
      //   this.$message.warning("请勾选短信和电话")
      //   return
      // }
      let paramList = []
      this.modelData.paramList.forEach(item => {
        let obj = {
          personName: this.personList.filter(items => items.type == item.personType)[0]?.roleName,
          personType: item.personType,
          enablePhone: item.enablePhone,
          enableMessage: item.enableMessage, 
          phoneData: item.enablePhone ? item.phoneData : null,
          messageData: item.enableMessage ? item.messageData : null,
          timePhoneStart: item.enablePhone ? (item.timePhone.length ? item.timePhone[0] : "") : "",
          timePhoneEnd: item.enablePhone ? (item.timePhone.length ? item.timePhone[1] : "") : "",
          timeMessageStart: item.enableMessage ? (item.timeMessage.length ? item.timeMessage[0] : "") : "",
          timeMessageEnd: item.enableMessage ? (item.timeMessage.length ? item.timeMessage[1] : "") : ""
        }
        paramList.push(obj)
      })
      let obj = {
        projectId: this.getStationCode,
        ...this.modelData,
        phone: this.phoneEncryption,
        paramList: paramList,
        id: this.form.id
      }
      this.$refs.modelData.validate((valid) => {
        if (valid) {
          http(api.updateResponsiblePerson, obj).then(() => {
            this.$message.success("修改成功")
            this.loadingBtn = false
            this.$emit("close", this.loadingBtn)
          })
        } else {          
          this.loadingBtn = false
        }
      })
    },
    //责任人列表
    sysAccountList() {
      let obj = {
        projectId: this.getStationCode
      }
      http(api.morePersonList, obj).then((res) => {
        this.personList = res
      })
    } 
  }
}
</script>
<style scoped lang="less">
.saveForm {
  display: flex;
  flex-wrap: wrap;
  .el-form-item {
    width: 100%;
    margin-bottom: 24px;
    margin-right: 0 !important;
    /deep/.el-form-item__label{
      padding: 0 !important;
      line-height: 14px;
      padding-bottom: 8px !important;
    }
    .el-form-item__content {
      width: calc(100% - 80px);
    }
    .btnName{
      width: 100%;
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 0 32px 0 16px;
      position: relative;
      height: 40px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      .el-icon-location-outline{
        position: absolute;
        right: 16px;
        top: 10px;
        font-size: 18px;
      }
    }
    .responseNav{
      // width: 800px;
      margin-bottom: 16px;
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
        .radioTime{
          margin-left: 16px;
        }
      }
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
