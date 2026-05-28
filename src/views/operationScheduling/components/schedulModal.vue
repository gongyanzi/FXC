<template>
  <el-form :model="formData" ref="ruleForm" label-position="top">
    <el-form-item prop="personName" label="姓名">
      <el-input v-model="formData.personName" placeholder="请输入姓名" disabled></el-input>
    </el-form-item>
    <el-form-item prop="shiftId" label="班次">
      <el-select v-model="formData.shiftId" placeholder="请选择班次" clearable>
        <el-option v-for="item in groupArray" :key="item.id" :label="item.name" :value="item.id">
        </el-option>
      </el-select>
    </el-form-item>
    <el-form-item style="margin: 20px 0 10px 0; text-align: right;">
      <el-button @click="$emit('onCancel')">取消</el-button>
      <el-button :loading="loading" type="primary" @click="handleConfirm">确定</el-button>
    </el-form-item>
  </el-form>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
export default {
  name: "schedulModal",
  props: {
    scheduSetObj: Object
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      formData: {},
      loading: false,
      rules: {
        shiftId: [
          {required: true, message: "请选择班次", trigger: "change"}
        ]
      },
      groupArray: [] // 运维小组所有人员
    }
  },
  watch: {
    scheduSetObj: {
      handler(val) {
        console.log(val, "isShowSchedul")
        this.formData = val
        this.getOperateGroupList()
      },
      immediate: true
    }
  },
  mounted() {
    
  },
  methods: {
    // 获取班次列表
    getOperateGroupList() {
      http(api.shiftScheduList, {
        projectId: this.getStationCode
      }).then(res => {
        this.groupArray = res
        this.groupArray.forEach(item => {
          if (item.name === this.formData.shiftName) {
            this.formData.shiftId = item.id
          }
        })
      })
    },
    // 保存排班设置
    handleConfirm() {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          this.loading = true
          http(api.schedulingUpdate, {
            projectId: this.getStationCode,
            ...this.scheduSetObj,
            ...this.formData
          }).then(res => {
            if (res) {
              this.loading = false
              this.$message({
                type: "success",
                message: "排班设置成功"
              })
              this.$emit("onCancel")
            }
          }).catch(() => {
            this.loading = false
            this.$message({
              type: "error",
              message: "排班设置失败" 
            })
          })
        }
      })
    }
  }
}
</script>

<style scoped lang="less">
::v-deep .el-form-item__label {
  line-height: normal;
}
.el-select {
  width: 100%;
}
</style>
