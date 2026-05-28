<template>
  <div class="fire-fighting-extend-info">
    <div class="field-group inline">
      <span class="title">责任人标签管理</span>
      <div class="flex-row" :class="{disabled: innerForm.enableFirst !== '1'}">
        <el-switch
            active-text="启用"
            inactive-text="禁用"
            active-value="1"
            inactive-value="0"
            v-model="innerForm.enableFirst"
        />
        <el-form-item label-width="130px" label="第一责任人标签" prop="firstContactPerson"
                      :rules="contactorRule.firstContactPerson" ref="contactorRef1">
          <el-tooltip :disabled="innerForm.enableFirst === '1'" class="item" effect="dark" placement="bottom-start"
                      content="请先启用第一责任人">
            <el-input v-model.trim="innerForm.firstContactPerson" :placeholder="savedContactLabel?.firstContactPerson"
                      :disabled="innerForm.enableFirst !== '1'" @input="contactor1Changed = true"/>
          </el-tooltip>

        </el-form-item>
        <el-tooltip v-show="innerForm.enableFirst === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人发送短信，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.firstMsgSwitch">短信</el-checkbox>
        </el-tooltip>
        <el-tooltip v-show="innerForm.enableFirst === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人拨打电话，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.firstSwitch">电话</el-checkbox>
        </el-tooltip>
      </div>
      <div class="flex-row" :class="{disabled: innerForm.enableSecond !== '1'}">
        <el-switch
            active-text="启用"
            inactive-text="禁用"
            active-value="1"
            inactive-value="0"
            v-model="innerForm.enableSecond"
        />
        <el-form-item label-width="130px" label="第二责任人标签" prop="secondContactPerson"
                      :rules="contactorRule.secondContactPerson" ref="contactorRef2">
          <el-tooltip :disabled="innerForm.enableSecond === '1'" class="item" effect="dark" placement="bottom-start"
                      content="请先启用第二责任人">
            <el-input v-model.trim="innerForm.secondContactPerson" :disabled="innerForm.enableSecond !== '1'"
                      :placeholder="savedContactLabel?.secondContactPerson" @input="contactor2Changed = true"/>
          </el-tooltip>
        </el-form-item>
        <el-tooltip v-show="innerForm.enableSecond === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人发送短信，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.secondMsgSwitch">短信</el-checkbox>
        </el-tooltip>
        <el-tooltip v-show="innerForm.enableSecond === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人拨打电话，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.secondSwitch">电话</el-checkbox>
        </el-tooltip>
      </div>
      <div class="flex-row" :class="{disabled: innerForm.enableThird !== '1'}">
        <el-switch
            active-text="启用"
            inactive-text="禁用"
            active-value="1"
            inactive-value="0"
            v-model="innerForm.enableThird"
        />
        <el-form-item label-width="130px" label="第三责任人标签" prop="thirdContactPerson"
                      :rules="contactorRule.thirdContactPerson" ref="contactorRef3">
          <el-tooltip :disabled="innerForm.enableThird === '1'" class="item" effect="dark" placement="bottom-start"
                      content="请先启用第三责任人">
            <el-input v-model.trim="innerForm.thirdContactPerson" :placeholder="savedContactLabel?.thirdContactPerson"
                      :disabled="innerForm.enableThird !== '1'" @input="contactor3Changed = true"/>
          </el-tooltip>
        </el-form-item>
        <el-tooltip v-show="innerForm.enableThird === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人发送短信，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.thirdMsgSwitch">短信</el-checkbox>
        </el-tooltip>
        <el-tooltip v-show="innerForm.enableThird === '1'" class="item" effect="dark" placement="bottom-start"
                    content="若不勾选此选项，安全用电策略将不会对负责人拨打电话，但业务流程正常推进。">
          <el-checkbox true-label="1" false-label="0" v-model="innerForm.thirdSwitch">电话</el-checkbox>
        </el-tooltip>
      </div>
    </div>

    <div class="field-group">
      <span class="title">异常充电设置</span>
      <el-form-item label-width="150px" label="禁止电动自行车充电">
        <el-radio v-model="innerForm.securityPolicy" label="1">启用</el-radio>
        <el-radio v-model="innerForm.securityPolicy" label="0">禁用</el-radio>
      </el-form-item>
    </div>
  </div>
</template>

<script>
import {REGEX_POSITIVE_INT} from "utils/rules"
import {assign, isEqual} from "lodash"
import {DEFAULT_CONTACT_LABEL, getInitFireForm} from "utils/fireSetting"

export default {
  name: "fireFightingExtendInfo",
  props: {
    form: {}
  },
  model: {
    prop: "form",
    event: "change"
  },
  data() {
    return {
      innerForm: getInitFireForm(this.form),
      rules: {
        resetCount: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        smsDelay: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        phoneDelay: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        userDelay: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        autoDelay: [
          {pattern: REGEX_POSITIVE_INT, message: "请输入≥10的整数", trigger: "blur"},
          {
            validator: (rule, value, callback) => {
              if (value < 10) {
                callback(new Error("请输入≥10的整数"))
              } else {
                callback()
              }
            },
            trigger: "blur"
          }
        ]
      },
      savedContactLabel: {
        ...DEFAULT_CONTACT_LABEL
      },
      contactor1Changed: false,
      contactor2Changed: false,
      contactor3Changed: false
    }
  },
  computed: {
    contactorRule() {
      return {
        firstContactPerson: [
          {required: this.innerForm.enableFirst === "1", message: "请输入第一责任人标签", trigger: "blur"}
        ],
        secondContactPerson: [
          {required: this.innerForm.enableSecond === "1", message: "请输入第二责任人标签", trigger: "blur"}
        ],
        thirdContactPerson: [
          {required: this.innerForm.enableThird === "1", message: "请输入第三责任人标签", trigger: "blur"}
        ]
      }
    }
  },
  methods: {
    initForm() {
      const innerForm = getInitFireForm(this.form)
      if (!isEqual(this.innerForm, innerForm)) {
        this.innerForm = innerForm
      }
    },
    updateSavedContactLabel() {
      const {firstContactPerson, secondContactPerson, thirdContactPerson} = this.innerForm || {}
      if (!this.contactor1Changed && firstContactPerson) {
        this.savedContactLabel.firstContactPerson = firstContactPerson
      }
      if (!this.contactor2Changed && secondContactPerson) {
        this.savedContactLabel.secondContactPerson = secondContactPerson
      }
      if (!this.contactor3Changed && thirdContactPerson) {
        this.savedContactLabel.thirdContactPerson = thirdContactPerson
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
        this.updateSavedContactLabel()
      }
    },
    contactorRule() {
      !this.innerForm.enableFirst && this.$refs.contactorRef1?.clearValidate?.()
      !this.innerForm.enableSecond && this.$refs.contactorRef2?.clearValidate?.()
      !this.innerForm.enableThird && this.$refs.contactorRef3?.clearValidate?.()
    }
  }
}
</script>

<style scoped lang="less">
.flex-row {
  display: flex;
  align-items: center;

  &.disabled {
    /deep/ .el-form-item__label {
      color: var(--fontColorDisabled) !important;
    }
  }

  .el-switch {
    margin-bottom: 18px;
    margin-left: 8px;
  }

  .el-checkbox {
    margin-bottom: 18px;
  }

  .el-form-item {
    margin-right: 30px;
  }
}

.fire-fighting-extend-info {
  .field-group, .field-group.inline {
    width: 100%;

    .el-form-item {
      width: fit-content !important;

      /deep/ .el-form-item__content {
        width: 230px;
      }
    }
  }
}
</style>
