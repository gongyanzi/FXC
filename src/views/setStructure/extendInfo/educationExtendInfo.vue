<template>
  <div class="education-extend-info">
    <div class="field-group inline">
      <span class="title">用电安全设置</span>
      <el-form-item label-width="150px" label="启用安全用电">
        <el-radio v-model="innerForm.enableElectricSafety" label="1">启用</el-radio>
        <el-radio v-model="innerForm.enableElectricSafety" label="0">禁用</el-radio>
      </el-form-item>
      <el-form-item label-width="170px" label="默认送电次数" prop="resetCount" :rules="rules.resetCount">
        <iw-input-with-unit v-model.trim="innerForm.resetCount" unit="次"/>
      </el-form-item>
      <el-form-item label-width="150px" label="短信发送延时" prop="smsDelay" :rules="rules.smsDelay">
        <iw-input-with-unit v-model.trim="innerForm.smsDelay" unit="秒"/>
      </el-form-item>
      <el-form-item label-width="150px" label="电话拨打延时" prop="phoneDelay" :rules="rules.phoneDelay">
        <iw-input-with-unit v-model.trim="innerForm.phoneDelay" unit="秒"/>
      </el-form-item>
      <el-form-item label-width="170px" label="人员查看（断电）延时" prop="userDelay" :rules="rules.userDelay">
        <iw-input-with-unit v-model.trim="innerForm.userDelay" unit="秒"/>
      </el-form-item>
      <el-form-item label-width="150px" label="自动恢复送电延时" prop="autoDelay" :rules="rules.autoDelay">
        <iw-input-with-unit v-model.trim="innerForm.autoDelay" unit="秒"/>
      </el-form-item>
      <el-form-item label-width="150px" label="是否强制断电" :class="{disabled: forcedOutageDisabled}">
        <el-tooltip class="item" effect="dark" placement="bottom-start"
                    content="系统将自动对大于安全用电次数的寝室进行断电操作">
          <el-radio v-model="innerForm.forcedOutage" label="1" :disabled="forcedOutageDisabled">是</el-radio>
        </el-tooltip>
        <el-radio v-model="innerForm.forcedOutage" label="0" :disabled="forcedOutageDisabled">否</el-radio>
      </el-form-item>
    </div>
  </div>
</template>

<script>
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import {getInitEducationForm} from "utils/fireSetting"
import {REGEX_POSITIVE_INT, REGEX_POSITIVE_INT_AND_0} from "utils/rules"
import {assign, isEqual} from "lodash"

export default {
  name: "educationExtendInfo",
  components: {IwInputWithUnit},
  props: {
    form: {}
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      innerForm: getInitEducationForm(this.form),
      rules: {
        resetCount: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        smsDelay: [
          {pattern: REGEX_POSITIVE_INT_AND_0, message: "请输入≥0的整数", trigger: "blur"},
          {validator: this.validateTimeLessThanOneDay, trigger: "blur"}
        ],
        phoneDelay: [
          {pattern: REGEX_POSITIVE_INT_AND_0, message: "请输入≥0的整数", trigger: "blur"},
          {validator: this.validateTimeLessThanOneDay, trigger: "blur"}
        ],
        userDelay: [
          {pattern: REGEX_POSITIVE_INT_AND_0, message: "请输入≥0的整数", trigger: "blur"},
          {validator: this.validateTimeLessThanOneDay, trigger: "blur"}
        ],
        autoDelay: [
          {pattern: REGEX_POSITIVE_INT, message: "请输入≥10的整数", trigger: "blur"},
          {
            validator: (rule, value, callback) => {
              if (value && value < 10) {
                callback(new Error("请输入≥10的整数"))
              } else {
                callback()
              }
            },
            trigger: "blur"
          }
        ]
      }
    }
  },
  computed: {
    forcedOutageDisabled() {
      return this.innerForm.enableElectricSafety !== "1"
    }
  },
  methods: {
    validateTimeLessThanOneDay(rule, value, callback) {
      if (value && value >= 86400) {
        callback(new Error("需小于一天（86400秒）"))
      } else {
        callback()
      }
    },
    initForm() {
      const innerForm = getInitEducationForm(this.form)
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
        this.$emit("change", assign(form, this.innerForm))
      }
    },
    forcedOutageDisabled() {
      if (this.forcedOutageDisabled) {
        this.innerForm.forcedOutage = "0"
      }
    }
  }
}
</script>

<style scoped lang="less">
.el-form-item {
  &.disabled {
    /deep/ .el-form-item__label {
      color: var(--fontColorDisabled) !important;
    }
  }
}
</style>
