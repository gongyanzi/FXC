<template>
  <div>
    <el-form ref="dictionaryForm" :model="form" :rules="rules" class="ep-form" label-width="80px" size="middle"
      label-position="top">
      <el-form-item v-if="formData.type == 1" label="字典编码" prop="dictCode">
        <el-input v-model.trim="form.dictCode" type="text" placeholder="请输入字典编码" />
      </el-form-item>
      <el-form-item v-if="formData.type == 1 || formData.type == 2" label="字典名称" prop="dictName">
        <el-input v-model.trim="form.dictName" :maxlength="30" placeholder="请输入字典名称" />
      </el-form-item>
      <el-form-item v-if="formData.type == 3" label="字典键" prop="dictKey">
        <el-input v-model.trim="form.dictKey" :maxlength="30" placeholder="请输入字典键" />
      </el-form-item>
      <el-form-item v-if="formData.type == 3 || formData.type == 4" label="字典值" prop="dictValue">
        <el-input v-model.trim="form.dictValue" :maxlength="30" placeholder="请输入字典值" />
      </el-form-item>
      <el-form-item v-if="formData.type == 3 || formData.type == 4" label="字典顺序" prop="sort">
        <el-input v-model.trim="form.sort" :maxlength="30" placeholder="请输入字典顺序" />
      </el-form-item>
    </el-form>
    <div slot="footer">
      <div style="text-align: right;">
        <el-button type="info" @click="$emit('onCancel')">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script>

export default {
  name: "breakerModal",
  components: {},
  props: {
    isModalVisible: Boolean,
    formData: {
      type: Object
    }
  },
  data() {
    return {
      form: {
        dictCode: "",
        dictName: "",
        dictKey: "",
        dictValue: "",
        sort: ""
      },
      rules: {
        dictCode: [
          {required: true, message: "请输入字典编码", trigger: "blur"}
        ],
        dictName: [
          {required: true, message: "请输入字典名称", trigger: "blur"}
        ],
        dictKey: [
          {required: true, message: "请输入字典键", trigger: "blur"}
        ],
        dictValue: [
          {required: true, message: "请输入字典值", trigger: "blur"}
        ],
        sort: [
          {required: true, message: "请输入字典顺序", trigger: "blur"}
        ]
      }
    }
  },
  mounted() {
    this.form = {
      ...this.form,
      ...this.formData.form
    }
  },
  methods: {
    handleClose() {
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.dictionaryForm.validate((valid) => {
        if (valid) {
          this.$emit("onSubmit", this.form)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .el-form-item__label {
  line-height: normal;
}
.el-button {
  border-radius: 8px;
}
</style>
