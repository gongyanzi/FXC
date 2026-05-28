<template>
  <div class="stepsBox">
    <div class="title">
      <svg-icon icon-class="setThreshold" class-name="title-icon"></svg-icon>设置报警阈值
    </div>
    <div class="bot-chart scrollWarrp" v-if="!isBYQ">
      <div class="thead">
        <div class="thrMiddle" >参数名称</div>
        <div class="thrMiddle">报警类别</div>
        <div class="thrMiddle">报警类型</div>
        <div class="thrLong">
          <div class="thrSmall2">报警阈值</div>
          <div class="thrSmall2"></div>
          <div class="thrSmall2"></div>
        </div>
        <div class="thrMiddle">报警状态</div>
        <div class="thrSmall">操作</div>
      </div>
      <el-form inline size="thrSmall" :model="listForm" ref="ruleForm" class="demo-ruleForm ">
        <div class="form-item" v-for="(item, index) in listForm.list" :key="index">
          <!-- 参数名称 -->
        <el-form-item class="thrMiddle" :prop="'list.' + index + '.paramCode'" :rules="rules.paramCode" required>
            <el-select v-model="item.paramCode" placeholder="选择参数名称" multiple
            @change="(val) => handleParamsChange(val,item)" clearable filterable>
              <el-option v-for="list in paramCodeList" :value="list.groupCode" 
              :label="list.groupName" :key="list.groupCode">
              </el-option>
            </el-select>
          </el-form-item>
           <!-- 报警类别 -->
           <el-form-item class="thrMiddle" :prop="'list.' + index + '.eventType'" :rules="rules.eventType"  required>
            <el-select v-model="item.eventType" placeholder="选择报警类别" clearable 
             @change="(val) => {return handleEventTypeChange(val,item,1)}">
              <el-option v-for="list in eventTypeList" :value="list.value" :label="list.label" :key="list.value">
              </el-option>
            </el-select>
          </el-form-item>
        <!-- 报警类型 -->
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.alarmType'" :rules="rules.alarmType" required>
            <el-select v-model="item.alarmType" placeholder="选择报警类型" clearable filterable>
              <el-option v-for="(list,index) in item.alarmTypeList" :value="list.eventId" 
              :label="list.eventName" :key="index">
            </el-option>
          </el-select>
          </el-form-item>
         
          <!-- 报警阈值 -->
          <div class="thrLong">
            <el-form-item class="thrSmall2" :prop="'list.' + index + '.threshold'" :rules="rules.threshold" required>
            <el-select v-model="item.threshold" placeholder="选择报警阈值" clearable 
             @change="(val) => handleThresholdChange(val,item)" >
              <el-option v-for="list in FWCLList" :value="list.dictKey" :label="list.dictValue" :key="list.dictKey">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="thrSmall2" :prop="'list.' + index + '.down'" 
           :rules="rules.down" v-if="!(item?.threshold?.length>0 && item.threshold != '1')">
              <iw-input-with-unit v-model="item.down" placeholder="请输入下限" 
              @change="(val) => {return handleDownChangeDown(val,index)}"
              type="number"  />
          </el-form-item>
         
          <div class="range" v-show="!(item?.threshold?.length>0 && item.threshold != '1')">-</div>
          <el-form-item class="thrSmall2" :prop="'list.' + index + '.up'" :rules="rules.up" required>
            <iw-input-with-unit v-model="item.up" placeholder="请输入上限" type="number" 
            @change="(val) => {return handleDownChangeUp(val,index)}" 
            />
          </el-form-item>
            <div class="el-form-item__error thrErrorMessage" v-show="item.validateNum">阈值下限不能大于等于阈值上限</div>
          </div>
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.switchStatus'" required>
            <el-switch
                v-model="item.switchStatus"
                active-text="启用"
                inactive-text="禁用"
            />
          </el-form-item>
          <el-form-item class="thrSmall">
            <el-button type="text" size="thrSmall"  circle @click="add(item, index)">
              <svg-icon icon-class="thresholdAdd" class-name="edit-icon"></svg-icon>
            </el-button>
            <el-button v-if="listForm.list.length != 1" type="text" size="thrSmall" 
              @click="del(item, index)">
              <svg-icon icon-class="thresholdDel" class-name="edit-icon"></svg-icon>
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div class="bot-chart scrollWarrp" v-else>
      <div class="thead">
        <div class="thrMiddle">报警类别</div>
        <div class="thrMiddle">报警类型</div>
        <div class="thrMiddle">报警等级</div>
        <div class="thrLong">
          <div class="thrSmall2">报警阈值</div>
          <div class="thrSmall2"></div>
          <div class="thrSmall2"></div>
        </div>
        <div class="thrMiddle">颜色</div>
        <div class="thrMiddle">报警状态</div>
        <div class="thrSmall">操作</div>
      </div>
      <el-form inline size="thrSmall" :model="listForm" ref="ruleForm" class="demo-ruleForm ">
        <div class="form-item" v-for="(item, index) in listForm.list" :key="index">
           <!-- 报警类别 -->
           <el-form-item class="thrMiddle" :prop="'list.' + index + '.eventType'" >
            <el-select v-model="item.eventType" placeholder="选择报警类别" clearable disabled
             @change="(val) => {return handleEventTypeChange(val,item,2)}">
              <el-option v-for="list in eventTypeList" :value="list.value" :label="list.label" :key="list.value">
              </el-option>
            </el-select>
          </el-form-item>
        <!-- 报警类型 -->
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.alarmType'" :rules="rules.alarmType" required>
            <el-select v-model="item.alarmType" placeholder="选择报警类型" v-if="breakers.breakerLargeGroup === 'BYQ' "
            clearable @change="(val) => {handleAlarmType(val,item)}">
              <el-option v-for="(list,index) in alarmTypeListBYQ" :value="list.eventId" 
              :label="list.eventName" :key="index"></el-option>
            </el-select>
            <el-select v-model="item.alarmType" placeholder="选择报警类型" v-else
            clearable @change="(val) => {handleAlarmType(val,item)}">
              <el-option v-for="(list,index) in alarmTypeList" :value="list.eventId" 
              :label="list.eventName" :key="index"></el-option>
            </el-select>
            <div class="el-form-item__error thrErrorMessage" v-show="item.alarmTypeFlag">报警类型不能重复</div>
          </el-form-item>
         
          <!-- 报警等级 -->
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.level'" :rules="rules.level"  required>
            <el-select v-model="item.level" placeholder="选择报警等级" clearable >
              <el-option v-for="list in levelList" :value="list.dictKey" :label="list.dictValue" :key="list.dictKey">
              </el-option>
            </el-select>
          </el-form-item>
          <!-- 报警阈值 -->
          <div class="thrLong">
            <el-form-item class="thrSmall2" :prop="'list.' + index + '.threshold'" :rules="rules.threshold" required>
              <el-select v-model="item.threshold" placeholder="选择报警阈值" 
              @change="(val) => handleThresholdChange(val,item)" disabled clearable>
                <el-option v-for="list in FWCLList" :value="list.dictKey" :label="list.dictValue" :key="list.dictKey">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item class="thrMiddle"   > 
            </el-form-item>
          <el-form-item class="thrSmall2" :prop="'list.' + index + '.down'" :rules="rules.down"  required>
              <iw-input-with-unit v-model="item.down" placeholder="请输入下限" 
                @change="(val) => {return handleDownChangeDown(val,index)}" unit="%"
                />
          </el-form-item>
            <div class="range" >-</div>
            <el-form-item class="thrSmall2" :prop="'list.' + index + '.up'" :rules="rules.up" required>
              <iw-input-with-unit v-model="item.up" placeholder="请输入上限" 
              @change="(val) => {return handleDownChangeUp(val,index)}" unit="%"
              />
            </el-form-item>
            <div class="el-form-item__error thrErrorMessage" >
              {{ item.intervalFlag && item.validateNum ? '阈值下限不能大于等于阈值上限并且阈值范围不允许重复':
              (item.intervalFlag  ?'阈值范围不允许重复' : item.validateNum ?'阈值下限不能大于等于阈值上限':'' ) }}
              </div>

          </div>
          <!-- 颜色 -->
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.color'" :rules="rules.color" required>
            <div class="colorSelect">
              <el-select v-model="item.color"  placeholder="" clearable>
                <el-option v-for="(list,index) in colorList" :value="list.dictKey" 
                :label="list.remark" :key="index">
                <div class="selectContent">
                  <div class="selectItemColor" :style="{background:list.dictValue}"></div>
                  <span>{{list.remark}}</span>
                </div>
                </el-option>
              </el-select>
              <div class="colorBlock" :style="{background:formatColor(item.color)}">
              </div>
            </div>
            
          </el-form-item>
          <!-- 状态 -->
          <el-form-item class="thrMiddle" :prop="'list.' + index + '.switchStatus'" required>
            <el-switch
                v-model="item.switchStatus"
                active-text="启用"
                inactive-text="禁用"
            />
          </el-form-item>
          <el-form-item class="thrSmall">
            <el-button type="text" size="thrSmall"  circle @click="add(item, index)" v-if="listForm.list.length <2">
              <svg-icon icon-class="thresholdAdd" class-name="edit-icon" ></svg-icon>
            </el-button>
            <el-button v-if="listForm.list.length != 1" type="text" size="thrSmall" 
              @click="del(item, index)">
              <svg-icon icon-class="thresholdDel" class-name="edit-icon"></svg-icon>
            </el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import IwInputWithUnit from "components/iw/iwInputWithUnit"

export default {
  name: "threshold",
  components: {
    IwInputWithUnit
  },
  data() {
   
    return {
      listForm: {
        list: [{
          alarmType: "",
          threshold: "",
          up: "",
          down: "",
          paramCode: [],
          color: "",
          level: "",
          eventType: "",
          switchStatus: true,
          alarmTypeList: []
        }]
      },
      colorList: [],
      rules: {
        paramCode: [
          {required: true, message: "请选择参数名称", trigger: "change"} 
        ],
        alarmType: [
          {required: true, message: "请选择报警类型", trigger: ["change", "blur"]} 
        ],
        eventType: [
          {required: true, message: "请选择报警类别", trigger: "change"} 
        ],
        threshold: [
          {required: true, message: "请选择报警阈值", trigger: "change"} 
        ],
        alarmFlag: [
          {required: true, message: "请选择报警状态", trigger: ["change", "blur"]} 
        ],
        level: [
          {required: true, message: "请选择报警等级", trigger: "change"} 
        ],
        color: [
          {required: true, message: "请选择颜色", trigger: "change"} 
        ],
        up: [{
          validator: this.validatprice   
        }],
        down: [{
          validator: this.validatprice2 
        }]
        
      },
      levelList: [],
      keyNameList: [],
      FWCLList: [],
      alarmList: [],
      alarmTypeListBYQ: [{
        eventId: "1765973245542289408",
        eventName: "负载偏高"
      }, {
        eventId: "1765973388115070976",
        eventName: "负载偏低"
      }],
      alarmTypeList: [],
      paramCodeList: [],
      BYQBreakerLargeType: [],
      isBYQ: false,
      warnAlarmTypeList: [],
      faultAlarmTypeList: [],
      eventTypeList: [{
        label: "故障",
        value: "01"
      }, {
        label: "告警",
        value: "02"
      }]
    }
  },
  mounted() {
    if(this.breakers.breakerLargeGroup){
      //按大类判断变压器
      this.isBYQ = this.breakers.breakerLargeGroup === "BYQ" || this.breakers.monitorDimension === "4"
       || this.breakers.breakerLargeGroup == "PDG"
      if( this.isBYQ){
        this.getBYQSelectArr()
        this.setAlarmTypeList()
      }else{
        this.getEventInfo()
      }
      if(this.breakers.monitorDimension === "4" || this.breakers.breakerLargeGroup == "PDG"){
        this.getEventInfo(true)
      }
    }else{
      //按设备大类判断变压器
      this.getDeviceItem()
    }
    this.getSelectArr()
    
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  props: {
    listForms: {
      type: Object
    },
    breakers: {}
  },
  watch: {

  },
  methods: {
    setAlarmTypeList(){
      if(!isEmpty(this.listForms) && this.listForms.list.length > 0){
        this.listForm = JSON.parse(JSON.stringify(this.listForms))
        this.listForm.list.map( item => {
          if( this.isBYQ ){
            item.alarmTypeList = this.alarmTypeList
            item.eventType = "02"
            item.threshold = "1"
          }else{
            if( item.eventType === "01" ){
              item.alarmTypeList = this.faultAlarmTypeList
            }else if(item.eventType === "02"){
              item.alarmTypeList = this.warnAlarmTypeList
            }
          }
          if(typeof item.paramCode === "string"){
            item.paramCode = item.paramCode ? item.paramCode.split(",") : ""
          }
         
        } )
      }else{
        if( this.isBYQ ){
          this.listForm.list[0].eventType = "02"
          this.listForm.list[0].threshold = "1"
        }
      }
    },
    //获取设备总称
    getDeviceItem(){
      let params = {
        projectId: this.getStationCode,
        breakerLargeGroup: "BYQ,PDG" 
      }
      http(api.findBreakerLargeType, params).then(res => {
        res.forEach(item=>{
          if(item.breakerLargeType == this.breakers.breakerLargeType){
            this.isBYQ = item.breakerLargeGroup
          }
        })
        this.getBYQSelectArr()
        if(this.isBYQ == "BYQ"){
          this.getEventInfo()
          this.alarmTypeListBYQ = [{
            eventId: "1765973245542289408",
            eventName: "负载偏高"
          }, {
            eventId: "1765973388115070976",
            eventName: "负载偏低"
          }]
        }else if(this.isBYQ == "PDG"){
          this.getEventInfo(true)
        }else{
          this.getEventInfo()
        }
      })
      
    },
    async getEventInfo(val){
      let data = {
        projectId: this.getStationCode
      }
      if( this.breakers.monitorDimension === "1"){
        let breakerLargeType = ""
        if(typeof this.breakers.breakerLargeType === "string"){
          breakerLargeType = this.breakers.breakerLargeType
        }else{
          breakerLargeType = this.breakers.breakerLargeType.join(",")
        }
        data.breakerLargeType = breakerLargeType
      }else{
        data.breakerLargeType = this.breakers.breakerLargeType
      }
      let faultdata = ""
      let warndata = ""
      if(val){
        faultdata = {...data, ...{eventType: "01", nodeTypeFlag: true}}
        warndata = {...data, ...{eventType: "02", nodeTypeFlag: true}}
      }else{
        faultdata = {...data, ...{eventType: "01"}}
        warndata = {...data, ...{eventType: "02"}}
      }
      let faultRes = await http(api.findEventInfo, faultdata)
      this.faultAlarmTypeList = faultRes
      let warnRes = await http(api.findEventInfo, warndata)
      this.warnAlarmTypeList = warnRes
      this.alarmTypeList = warnRes
      this.setAlarmTypeList()
    },
    getSelectArr(){
      //报警等级
      http(api.subList, {dictCode: "criticality"}).then(res => {
        this.levelList = res.records
      })
      //报警阈值
      http(api.subList, {dictCode: "symbol"}).then(res => {
        this.FWCLList = res.records
      })
      //报警类型
      let data = {
        projectId: this.getStationCode
      }
      if( this.breakers.monitorDimension === "1"){
        let breakerLargeType = ""
        if(typeof this.breakers.breakerLargeType === "string"){
          breakerLargeType = this.breakers.breakerLargeType
        }else{
          breakerLargeType = this.breakers.breakerLargeType.join(",")
        }
        data.breakerLargeType = breakerLargeType
      }else{
        data.breakerCodes = this.breakers.breakerCode
      }
      if( !this.isBYQ ){
        //参数名称
        http(api.findBreakerParams, data).then(res => {
          this.paramCodeList = res
        })
      }
    },
    getBYQSelectArr(){
      //颜色
      http(api.subList, {dictCode: "colour"}).then(res => {
        this.colorList = res.records
      })
    },
    formatColor(val){
      let colorStr = ""
      this.colorList.map(item => {
        if( val ===  item.dictKey){
          colorStr = item.dictValue
        }
      })
      return colorStr
    },
    handleEventTypeChange(val, item, type){
      item.alarmType = ""
      if( val ){
        if( type == 1){
          if( val == "01" ){ //故障
            item.alarmTypeList = this.faultAlarmTypeList
          }else{
            item.alarmTypeList = this.warnAlarmTypeList
          }
        }else{
          
          item.alarmTypeList = this.alarmTypeList
        }
      }else{
        item.alarmTypeList = []
      }
    },
    handleAlarmType(val, item){
      //变压器
      let alarmTypeArr = this.listForm.list.map( item => {
        item.alarmTypeFlag = false
        if( item.alarmType ){
          return item.alarmType
        }
      } )
      let finalArr = Array.from(new Set(alarmTypeArr))
      if(alarmTypeArr.length === 2 && finalArr.length === 1){
        item.alarmTypeFlag = true
      }else{
        item.alarmTypeFlag = false
      }
    },
    handleParamsChange(val, item){
      let paramNameArr = []
      this.paramCodeList.map(t => {
        if(val.includes(t.groupCode)){
          paramNameArr.push(t.groupName)
        }
      })
      item.paramName = paramNameArr.join(",")
    },
    handleThresholdChange(val, item){
      if( val && val != 1 ){
        item.down = ""
        item.validateNum = false
      }
      if( val == "" ){
        item.validateNum = false
        item.up = ""
        item.down = ""
      }
    },
    validatprice(rule, value, callback){
      let reg = /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/
      if(value === "" ) {
        callback(new Error("请输入上限"))
      } else if(reg.test(value) ) {
        callback()
       
      } else if(value === 0 || value === "0" ){
        callback()
      }else {
        callback(new Error("请输入正确的上限"))
      }
    },
    validatprice2(rule, value, callback){
      let reg = /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/
      if(value === "" ) {
        callback(new Error("请输入下限"))
      } else if(reg.test(value) ) {
        callback()
      } else if(value === 0 || value === "0"){
        callback()
      }else {
        callback(new Error("请输入正确的下限"))

      }
    },
    handleDownChangeUp(val, index){
      this.listForm.list.map(item => {
        if(!this.listForm.list[index].validateNum){
          item.validateNum = false
        }
        if(!this.listForm.list[index].intervalFlag){
          item.intervalFlag = false
        }
      })
      this.listForm.list[index].intervalFlag = false
      this.listForm.list[index].validateNum = false
      if( this.listForm.list.length  === 2 && val ){
        let interval = this.getInterval(index)
        if(this.diagnosisCoincidence(interval, val, this.listForm.list[index].down)){
          this.listForm.list[index].intervalFlag = true
        }else{
          this.listForm.list[index].intervalFlag = false
        }
      }

      if( this.listForm.list[index].down && val ){
        if( Number(this.listForm.list[index].down) >= Number(val) 
  && this.diagnosisVaule(this.listForm.list[index].down) && this.diagnosisVaule(val) 
        ){
          this.listForm.list[index].validateNum = true
        }else{
          this.listForm.list[index].validateNum = false
        }
      }
    },
    handleDownChangeDown(val, index){
      this.listForm.list.map(item => {
        if(!this.listForm.list[index].validateNum){
          item.validateNum = false
        }
        if(!this.listForm.list[index].intervalFlag){
          item.intervalFlag = false
        }
      })
      this.listForm.list[index].intervalFlag = false
      this.listForm.list[index].validateNum = false
      if( this.listForm.list.length  === 2 && val ){
        let interval = this.getInterval(index)
        if(this.diagnosisCoincidence(interval, this.listForm.list[index].up, val)
        ){

          this.listForm.list[index].intervalFlag = true
        }else{
          this.listForm.list[index].intervalFlag = false
        }
      }
      if( this.listForm.list[index].up && val ){
        if( Number(this.listForm.list[index].up) <= Number(val)
  && this.diagnosisVaule(this.listForm.list[index].down) && this.diagnosisVaule(val) ){
          this.listForm.list[index].validateNum = true
        }else{
          this.listForm.list[index].validateNum = false
        }
      }

    },
    diagnosisVaule(value){
      let reg = /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/
      if( value ){
        if(reg.test(value) || value === "0" || (value === 0 && value != "-0")){
          return true
        }else{
          return false
        }
      }else if(value === 0){
        return true
      }else{
        return false
      }
    },
    getInterval(index){
      let interval = []
      this.listForm.list.map(item => {
        let up = item.up || item.up === 0 ? Number(item.up) : ""
        let down = item.down || item.down === 0 ? Number(item.down) : ""
        if(this.diagnosisVaule(item.up ) && this.diagnosisVaule(item.down)) {
          interval.push([down, up]) 
        }else{
          interval.push([""]) 
        }
      })
      interval.splice(index, 1)
      return interval
    },
    //判断区间是否重合
    diagnosisCoincidence(interval, up, down){
      let upNum = up || up === 0 ? Number(up) : ""
      let downNum = down ||  down === 0 ? Number(down) : ""
      let errorStatusArr = []
      if(this.diagnosisVaule(up) && this.diagnosisVaule(down)){
        interval.map(item => {
          if( item.length === 2){
            if( (upNum > item[0] && upNum <= item[1]) || (downNum >= item[0] && downNum < item[1]) 
      || ( downNum <= item[0] && upNum >= item[1]) ){
              errorStatusArr.push(1)
            }
          }else{
            return false
          }
   
        })
        return errorStatusArr.length > 0 ? true : false
      }else{
        return false
      }
      
    },
    setColor(color, index){
      this.$set(this.listForm.list[index], "colorType", color)
    },
    add(item, index) {
      let obj = {
        alarmType: "",
        threshold: "",
        up: "",
        down: "",
        paramCode: [],
        color: "",
        level: "",
        eventType: "",
        switchStatus: true,
        alarmTypeList: []
      }
      if( this.isBYQ ){
        obj.threshold = "1"
        obj.eventType = "02"
      }
      this.listForm.list.splice(index + 1, 0, obj)
    },
    del(item, index) {
      this.listForm.list.splice(index, 1)
    },
    getCurVal(val) {
      val.customFlag = 0
      this.alarmList.forEach(v => {
        if (val.alarmType == v.alarmType) {
          val.customFlag = 1
          return
        }
      })

    },
    nextGo(callback) {
      let errorList = this.listForm.list.filter(item => {
        return (item.validateNum || item.alarmTypeFlag || item.intervalFlag)
      })
      if( errorList.length === 0 && this.isBYQ || !this.isBYQ){
        this.$refs.ruleForm.validate((valid) => {
          if (valid) {
            if( callback ){
              this.$emit("getlistObj", this.listForm, false)
            }else{
              this.$emit("getlistObj", this.listForm, true)
            }
            callback ? callback(true) : ""
          } else {
            callback ? callback(false) : ""
          }
        })
      }else{
        callback ? callback(false) : ""
      }
    },
    getunit(val, e) {
      this.keyNameList.forEach(v => {
        if (v.refKey == e) {
          val.refUnit = v.refUnit
        }
      })
    }
  }

}
</script>
<style lang="less" scoped>
@import "../less/less";
.stepsBox{
  display: flex;
  flex-direction: column;
  /deep/.el-form-item__error{
    padding-top: 1px!important;
  }
}

.el-form {
  &-item{
    margin-bottom: 0;
  }
}
.el-form--inline .el-form-item {
    margin-right: 0px;
}

.short {
  width: 100px;
  margin-right: 16px!important;
}

.short2 {
  width: 50px;
  text-align: center;
  margin-right: 10px;
}

.form-item{
  padding: 8px 16px;
  border: 1px solid var(--border);
  border-top: none;
  display: flex;
}

.thrMiddle {
  flex: .15;
  display: flex;
  align-items: center;
}
.thrSmall2{
  width: 150px;
  margin-right: 8px!important;
}
.range{
  margin-right:8px;
}
.thrLong {
  display: inline-block;
  vertical-align: top;
  flex: .3;
  min-width: 550px;
  display: flex;
  align-items: center;
  position: relative;
  .thrErrorMessage{
    left: 158px;
    top: 47px;
  }
}

.thrSmall{
  flex:.1;
  display: flex;
  align-items: center;
}
/deep/.el-form-item__error{
    min-width: 100px!important;
  }
  .selectContent{
    display: flex;
    align-items: center;
    width: 50px
  }
  .selectItemColor{
    width: 14px;
    height: 14px;
    border-radius: 4px;
    margin-right: 8px;
  }
.colorSelect{
  position: relative;
  .colorBlock{
    width: 24px;
    height: 24px;
    border-radius: 4px;
    position: absolute;
    top: 6px;
    z-index: 100;
  }
  /deep/.el-select-dropdown__item{
    padding: 0 10px!important;
  }
  /deep/.el-input__inner{
    border: none!important;
    width: 1px;
    position: absolute;
    top: -20px;
    z-index: 201;
  }

  /deep/.el-input__suffix{
    right: -24px;
    margin-top: 12px;
    z-index: 300;
  }
  /deep/.el-input{
    width: 30px!important;
  }
}
.el-form--inline {
  .el-select {
    width: auto !important;
    max-width: 192.5px!important;
  }
}

.bot-chart{
  margin: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.thead {
  padding: 25px 21px;
  background: var(--background2ndLvContainer);
  border: 1px solid var(--border);
  font-weight: bold;
  display: flex;
  position: sticky;
  top: 0;
  z-index: 999;

  > div {
    display: inline-block;
  }
}


.demo-ruleForm {
  flex: 1;
}

.red-block{
  width: 24px;
  height: 24px;
  border-radius: 4px;
  background: var(--error);
  &.orange{
    background: var(--warn);
  }
}
.color-box{
  display: flex;
  align-items: center;
  .el-icon--right{
    margin-left: 30px;
  }
}
.edit-icon{
  width: 24px;
  height: 24px;
  color:var(--fontColorSecondary);
}
</style>
