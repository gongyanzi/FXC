<template>
  <div class="charging-extend-info">
    <div class="field-group inline">
      <span class="title">基本信息</span>
      <el-form-item label="图片" prop="chargePicture">
        <image-upload :pic="innerForm.chargePicture" size="small" :img-size="950" @change="handleImgChange"/>
      </el-form-item>
      <br/>
      <el-form-item label="投运日期" prop="chargeDateOfCommissioning">
        <el-date-picker v-model="innerForm.chargeDateOfCommissioning" type="date" value-format="yyyy-MM-dd"
                        placeholder="选择日期"/>
      </el-form-item>
      <el-form-item label="装机容量" prop="chargeInstalledCapacity" :rules="rules.chargeInstalledCapacity">
        <iw-input-with-unit v-model="innerForm.chargeInstalledCapacity" unit="kWp" :max-length="30"/>
      </el-form-item>
    </div>
    <div class="field-group phc" :class="{'addPd':form.chargeEnergySource !== 'breaker'}">
      <span class="title">数据采集</span>
      <charging-equipment-binding :domain="domain"
                                  :chargingConnectTypes="chargingConnectTypes"
                                  :chargeEnergySource="form.chargeEnergySource"
                                  @getChargeEnergySource="changeChargeEnergySource"/>
    </div>
  </div>
</template>

<script>
import ImageUpload from "view/common/imgUp/ImageUpload.vue"
import {DatePicker} from "element-ui"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import chargingEquipmentBinding from "view/setStructure/extendInfo/chargingEquipmentBinding.vue"
import {REGEX_POSITIVE_NUMBER} from "utils/rules"
import {isEqual} from "lodash"

export default {
  name: "chargingExtendInfo",
  components: {chargingEquipmentBinding, IwInputWithUnit, elDatePicker: DatePicker, ImageUpload},
  props: {
    form: {},
    domain: {},
    chargingConnectTypes: Array
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      rules: {
        chargeInstalledCapacity: [{pattern: REGEX_POSITIVE_NUMBER, message: "装机容量须为正数", trigger: "change"}]
      },
      innerForm: undefined
    }
  },
  methods: {
    handleImgChange(chargePicture) {
      this.$emit("change", {...this.form, chargePicture})
    },
    changeChargeEnergySource(chargeEnergySource) {
      this.$emit("change", {...this.form, chargeEnergySource})
    },
    initForm() {
      const {chargePicture, chargeDateOfCommissioning, chargeInstalledCapacity} = this.form
      const innerForm = {chargePicture, chargeDateOfCommissioning, chargeInstalledCapacity}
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
