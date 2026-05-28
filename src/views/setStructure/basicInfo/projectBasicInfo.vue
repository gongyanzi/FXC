<template>
  <info-layout>
    <el-form :model="form" size="small" label-width="80px" :rules="rules">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="项目名称" prop="nodeName">
          <el-input v-model="form.nodeName" disabled/>
        </el-form-item>
        <el-form-item prop="position" label-width="0" class="position2">
          <el-col :span="12">
            <el-form-item label="经度">
              <el-input v-model="form.positionX" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度">
              <el-input v-model="form.positionY" disabled/>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="所属地区" prop="regin">
          <el-input v-model="form.regin" disabled/>
        </el-form-item>
        <el-form-item label="详细地址" prop="address">
          <el-input v-model="form.address" disabled/>
        </el-form-item>
        <el-form-item label="项目类型" prop="projectType">
          <el-input v-model="form.projectType" disabled/>
        </el-form-item>
        <el-form-item label="项目图片">
          <image-upload :pic="form.projectPic" size="small" disabled hide-size-text/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"
export default {
  name: "projectBasicInfo",
  mixins: [basicInfo],
  data() {
    return {
      rules: {}
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .info-footer {
  display: none;
}

.el-col .el-form-item {
  width: 100% !important;
}
</style>
