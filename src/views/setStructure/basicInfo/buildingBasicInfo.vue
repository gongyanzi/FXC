<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="80px" :rules="rules" ref="form">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="建筑名称" prop="nodeName">
          <el-input v-model="form.nodeName" :maxlength="30"/>
        </el-form-item>
        <el-form-item label="建筑地址" prop="buildAddress">
          <el-input v-model="form.buildAddress" :maxlength="30"/>
        </el-form-item>
        <el-form-item label="建筑面积" prop="buildArea">
          <iw-input-with-unit v-model="form.buildArea" unit="m²" type="number"/>
        </el-form-item>
        <el-form-item label="人员数量" prop="peopleNumber">
          <iw-input-with-unit v-model="form.peopleNumber" unit="人" type="number"/>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <iw-input-with-unit v-model="form.sort" type="number"/>
        </el-form-item>
        <el-form-item label="图片" prop="pic">
          <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950"/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import IwInputWithUnit from "../../../components/iw/iwInputWithUnit"
import basicInfo from "./basicInfoScript"
import {REGEX_POSITIVE_INT, REGEX_POSITIVE_NUMBER} from "utils/rules"

export default {
  name: "buildingBasicInfo",
  mixins: [basicInfo],
  components: {
    IwInputWithUnit
  },
  data() {
    return {
      rules: {
        nodeName: [{required: true, trigger: "blur", message: "请输入建筑名称"}],
        buildArea: [{pattern: REGEX_POSITIVE_NUMBER, message: "建筑面积须为正数", trigger: "blur"}],
        peopleNumber: [{pattern: REGEX_POSITIVE_INT, message: "人员数量须为正整数", trigger: "blur"}],
        sort: [{pattern: REGEX_POSITIVE_INT, message: "排序须为正整数", trigger: "blur"}]
      }
    }
  }
}
</script>

<style scoped lang="less">


</style>
