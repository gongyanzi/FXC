<template>
  <IwModal :visible="visible" :title="'电费类型'" @close="handleClose" width="640px" :close-on-click-modal="false">
    <el-form ref="formData" :model="formData" label-width="100px">
      <el-form-item label="电费类型：" prop="time">
        <el-checkbox-group v-model="formData.type">
          <el-checkbox label="电度电费" name="type" disabled></el-checkbox>
          <el-checkbox label="基本电费" name="type"></el-checkbox>
          <el-checkbox label="力调电费" name="type"></el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import IwModal from "components/iw/iwModal"
import {Checkbox, CheckboxGroup} from "element-ui"
export default {
  components: {
    elCheckboxGroup: CheckboxGroup,
    elCheckbox: Checkbox,
    IwModal
  },
  props: {
    visible: Boolean,
    electricityTypeList: Array
  },
  data() {
    return {
      formData: {
        type: ["电度电费"]
      }
    }
  },
  watch: {
    electricityTypeList: {
      handler(val){
        this.formData.type = val
      }
    }
  },
  mounted() {},
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    submit() {
      let checkboxList = ["电度电费", "基本电费", "力调电费"]
      const newCheckLIst = checkboxList.filter(item => this.formData.type.includes(item))
      http(api.updateElectricType, {
        projectId: this.getStationCode,
        nameList: newCheckLIst
      }).then(() => {
        this.$message.success("修改成功")
        this.$emit("updateElecticType")
      })
    },
    handleClose() {
      this.$emit("update:visible", false)
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner {
  background-color: #F2F6FC !important;
  border-color: #DCDFE6 !important;
}
::v-deep .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #c0c8cb !important;
}
</style>
