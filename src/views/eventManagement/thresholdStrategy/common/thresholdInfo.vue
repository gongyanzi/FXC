<template>
  <div class="stepsBox">
    <div class="title">
      <!-- <svg-icon icon-class="baseInfo" class-name="title-icon"></svg-icon> -->
      填写基本信息
    </div>
    <div class="base-form">
      <el-form label-position="top" :model="ruleForm" 
        :rules="rules" ref="ruleForm" label-width="150px" class="demo-ruleForm">
        <el-form-item label="报警类型" prop="strategyType">
          <el-select v-model="ruleForm.strategyType" placeholder="请选择" clearable>
          <el-option v-for="(item, i) in strategyTypeList" :value="item.dictKey" :label="item.dictValue" :key="i">
          </el-option>
        </el-select>
        </el-form-item>
        <el-form-item label="策略名称" prop="strategyName">
          <el-input v-model.trim="ruleForm.strategyName" maxlength="30" @blur="checkName"></el-input>
        </el-form-item>
        <el-form-item label="报警级别" prop="strategyLevel">
          <el-select v-model="ruleForm.strategyLevel" placeholder="请选择" clearable>
          <el-option v-for="(item, i) in strategyLevelList" :value="item.dictKey" :label="item.dictValue" :key="i">
          </el-option>
        </el-select>
        </el-form-item>
        <el-form-item label="是否启用" prop="status">
          <el-radio-group v-model="ruleForm.status">
            <el-radio :label="0">是</el-radio>
            <el-radio :label="1">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="说明" prop="description" class="desc">
          <el-input type="textarea" maxlength="200" v-model="ruleForm.description" :rows="5"></el-input>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
export default {
  name: "thresholdInfo",
  data() {
    return {
      strategyTypeList: [],
      strategyLevelList: [],
      ruleForm: {
        strategyName: "",
        status: 0,
        description: ""
      },
      rules: {
        strategyType: [
          {required: true, message: "请选择报警类型", trigger: "change"}
        ],
        strategyLevel: [
          {required: true, message: "请选择报警级别", trigger: "change"}
        ],
        strategyName: [
          {required: true, message: "请输入策略名称", trigger: "blur"}
        ],
        status: [
          {required: true, message: "请选择是否启用", trigger: "change"}
        ]
      }
    }
  },
  created(){
    this.getSelectList()
    if(this.dataForm.strategyType){
      this.$set(this.ruleForm, "strategyType", this.dataForm.strategyType)
      this.$set(this.ruleForm, "strategyName", this.dataForm.strategyName)
      this.$set(this.ruleForm, "strategyLevel", this.dataForm.strategyLevel)
      this.$set(this.ruleForm, "status", this.dataForm.status)
      this.$set(this.ruleForm, "description", this.dataForm.description)
    }
  },
  computed: {...mapGetters("login", ["getStationCode"])},
  props: {
    strategyId: String,
    dataForm: {
      type: Object
    }
  },
  watch: {
    dataForm: {
      deep: true,
      handler() {
        this.$set(this.ruleForm, "strategyType", this.dataForm.strategyType)
        this.$set(this.ruleForm, "strategyName", this.dataForm.strategyName)
        this.$set(this.ruleForm, "strategyLevel", this.dataForm.strategyLevel)
        this.$set(this.ruleForm, "status", this.dataForm.status)
        this.$set(this.ruleForm, "description", this.dataForm.description)
      }
    }
  },
  methods: {
    checkName(event){
      http(api.strategyCheckNameUnique, {projectId: this.getStationCode, strategyId: this.strategyId, 
        strategyName: event.target.value})
        .then(() => {
        }).catch(() => {
          this.ruleForm.strategyName = ""
        })
    },
    getSelectList(){
      http(api.queryDictList, {dictCode: "strategy_level"}).then(res => {
        this.strategyLevelList = res
        // if(this.strategyId == ""){
        //   this.$set(this.ruleForm, "strategyLevel", res[0].dictKey)
        // }
      })
      http(api.queryDictList, {dictCode: "strategy_type"}).then(res => this.strategyTypeList = res)
    },
    nextGo(callback) {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          callback ? callback(true) : ""
          this.$emit("getValue", this.ruleForm)
        }else{
          callback ? callback(false) : ""
        }
      })
    }
  }

}
</script>
<style lang="less" scoped>
@import "../less/less";

.el-form {
  width: 700px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.base-form{
  width: 100%;
  display: flex;
  justify-content: center;
  /deep/.el-form-item{
    width: 100%;
    .el-form-item__label{
      font-size: 16px;
      line-height: 16px;
    }
  }
  .desc{
    width: 100%;
  }
  /deep/.el-select{
    width: 100% !important;
  }
}
</style>
