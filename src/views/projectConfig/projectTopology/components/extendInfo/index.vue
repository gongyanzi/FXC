<template>
  <div class="extendContainer">
    <div class="content">
      <div class="navMenu">
        <!-- <div class="navLi" :class="{active: activeSection === 'section1'}" @click="scrollTo('section1')">
          数据采集频率
        </div> -->
        <div class="navLi" :class="{active: activeSection === 'section2'}" @click="scrollTo('section2')">
          逐级/越级报警通知
        </div>
        <!-- <div class="navLi" :class="{active: activeSection === 'section3'}" @click="scrollTo('section3')">
          电动自行车充电
        </div> -->
        <div class="navLi" :class="{active: activeSection === 'section4'}" @click="scrollTo('section4')">
          违规用电安全管理
        </div>
        <!-- <div class="navLi" :class="{active: activeSection === 'section5'}" @click="scrollTo('section5')">
          工单
        </div> -->
      </div>
      <!-- 右侧内容区域（非循环实现） -->
      <div class="contentArea scrollWarrp" ref="content">
        <el-form ref="extendFormRef" :model="extendForm" :rules="rules">
          <!-- <div id="section1" class="contentSection">
            <div class="title">数据采集频率</div>
            <div class="contentEdit">
              数据采集频率: {{extendForm.acquisitionFrequency}}
              <el-button type="text" >设置</el-button>
            </div>
          </div> -->
          <div id="section2" class="contentSection">
            <div class="title firstTitle"><p class="line"></p>逐级/越级报警通知</div>
            <div class="warnNav rightPerson">
              <el-form-item prop="alarmOccurEnable" class="leftItem">
                <el-switch v-model="extendForm.alarmOccurEnable" :active-value="'1'" :inactive-value="'0'" 
                active-text="启用" inactive-text="禁用"/>
              </el-form-item>
              报警发生
              <el-form-item prop="alarmOccurHour">
                <el-input v-model="extendForm.alarmOccurHour" type="number" class="shortInp" clearable/>
              </el-form-item>
              小时内未处理，
              <div style="margin-left: auto;">
                通知到
                <el-form-item prop="alarmOccurNotice">
                  <el-select v-model="extendForm.alarmOccurNotice" class="inps" multiple collapse-tags 
                    placeholder="请选择" clearable>
                    <el-option v-for="(item, i) in personList" :key="i" :value="item.type" 
                      :label="item.name + '（' + item.roleName + ')'"/>
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <div class="warnNav rightPerson">
              <el-form-item prop="breachElectricEnable" class="leftItem">
                <el-switch v-model="extendForm.breachElectricEnable" :active-value="'1'" :inactive-value="'0'"
                active-text="启用" inactive-text="禁用"/>
              </el-form-item>
              某一区域违规用电类报警
              <el-form-item prop="breachElectricHour">
                <el-input v-model="extendForm.breachElectricHour" type="number" class="shortInp" clearable/> 
              </el-form-item>
              小时内发生
              <el-form-item prop="breachElectricTimes">
                <el-input v-model="extendForm.breachElectricTimes" type="number"  class="shortInp" clearable/>
              </el-form-item>次，
              <div style="margin-left: auto;">
                通知到
                <el-form-item prop="breachElectricNotice">
                  <el-select v-model="extendForm.breachElectricNotice" multiple collapse-tags 
                    placeholder="请选择" class="inps" clearable>
                    <el-option v-for="(item, i) in personList" :key="i" :value="item.type" 
                      :label="item.name + '（' + item.roleName + ')'"/>
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <div class="warnNav rightPerson">
              <el-form-item prop="regionEnable" class="leftItem">
                <el-switch v-model="extendForm.regionEnable" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用"/>
              </el-form-item>
              某一区域
              <el-form-item prop="regionHour">
                <el-input v-model="extendForm.regionHour" type="number"  class="shortInp" clearable/>
              </el-form-item>
              小时内发生
              <el-form-item prop="regionTimes">
                <el-input v-model="extendForm.regionTimes" type="number"  class="shortInp" clearable/>
              </el-form-item>次报警，
              <div style="margin-left: auto;">
                通知到
                <el-form-item prop="regionNotice">
                  <el-select v-model="extendForm.regionNotice" multiple collapse-tags placeholder="请选择" 
                    clearable class="inps">
                    <el-option v-for="(item, i) in personList" :key="i" :value="item.type"
                      :label="item.name + '（' + item.roleName + ')'"/>
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <el-button type="primary" @click="saveExtend">保存</el-button>
          </div>
          <!--<div id="section3" class="contentSection">
            <div class="title"><p class="line"></p>电动自行车充电</div>
            <div class="warnNav">
              <el-form-item prop="chargingEnable">
                <el-switch v-model="extendForm.chargingEnable" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用"/>
              </el-form-item>禁止电动自行车充电
            </div>
            <div class="warnNav">
              <el-form-item prop="overchargeAlarm">
                <el-switch v-model="extendForm.overchargeAlarm" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用"/>
              </el-form-item>过充报警
            </div>
            <el-button type="primary" @click="saveExtend">保存</el-button>
          </div> -->
          <div id="section4" class="contentSection">
            <div class="title"><p class="line"></p>违规用电安全管理</div>
            <div class="warnNav">
              <el-form-item prop="illegalPowerSafetyMgmtEnable">
                <el-switch v-model="extendForm.illegalPowerSafetyMgmtEnable" :active-value="'1'" :inactive-value="'0'" 
                active-text="启用" inactive-text="禁用"/>
              </el-form-item>
              <span style="margin: 0 124px 0 12px;">启用违规电器安全用电管理</span>
              默认允许违规用电次数
              <el-form-item prop="illegalPowerSafetyMgmtTimes">
                <el-input v-model="extendForm.illegalPowerSafetyMgmtTimes" class="shortInp" maxlength="10"
                @input="handleIllegalPowerSafetyMgmtTimes" clearable style="width: 140px;"/>
              </el-form-item>次
            </div>
            <div class="warnNavBorder">
              <p class="title">未超过允许违规用电次数</p>
              <div class="warnNavBorder_item">
                <el-form-item prop="notExceedIllegalCountEnable" class="leftItem">
                  <el-switch v-model="extendForm.notExceedIllegalCountEnable" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用"/>
                </el-form-item> 违规用电报警后未解除，经过 
                <el-form-item prop="notExceedIllegalCountSeconds">
                  <el-input v-model="extendForm.notExceedIllegalCountSeconds" type="number" class="shortInp" clearable/>
                </el-form-item> 秒，通知到
                <el-form-item prop="notExceedIllegalCountNotice">
                  <el-select v-model="extendForm.notExceedIllegalCountNotice" class="inps" multiple collapse-tags 
                    placeholder="请选择" clearable>
                    <el-option v-for="(item, i) in personList" :key="i" :value="item.type" 
                      :label="item.name + '（' + item.roleName + ')'"/>
                  </el-select>
                </el-form-item>
                并断电，断电后经过
                <el-form-item prop="notExceedIllegalCountPowerSeconds">
                  <el-input v-model="extendForm.notExceedIllegalCountPowerSeconds" 
                    type="number" class="shortInp" clearable/>
                </el-form-item>
                秒，允许本地合闸
              </div>
            </div>
            <div class="warnNavBorder">
              <p class="title">
                超过允许违规用电次数
                <span>超过默认允许违规用电次数，必须重置次数后，才可正常使用</span>
              </p>
              <div class="warnNavBorder_item">
                是否强制断电
                <el-form-item prop="overViolationCountEnable">
                  <el-radio-group v-model="extendForm.overViolationCountEnable">
                    <el-radio label="1">
                      是<span class="label_txt">不允许任何设备用电，断路器自动分闸</span>
                    </el-radio>
                    <el-radio label="0">
                      否<span class="label_txt">允许除违禁电器外的设备用电</span>
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </div>
            </div>
            <div class="warnNavBorder">
              <div class="warnNavBorder_item noMargin">
                <el-form-item prop="overViolationCountElectricEnable" class="leftItem">
                  <el-switch v-model="extendForm.overViolationCountElectricEnable" :active-value="'1'" 
                    :inactive-value="'0'" active-text="启用" inactive-text="禁用"/>
                </el-form-item>
                违规用电剩余
                <el-form-item prop="overViolationCountTimes">
                  <el-input v-model="extendForm.overViolationCountTimes" type="number" class="shortInp" 
                    max="10" min="1" style="width: 160px;" clearable/>
                </el-form-item>
                次，通知到
                <el-form-item prop="overViolationCountNotice">
                  <el-select v-model="extendForm.overViolationCountNotice" class="inps" multiple collapse-tags 
                    placeholder="请选择" clearable>
                    <el-option v-for="(item, i) in personList" :key="i" :value="item.type" 
                      :label="item.name + '（' + item.roleName + ')'"/>
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <el-button style="margin:12px 0 24px 0;" type="primary" @click="saveExtend">保存</el-button>
          </div>
          <!-- <div id="section5" class="contentSection">
            <div class="title"><p class="line"></p>工单</div>
            <div class="warnNav">
              <el-form-item prop="workEnable">
                <el-switch v-model="extendForm.workEnable" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用" @change="workEnableChange"/>
              </el-form-item>启用工单 
            </div>
            <div class="warnNav" v-if="extendForm.workEnable == '1'">
              <el-form-item prop="workElectricalFaultAuto">
                <el-switch v-model="extendForm.workElectricalFaultAuto" :active-value="'1'" :inactive-value="'0'" 
                  active-text="启用" inactive-text="禁用"/>
              </el-form-item>故障跳闸报警自动生成工单
            </div>
            <el-button type="primary" @click="saveExtend">保存</el-button>
          </div> -->
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {oneToTen, oneToTwentyFour, threeThousandToSixHundred} from "utils/rules"
export default {
  data() {
    return {
      activeSection: "section2",
      personList: [], // 责任人级别
      extendForm: {
        acquisitionFrequency: "", // 数据采集频率
        alarmOccurEnable: "", // 报警发生禁启用状态
        alarmOccurHour: "", // 报警发生小时
        alarmOccurNotice: [], // 报警发生小时通知责任人
        loadIdentificationEnable: "", // 负荷识别禁启用状态
        loadIdentificationHour: "", // 负荷识别小时
        loadIdentificationTime: "", // 负荷识别次数
        loadIdentificationNotice: [], // 负荷识别通知责任人
        breachElectricEnable: "", // 违规用电禁启用状态
        breachElectricHour: "", // 违规用电小时
        breachElectricTimes: "", // 违规用电次数
        breachElectricNotice: [], // 违规用电通知责任人
        regionEnable: "", // 区域报警禁启用状态
        regionHour: "", // 区域报警小时
        regionTimes: "", // 区域报警次数
        regionNotice: [], // 区域报警通知责任人
        chargingEnable: "", // 电动车自行充电禁启用状态
        overchargeAlarm: "", // 过充报警
        illegalPowerSafetyMgmtEnable: "",
        illegalPowerSafetyMgmtTimes: "",
        notExceedIllegalCountEnable: "",
        notExceedIllegalCountSeconds: "", // 未超过允许违规用电次数-经过-秒
        notExceedIllegalCountNotice: [],
        notExceedIllegalCountPowerSeconds: "", //未超过允许违规用电次数-断电-秒
        overViolationCountEnable: "",
        overViolationCountElectricEnable: "",
        overViolationCountTimes: "",
        overViolationCountNotice: [],
        workEnable: "",
        workElectricalFaultAuto: ""
      },
      rules: {
        alarmOccurHour: [{validator: oneToTwentyFour, message: "1-24", trigger: "blur"}],
        alarmOccurNotice: [{required: true, message: "请选择通知人", trigger: "change"}],
        breachElectricHour: [{validator: oneToTwentyFour, message: "1-24", trigger: "blur"}],
        regionHour: [{validator: oneToTwentyFour, message: "1-24", trigger: "blur"}],
        breachElectricTimes: [{validator: oneToTen, message: "1-10", trigger: "blur"}],
        breachElectricNotice: [{required: true, message: "请选择通知人", trigger: "change"}],
        illegalPowerSafetyMgmtTimes: [{validator: this.validateillegalPowerSafetyMgmtTimes, trigger: "blur"}],
        regionTimes: [{validator: oneToTen, message: "1-10", trigger: "blur"}],
        regionNotice: [{required: true, message: "请选择通知人", trigger: "change"}],
        notExceedIllegalCountSeconds: [{validator: threeThousandToSixHundred, message: "1-3600", trigger: "blur"}],
        notExceedIllegalCountNotice: [{required: true, message: "请选择通知人", trigger: "change"}],
        notExceedIllegalCountPowerSeconds: [{validator: threeThousandToSixHundred, message: "1-3600", trigger: "blur"}],
        overViolationCountTimes: [
          {required: true, message: "请输入违规用电次数", trigger: "blur"},
          {validator: this.validateOverViolationCountTimes, trigger: "blur"}],
        overViolationCountNotice: [{required: true, message: "请选择通知人", trigger: "change"}]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.getPerson()
    this.getExtendInfo()
  },
  methods: {
    // 验证网关地址
    validateillegalPowerSafetyMgmtTimes(rule, value, callback) {
      if (!value) {
        callback()
      }
      if (!/^\d+$/.test(value)) {
        callback(new Error("请输入正整数"))
      }
      if (value < 1 || value > 2100000000) {
        return callback(new Error("1-2100000000"))
      }
      callback()
    },
    // 验证网关地址
    validateOverViolationCountTimes(rule, value, callback) {
      if (!value) {
        callback()
      }
      if (!/^\d+$/.test(value)) {
        callback(new Error("请输入正整数"))
      }
      if (Number(value) >= Number(this.extendForm.illegalPowerSafetyMgmtTimes)) {
        callback(new Error("需小于默认允许违规用电次数"))
      } else {
        callback()
      }
    },
    handleIllegalPowerSafetyMgmtTimes(val) {
      if (this.extendForm.overViolationCountTimes && Number(val) <= Number(this.extendForm.overViolationCountTimes)) {
        this.extendForm.overViolationCountTimes = ""
        this.$refs.extendFormRef.validateField("overViolationCountTimes")
      }
    },
    saveExtend(){
      // 创建临时提交对象（深拷贝原始表单）
      const submitData = {...this.extendForm}
      // 处理多选字段：数组转字符串（不修改原始 form）
      const multiFields = [
        "alarmOccurNotice",
        "loadIdentificationNotice",
        "breachElectricNotice",
        "regionNotice",
        "notExceedIllegalCountNotice",
        "overViolationCountNotice"
      ]
      multiFields.forEach(field => {
        submitData[field] = Array.isArray(submitData[field]) && submitData[field].length > 0 
          ? submitData[field].join(",") : ""
      })
      this.$refs.extendFormRef.validate((valid) => {
        if (valid) {
          http(api.updateExtensionInformation, submitData).then(() => {
            this.$message.success("保存成功")
            this.getExtendInfo()
          })
        } else {
          return false
        }
      })
    },
    getExtendInfo() {
      http(api.extensionInformation, {projectId: this.getStationCode}).then(res => {
        this.extendForm = {
          ...res,
          alarmOccurNotice: res.alarmOccurNotice ? res.alarmOccurNotice.split(",") : [],
          loadIdentificationNotice: res.loadIdentificationNotice ? res.loadIdentificationNotice.split(",") : [],
          breachElectricNotice: res.breachElectricNotice ? res.breachElectricNotice.split(",") : [],  
          regionNotice: res.regionNotice ? res.regionNotice.split(",") : [],
          notExceedIllegalCountNotice: res.notExceedIllegalCountNotice 
            ? res.notExceedIllegalCountNotice.split(",") : [],
          overViolationCountNotice: res.overViolationCountNotice ? res.overViolationCountNotice.split(",") : []
        }
      })
    },
    // 滚动到指定区域
    scrollTo(sectionId) {
      this.activeSection = sectionId
      const element = document.getElementById(sectionId)
      element.scrollIntoView({behavior: "smooth"})
    },
    // 责任人级别
    getPerson() {
      http(api.morePersonList, {projectId: this.getStationCode}).then((res) => this.personList = res)
    },
    workEnableChange(val){
      if (val == "0") {
        this.extendForm.workElectricalFaultAuto = "0"
      }
    }
  }
}
</script>
<style lang="less" scoped>
.extendContainer {
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  font-size: 16px;
  color: var(--fontColorTitle);
  height: 100%;
  .content{
    display: flex;
    height: 100%;
    .navMenu {
      width: 300px;
      background: var(--background1stLvContainer);
      border-radius: 16px;
      margin-right: 16px;
      padding: 24px;
      .navLi{
        padding: 10px 15px;
        margin: 5px 0;
        cursor: pointer;
        border-left: 3px solid transparent;
        transition: all 0.3s;
        font-size: 16px;
        color: var(--fontColorTitle);
        &.active{
          background: var(--topologyBorder);
          color: var(--themeColor);
          border-radius: 8px;
        }
      }
    }
    .contentArea {
      width: calc(100% - 330px);
      padding: 24px;
      overflow: auto;
      background: var(--background1stLvContainer);
      border-radius: 16px;
      .contentSection {
        .title{
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 20px;
          color: var(--fontColorTitle);
          display: flex;
          align-items: center;
          margin: 0 0 24px 0;
          .line{
            width: 4px;
            height: 20px;
            background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
            border-radius: 2px;
            margin-right: 8px;
          }
        }
        .firstTitle{
          margin-top: 0;
        }
        .contentEdit{
          font-size: 16px;
          margin-top: 16px;
        }
        .warnNav{
          margin-top: 16px;
          gap: 10px;
          display: flex;
          align-items: center;
          width: 100%;
          .shortInp{
            width: 88px;
            // margin: 0 10px
          }
          .inps{
            width: 300px;
          }
        }
        .rightPerson{
          width: 80%;
        }
        .warnNavBorder{
          width: 100%;
          min-height: 77px;
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px 16px 24px 16px;
          margin: 16px 0;
          .shortInp{
            width: 88px;
            // margin: 0 10px
          }
          .inps{
            width: 300px;
          }
          .title{
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            font-size: 18px;
            color: var(--fontColorTitle);
            span{
              font-family: PingFangSC, PingFang SC;
              font-weight: 400;
              font-size: 14px;
              color: var(--fontColorRegular);
              margin-left: 12px;
            }
          }
          .warnNavBorder_item{
            margin-left: 32px;
            font-size: 16px;
            .label_txt{
              font-family: PingFangSC, PingFang SC;
              font-weight: 400;
              font-size: 14px;
              color: var(--fontColorRegular);
              margin-left: 10px;
            }
          }
          .noMargin{
            margin-left: 0;
          }
        }
       
      }
    }
  }
}
.el-button{
  margin: 24px 0;
  border-radius: 8px;
}
.el-form-item {
  display: inline-block;
  margin: 0 10px;
  margin-bottom: 0;
}
.leftItem{
  margin-left: 0;
}
::v-deep .el-radio__label {
  font-size: 16px;
  color: var(--fontColorTitle);
}
</style>
