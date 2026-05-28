<template>
  <IwModal :visible="isVisible" :title="title" @close="handleClose" width="640px" :close-on-click-modal="false">
    <el-form ref="breakerForm" :model="form" :rules="rules" class="ep-form" label-width="85px" size="middle">
      <el-form-item label="设备名称" prop="breakerName">
        <el-input v-model.trim="form.breakerName" :maxlength="64" placeholder="请输入设备名称"/>
      </el-form-item>
      <el-form-item label="SN序列号" prop="propertyNumber">
        <el-input v-model.trim="form.propertyNumber" :maxlength="32" placeholder="请输入SN序列号"/>
      </el-form-item>
      <el-form-item label="设备类别" prop="breakerLargeGroup">
        <el-select v-model="form.breakerLargeGroup" filterable placeholder="请选择" style="width: 100%"
                   :disabled="isEditeMode" clearable @change="changeLargeGroup">
          <el-option v-for="item in largeGroups" :key="item.breakerLargeGroup" :label="item.breakerLargeGroupName"
                     :value="item.breakerLargeGroup"/>
        </el-select>
      </el-form-item>
      <el-form-item label="设备总称" prop="breakerLargeType">
        <el-select v-model="form.breakerLargeType" clearable filterable placeholder="请选择" :disabled="isEditeMode"
                   style="width: 100%" @change="changeLargeType">
          <el-option v-for="item in largeTypeOptions" :key="item.breakerLargeType"
                     :label="`${item.breakerLargeTypeName}（${item.model}）`" :value="item.breakerLargeType"/>
        </el-select>
      </el-form-item>
      <el-form-item label="设备地址" prop="breakerAddress" v-if="!!form.communicationFlag">
        <el-input v-model.trim="form.breakerAddress" :maxlength="30" placeholder="请输入设备地址"/>
      </el-form-item>
      <el-form-item label="网关地址" prop="gatewayAddress" v-if="!!form.communicationFlag">
        <iw-input-with-select v-model="gatewayAddress" :options="gatewayTypes" :suffix-icon="' '"
                              input-placeholder="请输入网关地址" select-placeholder="网关类型"/>
      </el-form-item>
      <el-form-item label="是否带电操" v-if="hasCloseOpenPic && isEditeMode">
        <el-radio-group v-model="form.operationFlag" disabled>
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="制造厂商" v-if="isEditeMode">
        <el-input v-model="form.manufacturerName" disabled/>
      </el-form-item>
      <el-form-item label="能源类型" v-if="form.energyIds" required prop="energyId">
        <el-select v-model="form.energyId" :disabled="isEditeMode" style="width: 100%">
          <el-option v-for="option in energyOptions" :key="option.energyId" :value="option.energyId"
                     :label="option.energyName"/>
        </el-select>
      </el-form-item>

      
      <el-form-item label="子系统" required prop="systemId">
        <el-select v-model="form.systemId" style="width: 100%">
          <el-option v-for="option in systemList" :key="option.systemId" :value="option.systemId"
                     :label="option.systemName"/>
        </el-select>
      </el-form-item>

      <el-form-item label="资产编号" prop="assetCode">
        <el-input v-model="form.assetCode" :maxlength="30" placeholder="请输入资产编号"/>
      </el-form-item>
      <el-form-item label="安装公司" prop="installationCompany">
        <el-select v-model="form.installationCompany" placeholder="请选择" style="width: 100%" 
          clearable :disabled="isEditeMode">
          <el-option v-for="item in installCompanyArray" :value="item.id"
            :key="item.id" :label="item.companyName"/>
        </el-select>
      </el-form-item>
      <el-form-item label="设备图片" prop="assetCode">
        <el-row :gutter="5">
          <el-col :span="7" class="basic-param-col">
            <div class="picUpload">设备图片</div>
            <image-upload :img-size="950" @change="(img) => uploadImage(img, 'pic')" :pic="form['pic']" size="small"/>
          </el-col>
          <el-col v-if="hasCloseOpenPic" :span="7" class="basic-param-col">
            <div class="picUpload">分闸图片</div>
            <image-upload :img-size="950" @change="(img) => uploadImage(img, 'openPic')" :pic="form['openPic']"
                          size="small" hide-size-text/>
          </el-col>
          <el-col v-if="hasCloseOpenPic" :span="7" class="basic-param-col">
            <div class="picUpload">合闸图片</div>
            <image-upload :img-size="950" @change="(img) => uploadImage(img, 'closePic')" :pic="form['closePic']"
                          size="small" hide-size-text/>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="$emit('onCancel')">取消</el-button>
      <el-button type="primary" @click="submit" :loading="loading">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import api from "api"
import http from "http"
import {find, omit} from "lodash"
import {MODAL_TYPE} from "view/equipment/equipmentJs/equipmentJs"
import IwModal from "../../../components/iw/iwModal"
import {isMiddlePowerCircuit, isNdb, isNdm, isNdw} from "../../../utils/breakers"
import ImageUpload from "../../common/imgUp/ImageUpload"
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"
import {mapGetters} from "vuex"

export default {
  name: "breakerModal",
  components: {
    ImageUpload,
    IwModal,
    IwInputWithSelect
  },
  props: {
    title: {
      type: String
    },
    breaker: {
      type: Object
    },
    selectorData: {
      type: Array
    },
    largeGroups: {
      type: Array
    }
  },
  data() {
    return {
      form: {
        breakerName: "",
        assetCode: "",
        breakerLargeType: "",
        breakerLargeGroup: "",
        installationCompany: "",
        breakerAddress: "",
        communicationFlag: 0,
        energyId: "",
        energyIds: ""
      },
      isVisible: true,
      time: null,
      rules: {
        breakerName: [
          {required: true, message: "请输入设备名称", trigger: "blur"}
        ],
        breakerLargeType: [
          {required: true, message: "请选择设备总称", trigger: "change"}
        ],
        breakerLargeGroup: [
          {required: true, message: "请选择设备类别", trigger: "change"}
        ],
        breakerCode: [
          {required: true, message: "请输入SN序列号", trigger: "blur"}
        ],
        breakerAddress: [
          {required: true, message: "请输入设备地址", trigger: "blur"}
        ],
        energyId: [
          {required: true, message: "请选择能源类型", trigger: "change"}
        ],
        systemId: [
          {required: true, message: "请选择子系统", trigger: "change"}
        ],
        gatewayAddress: [
          {required: true, validator: this.validateFormGateway, trigger: "blur"}
        ]
      },
      gatewayTypes: [],
      gatewayAddress: {
        input: "",
        select: ""
      },
      loading: false,
      installCompanyArray: [],
      energyOptions: [],
      systemList: []
    }
  },
  mounted() {
    this.getInstallCompany()
    this.form = {...this.form, ...this.breaker}
    this.systemList = find(this.largeTypeOptions, ["breakerLargeType", this.form.breakerLargeType]).systemList || []
    if (!(this.systemList.find(item => item.systemId == this.form.systemId))) {
      this.form.systemId = null
    } else {
      this.form.systemId = this.systemList.find(item => item.systemId == this.form.systemId)?.systemId
    }
    if (this.isEditeMode) {
      let breakerType = find(this.largeTypeOptions, ["breakerLargeType", this.form.breakerLargeType]) || {}
      this.form.energyIds = breakerType.energyIds
      this.gatewayAddress = {input: this.form.gatewayAddress, select: this.form.topicPrefix}
      this.form.installationCompany = Number(this.breaker.installationCompany)
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isEditeMode() {
      return this.title === MODAL_TYPE.EDITE.title
    },
    largeTypeOptions() {
      const {breakerLargeGroup} = this.form
      if (!breakerLargeGroup) {
        return this.selectorData
      }
      return this.selectorData.filter(largeType => largeType.breakerLargeGroup === breakerLargeGroup)
    },
    largeType() {
      return find(this.largeTypeOptions, ["breakerLargeType", this.form.breakerLargeType]) || {}
    },
    hasCloseOpenPic() {
      const {breakerLargeGroup} = this.form
      return isNdw(breakerLargeGroup) || isNdm(breakerLargeGroup)
          || isNdb(breakerLargeGroup) || isMiddlePowerCircuit(breakerLargeGroup)
    },
    energyNameType() {
      return this.isfromData("energyName")
    }

  },
  methods: {
    // 获取安装公司下拉框数据
    getInstallCompany(){
      http(api.installationAll, {projectId: this.getStationCode}).then(res => {
        this.installCompanyArray = res
      })
    },
    handleClose() {
      this.$emit("onCancel")
    },
    changeLargeGroup() {
      this.form.breakerLargeType = ""
    },
    changeLargeType() {
      this.$set(this.form, "systemId", "")
      this.systemList = find(this.largeTypeOptions, ["breakerLargeType", this.form.breakerLargeType]).systemList || []
      if (!(this.systemList.find(item => item.systemId == this.form.systemId))) {
        this.form.systemId = null
      } else {
        this.form.systemId = this.systemList.find(item => item.systemId == this.form.systemId)?.systemId
      }
      let breakerType = find(this.largeTypeOptions, ["breakerLargeType", this.form.breakerLargeType]) || {}
      if (!this.form.breakerLargeGroup) {
        this.form.breakerLargeGroup = breakerType.breakerLargeGroup
      }
      this.form.pic = breakerType?.pic || ""
      this.form.openPic = breakerType?.openPic || ""
      this.form.closePic = breakerType?.closePic || ""
      this.form.communicationFlag = breakerType.communicationFlag
      this.form.energyId = breakerType?.energyIds ? parseInt(breakerType.energyIds.split(",")[0]) : breakerType.energyId
      this.form.energyIds = breakerType.energyIds
      if (!this.form.communicationFlag) {
        this.form.breakerAddress = ""
        this.gatewayAddress = {input: "", select: ""}
      }
    },
    submit() {
      this.$refs.breakerForm.validate((valid) => {
        if (valid) {
          this.loading = true
          const breaker = omit(this.form, ["createdTime", "updatedTime"])
          const request = this.isEditeMode ? api.updateBreaker : api.addBreaker
          http(request, {...breaker, projectId: this.getStationCode})
            .then(() => {
              this.$message({type: "success", message: this.title + "成功"})
              this.$emit("submitSuccess")
            }).finally(() => this.loading = false)
        }
      })
    },
    uploadImage(img, field) {
      this.form[field] = img
    },
    isfromData(name) {
      const {breakerLargeType} = this.form
      if (breakerLargeType) {
        let obj = this.largeTypeOptions.find(largeType => largeType.breakerLargeType === breakerLargeType)
        return obj ? obj[name] : ""
      }
    },
    loadGatewayTypes() {
      http(api.getGatewayTypeList, {dicCode: "gateway_type"})
        .then(res => this.gatewayTypes = res?.map(item => ({value: item.topicPrefix, label: item.topicPrefix})) || [])
    },
    validateFormGateway(rule, value, callback) {
      if (this.form.gatewayAddress && this.form.topicPrefix) {
        callback()
      } else if (!this.form.gatewayAddress) {
        callback(new Error("请输入网关地址"))
      } else if (!this.form.topicPrefix) {
        callback(new Error("请选择网关类型"))
      }
    },
    loadLargeTypeEnergyList() {
      http(api.getBeakerLargeTypeEnergyList, {breakerLargeType: this.form.breakerLargeType})
        .then(res => this.energyOptions = res || [])
    }
  },
  watch: {
    // 子系统匹配不到不显示
    "form.systemId"() {
      if(this.systemList.length && this.form.systemId){
        if (!this.systemList.find(item => item.systemId == this.form.systemId)) {
          this.form.systemId = null
        }
      }
    },
    "form.communicationFlag"() {
      if (!!this.form.communicationFlag && !this.gatewayTypes.length) {
        this.loadGatewayTypes()
      }
    },
    gatewayAddress() {
      this.form.gatewayAddress = this.gatewayAddress.input
      this.form.topicPrefix = this.gatewayAddress.select
    },
    "form.breakerLargeType"() {
      this.energyOptions = []
      if (this.form.energyIds || this.form.energyId) {
        this.loadLargeTypeEnergyList()
      }
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .voltage-type-container {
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

/deep/ .el-form-item {
  margin-bottom: 20px;
}

.input-with-select {
  width: 100%;

  /deep/ .el-select {
    width: 100px;
  }
}

/deep/ .el-dialog {
  max-height: 90%;
  margin-top: 8vh !important;
}
</style>
