<template>
  <IwModal :visible="isVisible" :title="'远程'+posswordTitle" @close="handleClose" 
  width="400px"   :close-on-click-modal="false">
    <el-form ref="form" :model="form" :rules="rules" class="ep-form" size="middle">
      <el-form-item label="控制密码" prop="password">
        <el-input v-model.trim="form.password" type="password"  
        :show-password="true" :maxlength="30" placeholder="请输入控制密码"/>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="$emit('onCancel')">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import IwModal from "../../../components/iw/iwModal"

export default {
  name: "passWordMoadal",
  components: {
    IwModal
  },
  props: {
    isVisible: Boolean,
    posswordTitle: String
  },
  data() {
    return {
      form: {},
      rules: {
        password: [
          {required: true, message: "密码不能为空", trigger: "blur"}
        ]
      }
    }
  },
  mounted() {
  },
  watch: {
    isVisible() {
      if (this.isVisible) {
        this.form = {}
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.$emit("addInputCancel", this.form.password)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
</style>
