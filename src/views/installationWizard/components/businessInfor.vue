<template>
  <el-form :model="infoFormData" :rules="rules" ref="ruleForm" label-width="100px" label-position="top">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-form-item label="客户名称" prop="name">
          <el-input v-model="infoFormData.name" placeholder="请输入客户名称"></el-input>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="企业Logo" style="width: 500px;">
          <iwUploadImgs @fileListChange="(img) => uploadImage(img, 'logo')" 
            :pic="infoFormData['logo']" :img-size="950"></iwUploadImgs>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="企业管理员" prop="phone">
          <el-input v-model="infoFormData.phone" placeholder="请输入11位手机号"></el-input>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="密码">
          <el-input v-model="infoFormData.password" placeholder="请输入密码"></el-input>
          <div class="el-upload__tip">
            <i class="el-icon-warning-outline"></i>
            初始化密码：Nader@123，请输入8位以上数字，大小写英文，特殊字符四选一
          </div>
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="确认密码">
          <el-input v-model="infoFormData.confirmPsd" placeholder="请输入确认密码"></el-input>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="邮箱">
          <el-input v-model="infoFormData.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
import {cloneDeep} from "lodash"
import iwUploadImgs from "components/iw/iwUploadImgs"
export default {
  components: {
    iwUploadImgs
  },
  props: {
    infoForm: Object
  },
  data() {
    return {
      infoFormData: {},
      rules: {
        name: [
          {required: true, message: "请输入客户名称", trigger: "blur"}
        ],
        phone: [
          {required: true, message: "请填写企业管理员", trigger: "blur"}
        ]
      }
    }
  },
  mounted(){
    this.infoFormData = cloneDeep(this.infoForm)
  },
  methods: {
    uploadImage(img, field) {
      this.infoFormData[field] = img
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          alert("submit!")
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    }
  }
}
</script>

<style scoped lang="less">
// ::v-deep .el-upload {
//   width: 400px;
//   height: 120px;
//   line-height: 120px;
//   font-size: 20px;
//   background: var(--background2ndLvContainer);
//   border-radius: 4px;
//   border: 1px solid var(--border);
// }

// .el-upload__tip {
//   display: flex;
//   align-items: center;
//   font-size: 14px;
//   color: var(--fontColorSecondary);
//   margin-top: 0px;

//   .el-icon-warning-outline {
//     color: #F2A230;
//     font-size: 16px;
//     margin-right: 4px;
//   }
// }

::v-deep .el-form-item {
  margin-bottom: 10px;
}

::v-deep .el-form-item__label {
  padding: 0;
}
</style>
