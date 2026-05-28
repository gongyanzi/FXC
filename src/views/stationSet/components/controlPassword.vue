<template>
  <IwModal :visible="isShowControlPassword" title="修改控制密码" @close="handleClose" width="540px" 
    :close-on-click-modal="false" :rules="rules">
    <el-form ref="pwdForm" :model="pwdForm" :rules="rules" class="ep-form" label-width="65px" label-position="top">
      <el-form-item label="旧控制密码" prop="oldControlPwd">
        <el-input v-model.trim="pwdForm.oldControlPwd" :maxlength="30" placeholder="请输入旧控制密码" clearable/>
      </el-form-item>
      <el-form-item label="新控制密码" prop="newPassword">
        <el-input v-model.trim="pwdForm.newPassword" :maxlength="30" placeholder="请输入新控制密码" clearable/>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit" :loading="loading">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import api from "api"
import http from "http"
import IwModal from "components/iw/iwModal"
import {checkLogin4} from "utils/rules"
export default {
  name: "breakerModal",
  components: {
    IwModal
  },
  props: {
    isShowControlPassword: Boolean,
    editProject: Object
  },
  data() {
    return {
      loading: false,
      pwdForm: {},
      rules: {
        oldControlPwd: [
          {required: true, message: "请输入旧控制密码", trigger: "blur"},
          {validator: checkLogin4, message: "8至30位数字、大小写英文、特殊字符四选三", trigger: "blur"}
        ],
        newPassword: [
          {required: true, message: "请输入新控制密码", trigger: "blur"},
          {validator: checkLogin4, message: "8至30位数字、大小写英文、特殊字符四选三", trigger: "blur"}
        ]
      }
    }
  },
  watch: {
    isShowControlPassword(val) {
      if (val) {
        this.pwdForm = {...this.pwdForm, ...this.editProject}
      }
    }
  },
  mounted() {
  },
  methods: {
    handleClose() {
      this.pwdForm = {}
      this.$refs.pwdForm.resetFields()
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.pwdForm.validate((valid) => {
        if (valid) {
          if (this.pwdForm.oldControlPwd === this.pwdForm.newPassword) {
            this.$message({type: "error", message: "新密码不能与旧密码相同"})
            return
          }
          this.loading = true
          http(api.modifyControlPwd, {
            projectId: this.editProject.projectId,
            // eslint-disable-next-line no-undef
            oldControlPwd: hex_md5(this.pwdForm.oldControlPwd),
            // eslint-disable-next-line no-undef
            newControlPwd: hex_md5(this.pwdForm.newPassword)
          }).then(() => {
            this.$message({type: "success", message: "控制密码修改成功"})
            this.loading = false 
            this.handleClose() 
          }).catch(() => this.loading = false)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .voltage-type-container {
  margin-bottom: 0;
}

.field {
  p {
    font-weight: bold;
    margin-bottom: 8px;
    font-size: 1.3rem !important;
    color: var(--fontColorRegular);
  }
}

.picUpload {
  color: var(--fontColorRegular);
}

/deep/ .el-form-item {
  margin-bottom: 20px;
}

.input-with-select {
  width: 100%;

  /deep/ .el-select {
    width: 100px;
  }
}
::v-deep  .el-dialog {
  max-height: 90%;
  margin-top: 18vh !important;
}
::v-deep .el-dialog .el-dialog__body {
   padding: 0 20px 20px 20px;
}
::v-deep .el-dialog .el-dialog__footer {
  padding: 20px 20px 20px 0;
}
::v-deep .el-form-item {
  margin: 0px
}
::v-deep .el-form-item__label {
  line-height: normal;
  padding: 24px 0 12px 0;
}
</style>
