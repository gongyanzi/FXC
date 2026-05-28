<template>
  <div class="pv-extend-info">
    <div class="field-group inline">
      <span class="title">基本信息</span>
      <el-form-item label="图片" prop="phcPic">
        <image-upload :pic="innerForm.phcPic" size="small" @change="handleImgChange"
                      :img-size="950"/>
      </el-form-item>
      <br/>
      <el-form-item label="投运日期" prop="commissDate">
        <el-date-picker v-model="innerForm.commissDate" type="date" value-format="yyyy-MM-dd" placeholder="选择日期"/>
      </el-form-item>
      <el-form-item label="并网类型" prop="gridConnectType" :rules="rules.gridConnectType" label-width="120px">
        <el-select v-model="innerForm.gridConnectType" placeholder="请选择" filterable>
          <el-option v-for="type in gridConnectTypes" :key="type.dictKey" :label="type.dictValue"
                     :value="type.dictKey"/>
        </el-select>
      </el-form-item>

      <el-form-item label="装机容量" prop="installedCapacity" :rules="rules.installedCapacity">
        <iw-input-with-unit v-model="innerForm.installedCapacity" type="number" unit="kWp" :max-length="30"/>
      </el-form-item>
      <el-form-item label="并网电压" prop="gridConnectVoltage" :rules="rules.gridConnectVoltage">
        <iw-input-with-unit v-model="innerForm.gridConnectVoltage" type="number" unit="V" :max-length="30"/>
      </el-form-item>

      <el-form-item label="电站系统集成商" prop="systemIntegrator" label-width="120px">
        <el-input v-model="innerForm.systemIntegrator" :maxlength="30"/>
      </el-form-item>

      <el-form-item label="光伏组件" prop="photovoltaicModules" :rules="rules.photovoltaicModules">
        <iw-input-with-unit v-model="innerForm.photovoltaicModules" type="number" unit="个" :max-length="30"/>
      </el-form-item>
      <el-form-item label="并网柜" prop="gridConnectCabinet" :rules="rules.gridConnectCabinet">
        <iw-input-with-unit v-model="innerForm.gridConnectCabinet" type="number" unit="台" :max-length="30"/>
      </el-form-item>
    </div>
    <div class="field-group phc">
      <span class="title">数据采集</span>
      <phc-equipment-binding :domain="domain" :gridConnectType="form.gridConnectType" :phcType="form.phcType"
                             @getPhcType="changePchType"/>
    </div>
  </div>
</template>

<script>
import ImageUpload from "view/common/imgUp/ImageUpload.vue"
import {DatePicker} from "element-ui"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import PhcEquipmentBinding from "view/setStructure/extendInfo/phcEquipmentBinding.vue"
import {REGEX_POSITIVE_INT, REGEX_POSITIVE_NUMBER} from "utils/rules"
import {isEqual} from "lodash"

export default {
  name: "pvExtendInfo",
  components: {PhcEquipmentBinding, IwInputWithUnit, elDatePicker: DatePicker, ImageUpload},
  props: {
    form: {},
    domain: {},
    gridConnectTypes: Array
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      rules: {
        gridConnectType: [{required: true, trigger: "blur", message: "请选择并网类型"}],
        installedCapacity: [{pattern: REGEX_POSITIVE_NUMBER, message: "装机容量须为正数", trigger: "blur"}],
        gridConnectVoltage: [{pattern: REGEX_POSITIVE_NUMBER, message: "并网电压须为正数", trigger: "blur"}],
        gridConnectCabinet: [{pattern: REGEX_POSITIVE_INT, message: "并网柜须为正整数", trigger: "blur"}],
        photovoltaicModules: [{pattern: REGEX_POSITIVE_INT, message: "光伏组件须为正整数", trigger: "blur"}]
      },
      innerForm: undefined
    }
  },
  methods: {
    handleImgChange(phcPic) {
      this.innerForm.phcPic = phcPic
    },
    changePchType(phcType) {
      this.$emit("change", {...this.form, phcType})
    },
    initForm() {
      const innerForm = {
        phcPic: this.form.phcPic,
        commissDate: this.form.commissDate,
        gridConnectType: this.form.gridConnectType,
        installedCapacity: this.form.installedCapacity,
        gridConnectVoltage: this.form.gridConnectVoltage,
        systemIntegrator: this.form.systemIntegrator,
        photovoltaicModules: this.form.photovoltaicModules,
        gridConnectCabinet: this.form.gridConnectCabinet
      }
      if (!isEqual(this.innerForm, innerForm)) {
        this.innerForm = innerForm
      }
    }
  },
  watch: {
    form: {
      deep: true,
      immediate: true,
      handler() {
        this.initForm()
      }
    },
    innerForm: {
      deep: true,
      handler() {
        const form = {...this.form}
        this.$emit("change", Object.assign(form, this.innerForm))
      }
    }
  }
}
</script>


<style scoped lang="less">

</style>
