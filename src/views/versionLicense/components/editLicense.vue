<template>
  <div>
    <el-form :model="formData" :rules="rules" ref="ruleForm" label-width="100px" label-position="left">
      <el-form-item>
        <span slot="label">
          <span class="customLabel">License文件</span>
        </span>
        <el-radio-group v-model="formData.resource">
          <el-radio label="1">License code</el-radio>
          <el-radio label="2">Licese文件</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.resource == 1" prop="LicenseCode">
        <el-input v-model="formData.LicenseCode" type="textarea" :rows="5"></el-input>
      </el-form-item>
      <el-form-item v-if="formData.resource == 2" prop="fileList">
        <iwUploadFiles :fileLists="formData.fileList" @uploadUrl="uploadUrl" :imageTypes="['lic']">
        </iwUploadFiles>
      </el-form-item>
      <el-form-item>
        <div class="term">
          <p class="term_text1">您的使用期限，剩余 <span>4</span> 天</p>
          <p class="term_text2">截止日期：2023-01-29</p>
        </div>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <div style="text-align: right; margin: 20px 0;">
        <el-button type="info" @click="handleClose">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import iwUploadFiles from "components/iw/iwUploadFiles"
export default {
  name: "versionLicense",
  components: {
    iwUploadFiles
  },
  props: {
    dialogVisible: Boolean
  },
  data() {
    return {
      formData: {
        resource: "1"
      },
      rules: {
        LicenseCode: [
          {required: true, message: "请输入License code", trigger: "biur"}
        ],
        fileList: [
          {required: true, message: "请上传License文件", trigger: "change"}
        ]
      }
    }
  },
  methods: {
    handleClose() {
      this.$refs.ruleForm.resetFields()
      this.$emit("onCancel")
    },
    resetForm() {
      this.$refs.ruleForm.resetFields()
    },
    submit() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          this.$emit("onSubmit", this.formData)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.term {
  width: 100%;
  height: 88px;
  background: rgba(242, 162, 48, 0.06);
  border-radius: 4px;
  border: 1px solid rgba(242, 162, 48, 0.1);
  text-align: center;
  line-height: 25px;
  margin-top: 20px;

  .term_text1 {
    margin-top: 15px;
    font-size: 16px;
    color: var(--fontColorTitle);

    span {
      font-size: 32px;
      color: #F2A230;
    }
  }

  .term_text2 {
    font-size: 14px;
    color: var(--fontColorRegular)
  }
}

.el-form-item {
  margin-bottom: 0;
}

.customLabel:before {
  content: '*';
  color: #F56C6C;
  margin-right: 4px;
}
</style>
