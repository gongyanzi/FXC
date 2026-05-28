<template>
  <iw-drawer class="iw-drawer-body" size="50%" :visible="visible" :title="title" @close="handleClose">
    <el-form v-if="visible" :model="formData" ref="ruleForm" :rules="rules" :label-position="'top'">
      <el-form-item label="计费周期" prop="time" :rules="formData.permanentFlag == 1 ? [] : rules.time">
        <el-date-picker v-model="formData.time" type="monthrange" range-separator="至" start-placeholder="开始时间"
          value-format="yyyy-MM" end-placeholder="结束时间" style="margin-right: 25px;" @change="timeChange">
        </el-date-picker>
        <el-radio v-model="formData.permanentFlag" :label="1" @input="radioInput" style="margin-right: 0">永久</el-radio>
      </el-form-item>
      <el-form-item label="用户类型" prop="userType">
        <el-select v-model="formData.userType" placeholder="请选择" clearable>
          <el-option v-for="item in userTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item style="margin-top: 30px;">
        <el-radio-group v-if="title == '添加计费方案'" v-model="tabPosition">
          <el-radio-button v-if="electricityTypeList.includes('电度电费')" label="1" 
          :disabled="(formData.demandCapacityValue == '' || formData.demandCapacityValue == null)
            && formData.demandBillingMode == 1"> 电度电费</el-radio-button>
          <el-radio-button v-if="electricityTypeList.includes('基本电费')" label="2">基本电费</el-radio-button>
        </el-radio-group>
        <el-radio-group v-else v-model="tabPosition">
          <el-radio-button :label="1" :disabled="(formData.demandCapacityValue == ''
            || formData.demandCapacityValue == null) && formData.demandBillingMode == 1">电度电费</el-radio-button>
          <el-radio-button :label="2">基本电费</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="tabPosition == '1'" label="电度电价">
        <div class="charging">
          <div>
            <span>计费标准：</span>
            <el-radio-group v-model="formData.degreeFreightBasis" @input="radioDegreeBasis">
              <el-radio :label="item.key" :key="item.key" v-for="item in billingBasisList">{{ item.name }}</el-radio>
            </el-radio-group>
          </div>
          <div>
            <span>计费模式：</span>
            <el-radio-group v-model="formData.degreeBillingMode">
              <el-radio :label="item.key" :key="item.key" v-for="item in billingModeList">{{ item.name }}</el-radio>
            </el-radio-group>
          </div>
        </div>
      </el-form-item>
      <div v-if="tabPosition == '2'">
        <el-alert v-if="formData.degreeFreightBasis == 0" show-icon type="warning"
          title="电度电费选择按用电量计费，因此不支持基本电费设置。"></el-alert>
        <el-alert v-else show-icon type="warning">
          <div slot="title">
              <p>1. 基本电费收取范围：受电变压器容量在315kVA以及以上的大工业用电</p>
              <p>2. 计费模式若按照合同最大需量，超过105%部分的基本电费加一倍收取</p>
            </div>
        </el-alert>
        <el-form-item v-if="formData.degreeFreightBasis == 1" label="计费标准" prop="demandBillingMode"
          style="margin-bottom: 15px;">
          <el-radio-group v-model="formData.demandBillingMode" @input="radioinput">
            <el-radio :label="item.key" :key="item.key" v-for="item in billingMode">{{ item.name }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="formData.demandBillingMode == 1 && formData.degreeFreightBasis == 1" label="合同最大需量"
          prop="demandCapacityValue">
          <iw-input-with-unit v-model="formData.demandCapacityValue" type="number" unit="kW" :decimalPoint="4"
            placeholder="请输入合同最大需量" :max-length="10" @change="inputchange" />
        </el-form-item>
        <!-- <feedPriceTable :formData="formData" @handleBindOrUnbind="handleBindOrUnbind">
        </feedPriceTable> -->
      </div>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit" :loading="loading">确认</el-button>
    </div>
  </iw-drawer>
</template>
<script>

import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {DatePicker, Alert} from "element-ui"
import IwDrawer from "components/iw/iwDrawer"
import {uniq} from "lodash"
// import feedPriceTable from "./feedPriceTable.vue"
import iwInputWithUnit from "components/iw/iwInputWithUnit"
export default {
  name: "electricPriceDrawer",
  components: {
    elAlert: Alert,
    elDatePicker: DatePicker,
    // feedPriceTable,
    iwInputWithUnit,
    IwDrawer
  },
  props: {
    visible: Boolean,
    title: String,
    electricityTypeList: Array,
    editFrom: Object,
    voltageLevelObj: [Object, String]
  },
  data() {
    return {
      loading: false,
      formData: {
        degreeFreightBasis: 0,
        degreeBillingMode: 0,
        demandBillingMode: 0,
        demandCapacityValue: null,
        bindList: []
      },
      tabPosition: "1",
      billingBasisList: [
        {
          name: "按用电量",
          key: 0
        },
        {
          name: "按电压等级",
          key: 1
        }
      ],
      billingModeList: [
        {
          name: "统一电价",
          key: 0
        },
        {
          name: "阶梯电价",
          key: 1
        }
      ],
      billingMode: [
        {
          name: "按变压器容量",
          key: 0
        },
        {
          name: "按合同最大需量",
          key: 1
        },
        {
          name: "按实际最大需量",
          key: 2
        }
      ],
      userTypeList: [],
      rules: {
        permanentFlag: [{required: true, message: "请选择计费周期", trigger: "change"}],
        time: [{required: true, message: "请选择计费周期", trigger: "change"}],
        userType: [{required: true, message: "请选择用户类型", trigger: "change"}],
        demandCapacityValue: [{required: true, message: "请输入合同最大需量", trigger: "blur"}],
        demandBillingMode: [{required: true, message: "请选择计费标准", trigger: "change"}]
      },
      tableData: [],
      multipleSelection: []
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    editFrom: {
      deep: true,
      handler(val) {
        this.formData = JSON.parse(JSON.stringify(val))
      }
    }
  },
  mounted() {
    this.getUserTypes()
  },
  methods: {
    radioDegreeBasis(val) {
      if (this.formData.demandBillingMode == null || this.formData.demandBillingMode == "") {
        if (val == 1) {
          this.$set(this.formData, "demandBillingMode", 0)
        }else{
          this.$set(this.formData, "demandBillingMode", "")
        }
      }
      this.$emit("degreeBasisRadio", val)
    },
    getUserTypes() {
      http(api.getUserType, {dictCode: "user_category"}).then(res => {
        this.userTypeList = res
      })
    },
    timeChange(val) {
      this.formData.time = val
      this.$set(this.formData, "permanentFlag", 0)
    },
    radioInput(val) {
      this.formData.permanentFlag = val
      this.$set(this.formData, "time", [])
      this.$nextTick(() => {
        this.$refs.ruleForm.clearValidate("time") // 只清除清除验证
      })
    },
    handleBindOrUnbind(val) {
      val.bindList.forEach(element => {
        element.name = element.breakerName
        element.position = element.domainPath
        element.capacityValue = element.capacity
      })
      this.formData.bindList = val.bindList
    },
    submit() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          if (this.title == "编辑计费方案") {
            this.updateSave()
          } else {
            this.addSave()
          }
        }
      })
    },
    addSave() {
      if (this.formData.degreeFreightBasis == 1 && this.voltageLevelObj.paramValue == null) {
        this.$message.warning("请设置电压等级")
        return
      }
      this.loading = true
      let obj = {}
      obj = {
        projectId: this.getStationCode,
        ...this.formData,
        userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
        billingStartTime: this.formData.time[0],
        billingEndTime: this.formData.time[1]
      }
      // 如果计费标准选择 “按电压等级” 并且有 “基本电费的tab” ，要把基本电费的 “计费标准” 加上
      if (this.formData.degreeFreightBasis == 1 && this.electricityTypeList.includes("基本电费")) {
        obj.demandBillingMode = this.formData.demandBillingMode
      }
      if (this.formData.degreeFreightBasis == 0) {
        obj.bindList = []
        obj.demandCapacityValue = ""
        obj.demandBillingMode = ""
      }else{
        obj.bindList = uniq(this.formData.bindList)
      }
      // // 如果选择电度电费
      // if (this.tabPosition == "1") {
      //   obj = {
      //     projectId: this.getStationCode,
      //     permanentFlag: this.formData.permanentFlag, // 永久
      //     billingStartTime: this.formData.time[0],
      //     billingEndTime: this.formData.time[1],
      //     userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
      //     userType: this.formData.userType,
      //     degreeFreightBasis: this.formData.degreeFreightBasis, // 计费标准
      //     degreeBillingMode: this.formData.degreeBillingMode // 计费模式
      //   }
      //   // 如果计费标准选择 “按电压等级” 并且有 “基本电费的tab” ，要把基本电费的 “计费标准” 加上
      //   if (this.formData.degreeFreightBasis == 1 && this.electricityTypeList.includes("基本电费")) {
      //     obj.demandBillingMode = this.formData.demandBillingMode
      //   }
      // } else {
      //   obj = {
      //     projectId: this.getStationCode,
      //     ...this.formData,
      //     userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
      //     billingStartTime: this.formData.time[0],
      //     billingEndTime: this.formData.time[1],
      //     bindList: uniq(this.formData.bindList)
      //   }
      // }
      http(api.addElectricList, obj).then(() => {
        this.$message.success(this.title + "成功")
        this.loading = false
        this.handleClose()
      }).catch(() => {
        this.loading = false
      })
    },
    updateSave() {
      this.loading = true
      let obj = {}
      obj = {
        projectId: this.getStationCode,
        ...this.formData,
        userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
        billingStartTime: this.formData.time[0],
        billingEndTime: this.formData.time[1]
      }
      // 如果计费标准选择 “按电压等级” 并且有 “基本电费的tab” ，要把基本电费的 “计费标准” 加上
      if (this.formData.degreeFreightBasis == 1 && this.electricityTypeList.includes("基本电费")) {
        obj.demandBillingMode = this.formData.demandBillingMode
      }
      if (this.formData.degreeFreightBasis == 0) {
        obj.bindList = []
        obj.demandCapacityValue = ""
        obj.demandBillingMode = ""
      }else{
        obj.bindList = uniq(this.formData.bindList)
      }
      if (this.formData.demandBillingMode != 1) {
        obj.demandCapacityValue = ""
      }
      // if (this.tabPosition == "1") {
      //   obj = {
      //     id: this.formData.id,
      //     projectId: this.getStationCode,
      //     permanentFlag: this.formData.permanentFlag, // 永久
      //     billingStartTime: this.formData.time[0],
      //     billingEndTime: this.formData.time[1],
      //     userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
      //     userType: this.formData.userType,
      //     degreeFreightBasis: this.formData.degreeFreightBasis, // 计费标准
      //     degreeBillingMode: this.formData.degreeBillingMode // 计费模式
      //   }
      //   // 如果计费标准选择 “按电压等级” 并且有 “基本电费的tab” ，要把基本电费的 “计费标准” 加上
      //   if (this.formData.degreeFreightBasis == 1 && this.electricityTypeList.includes("基本电费")) {
      //     obj.demandBillingMode = this.formData.demandBillingMode
      //   }
      // } else {
      //   obj = {
      //     id: this.formData.id,
      //     projectId: this.getStationCode,
      //     ...this.formData,
      //     userTypeName: this.userTypeList.find(item => item.key == this.formData.userType).value,
      //     billingStartTime: this.formData.time[0],
      //     billingEndTime: this.formData.time[1],
      //     bindList: uniq(this.formData.bindList)
      //   }
      // }
      http(api.updateElectricList, obj).then(() => {
        this.loading = false
        this.$message.success(this.title + "成功")
        this.handleClose()
      }).catch(() => {
        this.loading = false
      })
    },
    handleClose() {
      this.$set(this, "tabPosition", "1")
      this.$emit("handleDialog")
    },
    inputchange(val) {
      if (val < 0) {
        this.$set(this.formData, "demandCapacityValue", "")
        this.$message.error("不能输入负数")
      } else {
        this.$set(this.formData, "demandCapacityValue", val)
      }
    },
    radioinput(val) {
      this.formData.demandBillingMode = val
      if (this.title == "添加计费方案") {
        if (val == 2 || val == 0) {
          this.formData.demandCapacityValue = ""
        }
      } else {
        if (val == 2 || val == 0) {
          this.formData.demandCapacityValue = ""
        }else{
          this.formData.demandCapacityValue = this.editFrom.demandCapacityValue
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
::v-deep .iw-drawer-body {
  overflow-y: scroll !important;
  padding: 0 24px 24px 24px !important;

  &::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 10px;
    -webkit-box-shadow: inset1px1px0rgba(0, 0, 0, 0.1);
  }

  &:hover::-webkit-scrollbar-thumb {
    background-color: var(--border);
    border-radius: 10px;
    -webkit-box-shadow: inset1px1px0rgba(0, 0, 0, 0.1);
  }

  &::-webkit-scrollbar-thumb:hover {
    -webkit-box-shadow: inset1px1px0rgba(0, 0, 0, 0.1);
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    -webkit-box-shadow: inset006pxrgba(0, 0, 0, 0);
  }

  &::-webkit-scrollbar-track:hover {
    -webkit-box-shadow: inset006pxrgba(0, 0, 0, 0.4);
  }
}

::v-deep .el-form--label-top .el-form-item__label {
  padding: 0;
}

::v-deep .el-select {
  width: 300px !important;
}

.charging {
  width: 100%;
  height: 104px;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  border: 1px solid var(--border);
  padding: 12px 20px;
}

::v-deep .el-form-item__label {
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  font-size: 16px;
  color: var(--fontColorTitle) !important;
}
</style>
