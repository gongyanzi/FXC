<template>
  <div class="storage-extend-info">
    <div class="field-group inline">
      <span class="title">基本信息</span>
      <el-form-item label="图片" prop="storagePicture">
        <image-upload :pic="innerForm.storagePicture" size="small" @change="handleImgChange" :img-size="950"/>
      </el-form-item>
      <br/>
      <el-form-item label="投运日期" prop="storageCommissDate">
        <el-date-picker v-model="innerForm.storageCommissDate" type="date" value-format="yyyy-MM-dd"
                        placeholder="选择日期"/>
      </el-form-item>
      <el-form-item label="装机容量" prop="storageInstalledCapacity" :rules="rules.storageInstalledCapacity">
        <iw-input-with-unit v-model="innerForm.storageInstalledCapacity" type="text" unit="kWp" :max-length="30"/>
      </el-form-item>
      <el-form-item label="装机功率" prop="storageInstalledPower" :rules="rules.storageInstalledPower">
        <iw-input-with-unit v-model="innerForm.storageInstalledPower" type="text" unit="kW" :max-length="30"/>
      </el-form-item>

      <el-form-item label="变压器数量" prop="storageTransformerNum" :rules="rules.storageTransformerNum">
        <iw-input-with-unit v-model="innerForm.storageTransformerNum" type="text" unit="个" :max-length="30"/>
      </el-form-item>
      <el-form-item label="电池堆数量" prop="storageBatteryStackNum" :rules="rules.storageBatteryStackNum">
        <iw-input-with-unit v-model="innerForm.storageBatteryStackNum" type="text" unit="台" :max-length="30"/>
      </el-form-item>
    </div>
    <div class="field-group phc">
      <span class="title">数据采集</span>
      <storage-equipment-binding :domain="domain" :storageConnectTypes="storageConnectTypes"
                                 :storageEnergySource="form.storageEnergySource"
                                 @getStorageEnergySource="changeStorageEnergySource"/>
    </div>
  </div>
</template>

<script>
import ImageUpload from "view/common/imgUp/ImageUpload.vue"
import {DatePicker} from "element-ui"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import storageEquipmentBinding from "view/setStructure/extendInfo/storageEquipmentBinding.vue"
import {REGEX_POSITIVE_INT, REGEX_POSITIVE_NUMBER} from "utils/rules"
import {isEqual} from "lodash"

export default {
  name: "storageExtendInfo",
  components: {storageEquipmentBinding, IwInputWithUnit, elDatePicker: DatePicker, ImageUpload},
  props: {
    form: {},
    domain: {},
    storageConnectTypes: Array
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      rules: {
        storageInstalledCapacity: [{pattern: REGEX_POSITIVE_NUMBER, trigger: "change", message: "装机容量须为正数"}],
        storageInstalledPower: [{pattern: REGEX_POSITIVE_NUMBER, trigger: "change", message: "装机功率须为正数"}],
        storageTransformerNum: [{pattern: REGEX_POSITIVE_INT, message: "变压器数量须为正整数", trigger: "change"}],
        storageBatteryStackNum: [{pattern: REGEX_POSITIVE_INT, message: "电池堆数量须为正整数", trigger: "change"}]
      },
      innerForm: undefined
    }
  },
  methods: {
    handleImgChange(storagePicture) {
      this.$emit("change", {...this.form, storagePicture})
    },
    changeStorageEnergySource(storageEnergySource) {
      this.$emit("change", {...this.form, storageEnergySource})
    },
    initForm() {
      const innerForm = {
        storagePicture: this.form.storagePicture,
        storageCommissDate: this.form.storageCommissDate,
        storageInstalledCapacity: this.form.storageInstalledCapacity,
        storageInstalledPower: this.form.storageInstalledPower,
        storageTransformerNum: this.form.storageTransformerNum,
        storageBatteryStackNum: this.form.storageBatteryStackNum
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
