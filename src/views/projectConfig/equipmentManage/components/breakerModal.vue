<template>
  <el-form ref="breakerForm" :model="form" :rules="rules" class="ep-form" label-width="85px" size="middle"
    label-position="top">
    <el-form-item label="设备名称" prop="breakerName">
      <el-input v-model.trim="form.breakerName" :maxlength="30" placeholder="请输入设备名称"
        @blur="handleBlur"/>
    </el-form-item>
    <el-form-item label="设备SN" prop="sn">
      <el-input v-model.trim="form.sn" :maxlength="30" placeholder="请输入SN序列号"/>
    </el-form-item>
    <el-form-item label="设备类型" prop="breakerLargeGroup">
      <el-select v-model="form.breakerLargeGroup" placeholder="请选择" style="width: 100%"
        :disabled="isEditeMode" @change="changeLargeGroup" filterable clearable>
        <el-option v-for="item in largeGroups" :key="item.breakerLargeGroup" :value="item.breakerLargeGroup" 
          :label="item.breakerLargeGroupName"/>
      </el-select>
    </el-form-item>
    <el-form-item label="设备型号" prop="breakerLargeType">
      <el-select v-model="form.breakerLargeType" clearable filterable placeholder="请选择" :disabled="isEditeMode"
          style="width: 100%" @change="changeLargeType($event, largeTypeOptions)">
        <el-option v-for="item in largeTypeOptions" :key="item.breakerLargeType" :value="item.breakerLargeType"
          :label="`${item.breakerLargeTypeName}（${item.model}）`"/>
      </el-select>
    </el-form-item>
    <el-form-item label="网关SN" prop="gatewayAddress">
      <iw-input-with-select v-model="gatewayAddress" :options="gatewayTypes" :suffix-icon="' '"
        input-placeholder="请输入网关地址" select-placeholder="网关类型" :selectDisabled="isEditeMode"/>
    </el-form-item>
    <el-form-item label="通讯地址" prop="breakerAddress">
      <el-input v-model.trim="form.breakerAddress" :maxlength="5" placeholder="请输入通讯地址"/>
    </el-form-item>
    <el-form-item label="所属区域" prop="cascadeName">
      <el-tooltip v-tipsDisplay placement="top">
        <div style="max-width:480px" v-html="cascadeName" slot="content"></div>
        <div class="ellipsis-input">{{ form.cascadeName }}</div>
        <!-- <el-input v-model.trim="form.cascadeName" :maxlength="64" placeholder="请输入所属区域" 
          disabled class="ellipsis-input"/> -->
      </el-tooltip>
    </el-form-item>
    <el-form-item label="用电类型" prop="energyType">
      <el-select v-model="form.energyType" style="width: 100%">
        <el-option v-for="option in energyOptions" :key="option.dictKey" :value="option.dictKey"
          :label="option.dictValue"/>
      </el-select>
    </el-form-item>
    <el-form-item label="4G卡号" prop="cardNumber">
      <el-input v-model.trim="form.cardNumber" :maxlength="30" placeholder="请输入4G卡号"/>
    </el-form-item>
    <el-form-item label="资产编号" prop="assetCode">
      <el-input v-model="form.assetCode" :maxlength="30" placeholder="请输入资产编号"/>
    </el-form-item>
    <el-form-item label="安装公司" prop="installationCompany" style="margin-bottom: 50px;">
      <el-select v-model="form.installationCompany" placeholder="请选择" style="width: 100%" clearable>
        <el-option v-for="item in installCompanyArray" :value="item.dictKey"
          :key="item.dictKey" :label="item.dictValue"/>
      </el-select>
    </el-form-item>
    <el-form-item class="form_footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit" :loading="loading">确定</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import api from "api"
import http from "http"
import {Tooltip} from "element-ui"
import {mapGetters} from "vuex"
import {find, omit} from "lodash"
import {englishAndNumber} from "utils/rules"
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"
export default {
  name: "breakerModal",
  components: {
    // IwModal,
    elTooltip: Tooltip,
    IwInputWithSelect
  },
  props: {
    isModalVisible: Boolean,
    title: {
      type: String
    },
    nodeData: {
      type: Object
    },
    breaker: {
      type: Object
    }
  },
  data() {
    return {
      loading: false,
      cascadeName: "",
      form: {
        breakerName: "",
        sn: "",
        breakerLargeGroup: "",
        breakerLargeType: "",
        breakerAddress: "",
        cascadeName: "",
        energyType: "",
        cardNumber: "",
        assetCode: "",
        installationCompany: "",
        communicationFlag: 0,
        energyIds: ""
      },
      rules: {
        breakerName: [
          {required: true, message: "请输入设备名称", trigger: "blur"}
        ],
        sn: [
          {validator: englishAndNumber, message: "请输入英文或数字", trigger: "blur"}
        ],
        breakerLargeGroup: [
          {required: true, message: "请选择设备类型", trigger: "change"}
        ],
        breakerLargeType: [
          {required: true, message: "请选择设备型号", trigger: "change"}
        ],
        breakerAddress: [
          {required: true, message: "请输入通讯地址", trigger: "blur"}
        ],
        cascadeName: [
          {required: true, message: "请输入所属区域", trigger: "blur"}
        ],
        cardNumber: [
          {validator: englishAndNumber, message: "请输入英文或数字", trigger: "blur"}
        ],
        gatewayAddress: [
          {required: true, validator: this.validateFormGateway, trigger: "blur"},
          {validator: englishAndNumber, message: "请输入英文或数字", trigger: "blur"}
        ]
      },
      largeGroups: [],
      selectorData: [],
      energyOptions: [],
      installCompanyArray: [],
      gatewayTypes: [],
      gatewayAddress: {
        input: "",
        select: ""
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isEditeMode() {
      return this.title === "编辑设备"
    },
    largeTypeOptions() {
      if (!this.form.breakerLargeGroup) {
        return this.selectorData
      }
      return this.selectorData.filter(
        item => item.breakerLargeGroup === this.form.breakerLargeGroup
      )
    }
  },
  watch: {
    gatewayAddress: {
      handler(val){
        this.form.gatewayAddress = val.input
        this.form.topicPrefix = val.select
      },
      deep: true
    }
  },
  mounted() {
    this.initForm()
  },
  methods: {
    initForm() {
      this.getBeakerGroupList()
      this.getSelectorData()
      // this.loadGatewayTypes()
      this.loadLargeTypeEnergyList()
      this.getInstallCompany()
      if (this.isEditeMode) {
        this.form = {...this.form, ...this.breaker}
        this.form.cascadeName = this.breaker.cascadeName
        this.cascadeName = this.breaker.cascadeName
      }else{
        this.form.cascadeName = this.nodeData.cascadeName
        this.cascadeName = this.nodeData.cascadeName
      }
      this.gatewayAddress = {input: this.form.gatewayAddress, select: this.form.topicPrefix}
    },
    handleBlur(event) {  
      http(api.breakerNameCheckUnique, {projectId: this.getStationCode, breakerName: event.target.value, 
        breakerCode: this.breaker.breakerCode})
        .then(() => {})
    },
    // 获取设备类型下拉框数据
    getBeakerGroupList() {
      http(api.breakerLargeGroupList).then(res => this.largeGroups = res || [])
    },
    // 获取设备型号下拉框数据
    getSelectorData() {
      http(api.breakerLargeTypeList).then(res => this.selectorData = res || [])
    },
    // 获取网关类型下拉框数据
    loadGatewayTypes() {
      http(api.queryDictList, {dictCode: "gateway_type"})
        .then(res => this.gatewayTypes = res?.map(item => ({value: item.dictKey, label: item.dictKey})) || [])
    },
    // 验证网关地址
    validateFormGateway(rule, value, callback) {
      let reg = /^[a-zA-Z0-9]*$/
      if (this.form.gatewayAddress && this.form.topicPrefix) {
        if (!(reg.test(this.form.gatewayAddress))) {
          callback(new Error("请输入大小写英文和数字!"))
        } else{
          callback()
        }
      }else if (!this.form.gatewayAddress) {
        callback(new Error("请输入网关地址"))
      }
    },
    // 获取用电类型下拉框数据
    loadLargeTypeEnergyList() {
      http(api.queryDictList, {dictCode: "electric_type"})
        .then(res => this.energyOptions = res || [])
    },
    // 获取安装公司下拉框数据
    getInstallCompany(){
      http(api.queryDictList, {dictCode: "installation_company"})
        .then(res => this.installCompanyArray = res || [])
    },
    changeLargeGroup() {
      if (this.form.breakerLargeType) {
        this.form.breakerLargeType = ""
        this.gatewayAddress.select = ""
      }
    },
    changeLargeType(val, largeTypeOptions) {
      const found = largeTypeOptions.find(element => element.breakerLargeType === val)
      this.gatewayTypes = found
        ? found.topicPrefixList.map(item => ({value: item, label: item}))
        : []
      if (val) {
        this.gatewayAddress.select = this.gatewayTypes[0].value || ""
      }else{
        this.gatewayAddress.select = ""
      }
      // this.gatewayAddress.select = largeTypeOptions.find(item => item.breakerLargeType === val)?.topicPrefix || ""
      if (!this.form.breakerLargeGroup && this.form.breakerLargeType) {
        const selectedType = find(
          this.selectorData, 
          ["breakerLargeType", this.form.breakerLargeType]
        )
        if (selectedType) {
          this.form.breakerLargeGroup = selectedType.breakerLargeGroup
        }
      }
    },
    handleClose() {
      this.form = {}
      this.$refs.breakerForm.resetFields()
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.breakerForm.validate((valid) => {
        if (valid) {
          this.loading = true
          const breaker = omit(this.form, ["createdTime", "updatedTime"])
          const request = this.isEditeMode ? api.updateEquipmentManage : api.addEquipmentManage
          http(request, {...breaker, projectId: this.getStationCode, parentCode: this.nodeData.domainCode})
            .then(() => {
              this.$message({type: "success", message: this.title + "成功"})
              this.$emit("submitSuccess")
            }).finally(() => this.loading = false)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.box{
  overflow-y: scroll;
}
::v-deep .voltage-type-container {
  margin-bottom: 0;
}

.field {
  p {
    font-weight: bold;
    margin-bottom: 8px;
    font-size: 1.3rem !important;
    color: var(--fontColorRegular);
  }
}

.picUpload {
  color: var(--fontColorRegular);
}

::v-deep .el-form-item {
  margin-bottom: 10px;
}

.input-with-select {
  width: 100%;

  ::v-deep .el-select {
    width: 100px;
  }
}

::v-deep .el-dialog {
  max-height: 90%;
  margin-top: 8vh !important;
}
::v-deep .el-form-item__label {
  padding: 0 !important;
  height: 35px;
}
.form_footer{
  width: 40%;
  padding: 18px 20px;
  text-align: right;
  background: var(--background1stLvContainer);
  position: fixed;
  bottom: -10px;
  right: 0;
}
::v-deep .ellipsis-input .el-input__inner {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.light-theme{
  .ellipsis-input{
    cursor: pointer;
    width: 100%;
    background: #F2F4F5 !important;
    color: #8c939d !important;
    border: none !important;
    border-radius: 4px;
    padding: 0 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.dark-theme {
  .ellipsis-input{
    cursor: pointer;
    width: 100%;
    background: #141518 !important;
    color: #8c939d !important;
    border: none !important;
    border-radius: 8px;
    padding: 0 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
