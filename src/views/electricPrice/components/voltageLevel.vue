<template>
  <IwModal :visible="visible" :title="'电压设置'" @close="handleClose" width="640px" :close-on-click-modal="false">
    <el-form ref="formData" :model="formData" label-width="100px">
      <el-form-item label="电压等级：" prop="voltageLevel">
        <el-select v-model="formData.voltageLevel" placeholder="请选择" @change="handleChange"
          filterable allow-create default-first-option>
          <el-option v-for="level in voltageLevels" :key="level" :label="`${level} kV`" :value="level" />
        </el-select>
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
export default {
  components: {
    IwModal
  },
  props: {
    visible: Boolean,
    voltageLevelObj: Object
  },
  data() {
    return {
      voltageLevels: ["0.4", "10", "35"],
      formData: {
        voltageLevel: "0.4"
      }
    }
  },
  watch: {
    voltageLevelObj: {
      deep: true,
      handler(val) {
        this.formData.voltageLevel = val.paramValue
      }
    }
  },
  mounted() { },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    handleChange(value) {
      if (! /^(\d+)?(\.\d+)?$/.test(value)) {
        this.formData.voltageLevel = ""
      }
    },
    submit() {
      http(api.updateProjectParam, {
        projectId: this.getStationCode,
        paramKey: "projectVoltageLevel",
        paramValue: this.formData.voltageLevel
      }).then(() => {
        this.$message.success("修改成功")
        this.$emit("updateVoltageLevel")
      })
    },
    handleClose() {
      this.$emit("update:visible", false)
    }
  }
}
</script>

<style lang="less" scoped></style>
