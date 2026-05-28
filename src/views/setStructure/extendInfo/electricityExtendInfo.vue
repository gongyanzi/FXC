<template>
  <div class="electricity-extend-info">
    <div class="field-group">
      <span class="title">项目图片</span>
      <el-form-item label="" prop="electricPic" label-width="0">
        <image-upload :pic="innerForm.electricPic" size="small" @change="handleImgChange" :img-size="950"/>
      </el-form-item>
    </div>
    <div class="field-group inline">
      <span class="title">能源管理</span>
      <el-form-item label="契约限额" prop="contractualLimit">
        <iw-input-with-unit v-model="innerForm.contractualLimit" type="number" unit="kW"/>
      </el-form-item>
      <el-form-item label="装机容量" prop="eleInstalledCapacity" :rules="rules.eleInstalledCapacity">
        <iw-input-with-unit v-model="innerForm.eleInstalledCapacity" type="number" unit="kVA"/>
      </el-form-item>
    </div>
    <div class="field-group inline">
      <el-form-item label="电压等级" prop="projectVoltageLevel" :rules="rules.projectVoltageLevel">
        <el-select v-model.trim="innerForm.projectVoltageLevel" allow-create placeholder="请选择" filterable
                   default-first-option collapse-tags>
          <el-option v-for="level in voltageLevels" :key="level" :value="level"/>
        </el-select>
      </el-form-item>
      <span class="spec-unit">kV</span>
    </div>
    <div v-if="isShowSchoolUrl" class="field-group">
      <span class="title">学校配置</span>
      <el-form-item label="学校驾驶舱">
        <el-input v-model="innerForm.schoolUrl"/>
      </el-form-item>
    </div>
  </div>
</template>

<script>
import ImageUpload from "view/common/imgUp/ImageUpload.vue"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import {find, isEqual} from "lodash"
import {mapGetters} from "vuex"
import {REGEX_POSITIVE_NUMBER} from "utils/rules"

export default {
  name: "electricityExtendInfo",
  components: {IwInputWithUnit, ImageUpload},
  props: {
    form: {}
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      voltageLevels: ["0.4", "10", "35"],
      rules: {
        eleInstalledCapacity: [{pattern: REGEX_POSITIVE_NUMBER, message: "装机容量须为正数", trigger: "blur"}],
        projectVoltageLevel: [{required: true, trigger: "blur", message: "请选择电压等级"}]
      },
      innerForm: undefined
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    isShowSchoolUrl() {
      const sideBarTop = this.getAccountNameCn.roleMenuVoMap?.sideBarTop
      return this.findFirstMatchMenu(sideBarTop, "/homeSchool")
    }
  },
  methods: {
    findFirstMatchMenu(menus, path) {
      return find(menus, (item) => this.isSelectedMenu(item, path)
          || !!find(item?.children, (sub) => this.isSelectedMenu(sub, path))
          || !!find(item?.button, (sub) => this.isSelectedMenu(sub, path)))
    },
    isSelectedMenu(menu, currentUrl) {
      return (
        menu.routeUrl === currentUrl ||
          find(menu.children, ["routeUrl", currentUrl])
      )
    },
    handleImgChange(electricPic) {
      this.$emit("change", {...this.form, electricPic})
    },
    initForm() {
      const {electricPic, contractualLimit, eleInstalledCapacity, projectVoltageLevel, schoolUrl} = this.form
      const innerForm = {electricPic, contractualLimit, eleInstalledCapacity, projectVoltageLevel, schoolUrl}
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
