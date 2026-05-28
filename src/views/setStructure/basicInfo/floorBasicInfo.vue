<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="80px" :rules="rules" ref="form">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="楼层名称" prop="nodeName">
          <el-input v-model="form.nodeName" :maxlength="30"/>
        </el-form-item>
        <el-form-item label="楼层" prop="floor">
          <el-input v-model="form.floor" type="number" :maxlength="30"/>
        </el-form-item>
        <el-form-item label="人员数量" prop="peopleNumber">
          <iw-input-with-unit v-model="form.peopleNumber" unit="人" type="number"/>
        </el-form-item>
        
        <el-form-item label="排序" prop="sort">
          <iw-input-with-unit v-model="form.sort" type="number"/>
        </el-form-item>
        <el-form-item label="图片" prop="area">
          <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950"/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"
import {REGEX_INT, REGEX_POSITIVE_INT} from "utils/rules"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"

export default {
  name: "floorBasicInfo",
  components: {IwInputWithUnit},
  mixins: [basicInfo],
  data() {
    return {
      rules: {
        nodeName: [{required: true, trigger: "blur", message: "请输入建筑名称"}],
        floor: [{pattern: REGEX_INT, message: "楼层须为整数", trigger: "blur"}],
        peopleNumber: [{pattern: REGEX_POSITIVE_INT, message: "人员数量须为正整数", trigger: "blur"}],
        sort: [{pattern: REGEX_POSITIVE_INT, message: "排序须为正整数", trigger: "blur"}]
      }
    }
  }
}
</script>

<style scoped>

</style>
