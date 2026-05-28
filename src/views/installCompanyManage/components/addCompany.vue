<template>
  <iw-Modal :title="title" :visible="visible" @close="handleCancel('ruleForm')" width="650px" >
    <el-form :model="formData" :rules="rules" ref="ruleForm" label-width="80px">
      <el-form-item label="ID" prop="id" v-if="title == '编辑公司'">
        <el-input v-model="formData.id" placeholder="请输入公司名称" 
          :disabled="title == '新增公司'? false : true"></el-input>
      </el-form-item>
      <el-form-item label="公司名称" prop="companyName">
        <el-input v-model="formData.companyName" placeholder="请输入公司名称"
          :disabled="title == '新增公司'? false : true"></el-input>
      </el-form-item>
      <el-form-item label="公司地址" prop="companyAddress">
        <el-input v-model="formData.companyAddress" placeholder="请输入公司地址"></el-input>
      </el-form-item>
      <el-form-item label="联系人" prop="contacts">
        <el-input v-model="formData.contacts" placeholder="请输入联系人"></el-input>
      </el-form-item>
      <el-form-item label="联系电话" prop="phoneNum">
        <el-input v-model="formData.phoneNum" placeholder="请输入联系电话"></el-input>
      </el-form-item>
      <el-form-item label="备注" prop="notes">
        <el-input type="textarea" v-model="formData.notes" placeholder="请输入备注"></el-input>
      </el-form-item>
      <el-form-item style="margin: 20px 0 10px 0; text-align: right;">
        <el-button @click="handleCancel('ruleForm')">取消</el-button>
        <el-button type="primary" @click="handleConfirm('ruleForm')">确认</el-button>
      </el-form-item>
    </el-form>
  </iw-Modal>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import iwModal from "components/iw/iwModal"
export default {
  name: "addCompany",
  components: {
    iwModal
  },
  data() {
    return {
      formData: {},
      rules: {
        id: [
          {required: true, message: "请输入id", trigger: "blur"}
        ],
        companyName: [
          {required: true, message: "请输入公司名称", trigger: "blur"}
        ],
        companyAddress: [
          {required: true, message: "请输入公司地址", trigger: "blur"}
        ],
        contacts: [
          {required: true, message: "请输入联系人", trigger: "blur"}
        ],
        phoneNum: [
          {required: true, message: "请输入联系电话", trigger: "blur"}
        ]
      }
    }
  },
  props: {
    visible: Boolean,
    title: String
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"])
  },
  methods: {
    setFormData(data) {
      this.formData = {...data}
    },
    handleCancel(formName) {
      this.$refs[formName].resetFields()
      this.$emit("update:visible", false)
    },
    handleConfirm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.title == "新增公司") {
            http(api.installationAdd,
              {
                projectId: this.getStationCode,
                ...this.formData
              }
            ).then(() => {
              this.$message({
                type: "success",
                message: "新增成功"
              })
              this.$emit("update:visible", false)
              this.$parent.loadData()
            })
          } else {
            http(api.installationUpdate,
              {
                projectId: this.getStationCode,
                ...this.formData
              }
            ).then(() => {
              this.$message({
                type: "success",
                message: "编辑成功"
              })
              this.$emit("update:visible", false)
              this.$parent.loadData()
            })
          }
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>

.el-input{
  width: 500px;
}
::v-deep .el-textarea__inner{
  width: 500px !important;
}
</style>
