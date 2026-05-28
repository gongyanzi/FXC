<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="80px" ref="form" :rules="rules">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="回路名称" prop="nodeName">
          <el-input v-model="form.nodeName" :maxlength="30"/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"

export default {
  name: "loopBasicInfo",
  mixins: [basicInfo],
  data() {
    return {
      rules: {nodeName: [{required: true, trigger: "blur", message: "请输入回路名称"}]}
    }
  }
}
</script>

<style scoped>

</style>
