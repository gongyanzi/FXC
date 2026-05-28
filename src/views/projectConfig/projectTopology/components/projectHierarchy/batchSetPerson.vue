<template>
  <div class="batchSetPerson">
    <div class="selectBox">
      <el-select class="selOne" v-model="modelData.type" placeholder="请选择" clearable @change="changeType" filterable>
        <el-option v-for="(item, i) in responsibleList"  :key="i"  :value="item.type"
          :label="item.name + '('+ item.roleName +')'"></el-option>
      </el-select>
      <el-select class="selTwo" v-model="modelData.thirdContactPerson" multiple collapse-tags filterable
        placeholder="请选择" clearable @change="thirdContactPersonChange">
        <el-option v-for="(item, i) in personList" :value="item.id" :label="item.name+'('+ item.phone +')'" :key="i" />
      </el-select>
    </div>
    <el-button type="text" @click="dialogVisible=true" icon="el-icon-plus">新增责任人</el-button>
    <iwDrawer title="新增责任人" :visible.sync="dialogVisible" direction="rtl" size="50%" ref="drawer">
      <addModifyPerson :form="modelData" v-if="dialogVisible" :modalType="1" ref="refChild" @close="closeAddEdit" />
      <template slot="footer">
        <el-button type="info" @click="dialogVisible = false;loadingBtn=false;">取消</el-button>
        <el-button type="primary" @click="confirmSubmit()">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import iwDrawer from "../../../../../components/iw/iwDrawer.vue"
import addModifyPerson from "../responsibleManagement/addModifyPerson"
import {mapGetters} from "vuex"
export default {
  components: {
    addModifyPerson,
    iwDrawer
  },
  data() {
    return {
      dialogVisible: false,
      responsibleList: [],
      personList: [],
      modelData: {}
    }
  },
  props: {
    multipleSelection: Array
  },
  mounted() {
    this.sysAccountList()
  }, computed: {
    ...mapGetters("login", ["getStationCode"])

  },
  methods: {
    thirdContactPersonChange(val){
      if (val.length > 10) {
        this.$message.warning("最多只能选择10个责任人")
        this.modelData.thirdContactPerson.pop()
      }
    },
    changeType() {
      this.modelData.thirdContactPerson = []
      if(this.modelData.type){
        this.getPersonList()
      }else{
        this.personList = []
      }
    },
    sysAccountList() {
      let obj = {
        projectId: this.getStationCode
      }
      http(api.morePersonList, obj).then((res) => {
        this.responsibleList = res
      })
    },
    closeAddEdit(){
      this.dialogVisible = false
    },
    confirmSubmit(){
      this.$refs.refChild.confirmAdd()
    },
    confirmAdd(){
      let domainCodeList = []
      this.multipleSelection.forEach(item => {
        domainCodeList.push(item.domainCode)
      })
      let personStr = this.modelData.thirdContactPerson.length > 0 ? this.modelData.thirdContactPerson.join(",") : ""

      let data = {
        domainCodeList: domainCodeList
      }
      this.modelData.type == "firstContactPerson" ? data.firstContactPerson = personStr : "",
      this.modelData.type == "secondContactPerson" ? data.secondContactPerson = personStr : "",
      this.modelData.type == "thirdContactPerson" ? data.thirdContactPerson = personStr : "",
      http(api.batchSetCharge, data).then(() => {
        this.$message.success("设置成功")
        this.$emit("closeSuccess")
      })
    },
    getPersonList() {
      http(api.selectList, {projectId: this.getStationCode, level: this.modelData.type}).then(res => {
        this.personList = res
      })
    }
  }
}
</script>
<style lang="less" scoped>
.selectBox{
  width: 750px;
  border: 1px solid var(--border);
  border-radius: 8px;
  margin: 24px 0 12px 0;
  .selOne{
    width: 200px;
    border-right: 1px solid var(--border);
    ::v-deep .el-input__inner{
      border: none !important;
    }
  }
  .selTwo{
    width: 545px;
    ::v-deep .el-input__inner{
      border: none !important;
    }
  }
}
::v-deep .el-select__tags-text{
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

