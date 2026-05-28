<template>
  <el-form label-position="top" class="saveForm" ref="modelDatas">
    <el-form-item>
      <el-button :type="active == 0 ? 'primary' : ''" @click="changeButton(0)">审核通过</el-button>
      <el-button :type="active == 1 ? 'danger' : ''" :class="{'reject': active == 0}" 
        @click="changeButton(1)">驳回</el-button>
    </el-form-item>
    <el-form-item label="描述">
      <el-input v-model.trim="modelData.remark" type="textarea" placeholder="请输入描述" 
        show-word-limit :rows="5" :maxlength="300"></el-input>
    </el-form-item>
  </el-form>
</template>
<script>
import api from "api"
import http from "http"

export default {
  name: "examine",
  props: {
    rowData: Object,
    multipleSelection: Array
  },
  data() {
    return {
      active: 0,
      modelData: {
        state: 0, //审核状态（0:通过,1:驳回）
        remark: "" //审核意见
      }
    }
  },
  methods: {
    changeButton(type){
      this.active = type
      this.modelData.state = type
    },
    confirmExa() {
      // if(this.active == 1 && this.modelData.remark == ""){
      //   this.$message.warning("驳回时描述不能为空")
      //   return
      // }
      let workIdList = []
      if(this.rowData){
        workIdList = [this.rowData.id]
      }else{
        workIdList = this.multipleSelection.map(item => item.id)
      }
      http(api.eventWorkAudit, {
        workIdList,
        state: this.modelData.state,
        remark: this.modelData.remark
      }).then(() => {
        this.$message.success("审核成功")
        this.$emit("confirmExamineRefresh")
        this.$emit("refreshDetail")
      })
    }
  }
}
</script>
<style lang="less" scoped>
/deep/ .el-button {
  width: 120px;
}
.reject {
  &:hover {
    color: var(--error);
    background: var(--errorAlpha10Per);
    border: 1px solid var(--errorHover);
  }
}
</style>
