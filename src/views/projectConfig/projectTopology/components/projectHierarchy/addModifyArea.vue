<template>
  <div class="demo-drawer__content">
    <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelData">
      <el-form-item label="区域名称" prop="domainName">
        <el-input v-model.trim="modelData.domainName" :maxlength="30" @blur="checkdomainNameUnique"
          placeholder="请输入区域名称"></el-input>
      </el-form-item>
      <el-form-item label="上级区域" prop="parentCode">
         <!-- <div class="btnName inpName">
          {{ this.parentInfo.cascadeName }}
        </div> -->
        <el-tooltip v-tipsDisplay placement="top">
          <div style="max-width: 480px" v-html="parentInfo.cascadeName" slot="content"></div>
          <div class="btnName inpName">{{ parentInfo.cascadeName }}</div>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="区域类型" prop="domainCategory">
        <el-select v-model="modelData.domainCategory" placeholder="请选择" disabled>
          <el-option v-for="(item, i) in triggerModes"  :key="i" :label="item.name" :value="item.category">
          </el-option>
        </el-select>
      </el-form-item>
      <div style="width: 100%;" v-if="modelData.domainCategory=='D06'">
        <el-form-item  label="区域标签" prop="roomType">
          <el-select v-model="modelData.roomType" placeholder="请选择" clearable>
            <el-option v-for="(item, i) in areaLabelList"  :key="i" :label="item.dictValue" :value="item.dictKey">
            </el-option>
          </el-select>
        </el-form-item>
      </div>
       <el-form-item label="区域位置">
        <!-- <div class="btnName"> {{ modelData.address }}
          <i class="el-icon-location-outline" @click="showLocationModal = true" />
        </div> -->
        <el-input v-model="modelData.address" readonly placeholder="请选择地址">
          <i slot="suffix" class="el-icon-location-outline" @click="goMap"></i>
        </el-input>
      </el-form-item>

      <el-form-item v-for="(item, i ) in tableList" :label="item.name+ '（' + item.roleName +'）'" :key="i">
        <el-select v-model="modelData[item.type]" collapse-tags multiple placeholder="请选择" 
        clearable @change="handleSelectionChange" filterable>
          <el-option v-for="(item, i) in getDynamicList(i)" :value="item.id" :label="item.name" :key="i">
          </el-option>
        </el-select>
      </el-form-item>
      <div v-if="modelData.domainCategory=='D06' && isShowIllegalPowerSafetyMgmt=='1'">
        <el-form-item label="启用违规用电安全管理">
          <el-switch v-model="modelData.illegalPowerSafetyMgmtEnable" :active-value="1" :inactive-value="0"/>
        </el-form-item>
        <el-form-item v-if="modelData.illegalPowerSafetyMgmtEnable==1" label="允许违规用电次数" 
          prop="illegalPowerSafetyMgmtTimes">
          <div style="display: flex;align-items: center;">
            <el-input v-model.trim="modelData.illegalPowerSafetyMgmtTimes" @input="handleSafetyMgmtTimes"
            @clear="clearSafetyMgmtTimes" clearable></el-input>
            <el-button v-if="modalType === 2" type="primary" style="margin-left: 10px;" @click="resetConfirm">
              重置</el-button>
          </div>
        </el-form-item>
        <el-form-item v-if="modelData.illegalPowerSafetyMgmtEnable==1" label="剩余允许违规用电次数" 
          prop="illegalPowerLeftTimes">
          <el-input v-model.trim="modelData.illegalPowerLeftTimes" disabled></el-input>
        </el-form-item>
      </div>
    </el-form>
    <location-modal :visible.sync="showLocationModal" title="房间打点" :position="position"
            @submit="handleLocationChange" :address="modelData.address"/>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {Tooltip} from "element-ui"
import {mapGetters} from "vuex"
import LocationModal from "./locationModal.vue"
export default {
  components: {
    elTooltip: Tooltip,
    LocationModal
  },
  props: {
    modalType: Number, // 1新增 2修改
    form: Object, // 表单数据
    childData: Object // 选中的节点
  },
  data(){
    let checkparentCode = (rule, value, callback) => {
      if(this.parentInfo.cascadeName){
        callback()
      }else{
        callback(new Error("请选择上级区域"))
      }
    }
    return {
      position: [], // 地图位置
      parentInfo: {}, // 父节点信息
      triggerModes: [],
      areaLabelList: [],
      loadingBtn: false,
      modelData: {
        roomType: "",
        illegalPowerSafetyMgmtEnable: 1,
        illegalPowerSafetyMgmtTimes: 0,
        illegalPowerLeftTimes: 0,
        illegalPowerGetTimes: 0,
        domainName: "" // 用户姓名
      },
      rules: {
        domainName: [ 
          {required: true, message: "请输入区域名称", trigger: "blur"}
        ],
        domainCategory: [ 
          {required: true, message: "请选择区域类型", trigger: "blur"}
        ],
        roomType: [ 
          {required: true, message: "请选择区域标签", trigger: "change"}
        ],
        parentCode: [
          {required: true, validator: checkparentCode, trigger: "blur"}
        ],
        illegalPowerSafetyMgmtTimes: [ 
          {required: true, message: "请输入允许违规用电次数", trigger: "blur"},
          {validator: this.validateillegalMgmtTimes, trigger: "blur"}
        ],
        illegalPowerLeftTimes: [ 
          {required: true, message: "请输入剩余允许违规用电次数", trigger: "blur"}
        ]
      },
      isShowIllegalPowerSafetyMgmt: "0", //0:禁用，1:启用
      extendIllegalPowerSafetyMgmtTimes: 0,
      personList1: [],
      personList2: [],
      personList3: [],
      tableList: [],
      showLocationModal: false // 显示位置选择弹窗
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
    // position() {
    //   return [this.modelData.positionX, this.modelData.positionY]
    // }
  },
  mounted() {
    this.sysAccountList()
    this.getAreaLabelList()
    this.getExtendInfo()
    this.initModelData()
  },
  methods: {
    validateillegalMgmtTimes(rule, value, callback) {
      let reg = /^(10|[0-9])$/
      if (!/^\d+$/.test(value)) {
        this.modelData.illegalPowerSafetyMgmtTimes = ""
        this.modelData.illegalPowerLeftTimes = ""
        callback(new Error("请输入0-默认允许违规用电次数范围的整数之间的正整数"))
      }
      if (Number(value) > Number(this.extendIllegalPowerSafetyMgmtTimes)) {
        this.modelData.illegalPowerSafetyMgmtTimes = ""
        this.modelData.illegalPowerLeftTimes = ""
        callback(new Error("请输入0-默认允许违规用电次数范围的整数"))
        
        if (!(reg.test(Number(value)))) {
          this.modelData.illegalPowerSafetyMgmtTimes = ""
          this.modelData.illegalPowerLeftTimes = ""
          callback(new Error("请输入0-默认允许违规用电次数范围的整数之间的正整数"))
        }else {
          callback()
        }
      }else {
        callback()
      }
    },
    initModelData() {
      if(this.modalType == 2){
        setTimeout(() => {
          this.modelData = JSON.parse(JSON.stringify(this.form))
          this.triggerModes = [
            {
              category: this.modelData.domainCategory,
              name: this.modelData.categoryName
            }
          ]
          this.parentInfo = {
            cascadeName: this.form.cascadeName,
            domainCode: this.form.parentCode
          }
          this.modelData.firstContactPerson = this.form.firstContactPerson && this.form.firstContactPerson.length ? 
            this.form.firstContactPerson.split(",").map(Number) : []
          this.modelData.secondContactPerson = this.form.secondContactPerson && this.form.secondContactPerson.length ? 
            this.form.secondContactPerson.split(",").map(Number) : []
          this.modelData.thirdContactPerson = this.form.thirdContactPerson && this.form.thirdContactPerson.length ? 
            this.form.thirdContactPerson.split(",").map(Number) : []
          this.modelData.illegalPowerSafetyMgmtTimes = Number(this.form.illegalPowerSafetyMgmtTimes)
          this.modelData.illegalPowerLeftTimes = Number(this.form.illegalPowerSafetyMgmtTimes) 
            - Number(this.form.illegalPowerGetTimes)
        }, 200)
      }else{
        this.modelData = {
          roomType: "",
          illegalPowerSafetyMgmtEnable: 1,
          illegalPowerSafetyMgmtTimes: this.extendIllegalPowerSafetyMgmtTimes || 0,
          illegalPowerLeftTimes: this.extendIllegalPowerSafetyMgmtTimes || 0,
          illegalPowerGetTimes: 0
        }
        this.parentInfo = this.childData
        this.getTiggerModes(this.parentInfo.domainCategory)
      }
    },
    // 获取扩展信息（是否启用违禁电器安全用电管理）和（默认允许违禁用电次数）
    getExtendInfo() {
      http(api.extensionInformation, {projectId: this.getStationCode}).then(res => {
        this.isShowIllegalPowerSafetyMgmt = Number(res.illegalPowerSafetyMgmtEnable)
        this.extendIllegalPowerSafetyMgmtTimes = Number(res.illegalPowerSafetyMgmtTimes)
        // 使用默认值初始化
        this.modelData.illegalPowerSafetyMgmtTimes = this.extendIllegalPowerSafetyMgmtTimes
        this.modelData.illegalPowerLeftTimes = this.extendIllegalPowerSafetyMgmtTimes
      })
    },
    getDynamicList(index) {
      return this["personList" + (index + 1)]
    },
    checkdomainNameUnique(){ 
      http(api.checkdomainNameUnique, {
        domainName: this.modelData.domainName, 
        projectId: this.getStationCode, 
        domainCode: this.form.domainCode
      }).then(() => {})
        .catch(() => {
          this.modelData.domainName = ""
        })
    },
    getTiggerModes(cascadeCode) {
      http(api.domainCategoryList, {projectId: this.getStationCode, cascadeCode: cascadeCode}).then(res => {
        this.triggerModes = res
        this.modelData.domainCategory = this.triggerModes[0].category
      })
    },
    getAreaLabelList() {
      http(api.queryDictList, {dictCode: "room_type"})
        .then(res => this.areaLabelList = res)
    },
    goMap(){
      this.showLocationModal = true
      this.position = [this.modelData.positionX, this.modelData.positionY]
    },
    // 地图dialog关闭事件
    handleLocationChange({positionX, positionY, address}) {
      this.modelData.positionX = positionX
      this.modelData.positionY = positionY
      this.modelData.address = address
      this.showLocationModal = false
    },
    //新增
    confirmAdd() {
      this.loadingBtn = true
      this.$refs.modelData.validate((valid) => {
        if (valid) {
          if (this.modalType == 1) {
            this.sysAccountAdd()
          } else {
            this.sysAccountUpdate()
          }
        } else {
          return false
        }
      })
    },
    // 新增
    sysAccountAdd() {
      let params = {
        ...this.modelData,
        domainName: this.modelData.domainName,
        domainCategory: this.modelData.domainCategory,
        parentCode: this.parentInfo.domainCode,
        positionX: this.modelData.positionX,
        positionY: this.modelData.positionY,
        address: this.modelData.address,
        roomType: this.modelData.roomType,
        illegalPowerSafetyMgmtEnable: this.modelData.illegalPowerSafetyMgmtEnable,
        illegalPowerSafetyMgmtTimes: Number(this.modelData.illegalPowerSafetyMgmtTimes),
        illegalPowerLeftTimes: Number(this.modelData.illegalPowerLeftTimes),
        firstContactPerson: this.modelData.firstContactPerson && this.modelData.firstContactPerson.length 
          ? this.modelData.firstContactPerson.join(",") : "",
        secondContactPerson: this.modelData.secondContactPerson && this.modelData.secondContactPerson.length
          ? this.modelData.secondContactPerson.join(",") : "",
        thirdContactPerson: this.modelData.thirdContactPerson && this.modelData.thirdContactPerson.length
          ? this.modelData.thirdContactPerson.join(",") : "",
        projectId: this.getStationCode
      }
      http(api.saveDomain, params).then(() => {
        this.loadingBtn = false
        this.$message.success("新增区域成功")
        this.$emit("close", this.loadingBtn)
      })
    },
    // 修改
    sysAccountUpdate(){
      let params = {
        ...this.modelData,
        domainName: this.modelData.domainName,
        domainCategory: this.modelData.domainCategory,
        parentCode: this.parentInfo.domainCode,
        positionX: this.modelData.positionX,
        positionY: this.modelData.positionY,
        address: this.modelData.address,
        roomType: this.modelData.roomType,
        illegalPowerSafetyMgmtEnable: this.modelData.illegalPowerSafetyMgmtEnable,
        illegalPowerSafetyMgmtTimes: Number(this.modelData.illegalPowerSafetyMgmtTimes),
        illegalPowerLeftTimes: Number(this.modelData.illegalPowerLeftTimes),
        firstContactPerson: this.modelData.firstContactPerson && this.modelData.firstContactPerson.length 
          ? this.modelData.firstContactPerson.join(",") : "",
        secondContactPerson: this.modelData.secondContactPerson && this.modelData.secondContactPerson.length
          ? this.modelData.secondContactPerson.join(",") : "",
        thirdContactPerson: this.modelData.thirdContactPerson && this.modelData.thirdContactPerson.length
          ? this.modelData.thirdContactPerson.join(",") : "",
        projectId: this.getStationCode,
        domainCode: this.form.domainCode
      }
      http(api.updateDomain, params).then(() => {
        this.loadingBtn = false
        this.$message.success("编辑区域成功")
        this.$emit("close", this.loadingBtn)
      })
    },
    // 判断责任人最多只能选择三个
    handleSelectionChange() {
      if (this.modelData.firstContactPerson.length > 10 || this.modelData.secondContactPerson.length > 10
       || this.modelData.thirdContactPerson.length > 10) {
        this.$message.warning("每级责任人最多支持10个")
        // 截断数组，只保留前三个
        this.modelData.firstContactPerson = this.modelData.firstContactPerson.slice(0, 10)
        this.modelData.secondContactPerson = this.modelData.secondContactPerson.slice(0, 10)
        this.modelData.thirdContactPerson = this.modelData.thirdContactPerson.slice(0, 10)
      }
    },
    sysAccountList() {
      let obj = {
        projectId: this.getStationCode
      }
      http(api.morePersonList, obj).then((res) => {
        this.tableList = res
        this.getPersonList()
      })
    },
    getPersonList() {
      this.tableList.forEach((item, index)=>{
        http(api.selectList, {level: item.type, projectId: this.getStationCode}).then(res => {
          this["personList" + (index + 1)] = res
        })
      })
    },
    clearSafetyMgmtTimes(){
      this.modelData.illegalPowerSafetyMgmtTimes = ""
      this.modelData.illegalPowerLeftTimes = ""
    },
    handleSafetyMgmtTimes(val) {
      // 处理空值情况
      if (!val) {
        this.modelData.illegalPowerSafetyMgmtTimes = ""
        this.modelData.illegalPowerLeftTimes = ""
        return
      }
      // 如果是编辑时，允许违规用电次数不能小于已经获取的次数
      // if(this.modalType === 2){
      //   if (Number(val) < Number(this.modelData.illegalPowerGetTimes)) {
      //     this.modelData.illegalPowerSafetyMgmtTimes = ""
      //     this.modelData.illegalPowerLeftTimes = ""
      //     this.$message.warning("“允许违规用电次数”不能小于“已经获取的次数”")
      //     return
      //   }
      // }
      const isPureNumber = /^[0-9]+$/.test(val.trim())
      // 或：若允许小数，可改用 /^[0-9]+(\.[0-9]+)?$/，但需结合业务判断是否需要小数
      if (!isPureNumber) {
        // 输入特殊字符串时，清空关联字段，不触发计算
        this.modelData.illegalPowerSafetyMgmtTimes = ""
        this.modelData.illegalPowerLeftTimes = ""
        return
      }
      // 计算剩余次数
      const usedTimes = this.modalType === 2 ? Number(this.modelData.illegalPowerGetTimes || 0) : 0
      this.modelData.illegalPowerLeftTimes = Number(val) - usedTimes
    },
    resetConfirm() {
      let alertMsg = "是否重置“允许违规用电次数”为“默认允许违规用电次数”？"
      this.$confirm(alertMsg, "重置次数", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.resetIllegalPower, {domainCode: this.form.domainCode}).then(() => {
          this.modelData.illegalPowerSafetyMgmtTimes = ""
          this.modelData.illegalPowerLeftTimes = ""
          this.$set(this.modelData, "illegalPowerSafetyMgmtTimes", this.extendIllegalPowerSafetyMgmtTimes)
          this.$set(this.modelData, "illegalPowerLeftTimes", this.extendIllegalPowerSafetyMgmtTimes)
          this.$message.success("重置成功")
          this.$emit("refresh")
        })
      })
    }
  }
}
</script>
<style scoped lang="less">
.saveForm {
  display: flex;
  flex-wrap: wrap;

  // border: 1px solid red;
  .el-form-item {
    width: 100%;
    margin-bottom: 24px;
    margin-right: 0 !important;
    /deep/.el-form-item__label{
      padding: 0 !important;
      line-height: 14px;
      padding-bottom: 8px !important;
    }
    .el-form-item__content {
      width: calc(100% - 80px);

      .el-select {
        width: 100% !important;
      }
    }
    .btnName{
      width: 100%;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0 32px 0 16px;
      position: relative;
      height: 40px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      .el-icon-location-outline{
        position: absolute;
        right: 16px;
        top: 10px;
        font-size: 18px;
      }
    }
    .inpName{
      background: var(--infoBtnColor) !important;
      color: var(--fontColorSecondary) !important;
      border: 1px solid var(--border) !important;
      border-radius: 8px;
    }
  }
}
.el-icon-location-outline{
  cursor: pointer;
  font-size: 24px;
  margin-top: 7px;
}
::v-deep .ellipsis-input .el-input__inner {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

