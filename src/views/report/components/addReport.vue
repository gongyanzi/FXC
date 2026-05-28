<template>
  <div class="addContainer ">
    <div class="addReportTitle">
      <svg-icon icon-class="addFile" class-name="addFile"></svg-icon>
      <span class="addReport">{{isUpdate? '编辑报表':'新建报表'}}</span>
    </div>
    <div class="addReportForm scrollWarrp">
      <el-form :model="addForm" ref="addForm" :rules="rules">
        <el-form-item label="报表名称" prop="name" class="name">
          <el-input v-model="addForm.name" maxlength="30" placeholder="请输入报表名称"></el-input>
        </el-form-item>
        <el-form-item label="选择分组" prop="groupId" class="name">
          <el-select v-model="addForm.groupId" placeholder="请选择分组" clearable>
              <el-option :label="item.name" :value="item.id" 
              v-for="(item,index) in groupList" :key="index"></el-option>
            </el-select>
        </el-form-item>
        <el-form-item label="报表结构及数据" prop="tableBreakers" class="name">
          <div class="form_content">
            <div class="second_form_label">数据点</div>
            <div class="second_form_content">
              <div class="content_item">
                <span>已选择<span class="num">{{ this.defaultDomainCodeList.length+ '台' }}</span>设备</span>
                <el-button type="primary" class="selectDevice"  @click="handleDeviceChange"> 选择设备</el-button>
              </div>
              <div class="content_item">
                <span>已选择<span class="num">{{ pointNum+ '个' }}</span>测点</span>
                <el-button type="primary" class="selectDevice" @click="handlePointChange"> 选择测点</el-button>
              </div>
            </div>
          </div>
          <div class="el-form-item__error" v-show="showPointError">
            {{showPointError == 1?'请至少选择一个测点' : '每种设备至少选择一个测点'}}
          </div>
        </el-form-item>
        <el-form-item label="集合点" prop="maxMinValues" class="name">
          <div class="form_content">
            <!-- <div class="second_form_label">集合点</div> -->
            <div class="second_form_content">
              <el-checkbox-group v-model="addForm.maxMinValues" >
                <el-checkbox :label="item.label" v-for="(item,index) in maxMinValuesList"
                 :key="index">{{ item.label }}</el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="采集周期" prop="durtion" >
          <el-select v-model="addForm.durtion" placeholder="请选择采集周期" @change="changeDurtion" clearable>
            <el-option
              v-for="item in durtionList"
              :key="item.key"
              :label="item.value"
              :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围" prop="dateRange" >
            <el-date-picker type="datetimerange" v-model="addForm.dateRange" range-separator="至"
             v-if="addForm.durtion!='1天'" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss"
              :clearable="false" :picker-options="pickerOptions" start-placeholder="开始日期" 
              end-placeholder="结束日期" @blur="setpickerMinDate" />
           <el-date-picker type="daterange" v-model="addForm.dateRange" range-separator="至" 
           v-if="addForm.durtion=='1天'" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :clearable="false" 
       :picker-options="pickerOptions" start-placeholder="开始日期" end-placeholder="结束日期" @blur="setpickerMinDate" />
          </el-form-item>
        <el-form-item label="时间轴" prop="domain" >
          <el-radio-group v-model="addForm.domain">
            <el-radio label="X轴">X轴</el-radio>
            <el-radio label="Y轴">Y轴</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>
    <div class="form_footer">
      <div>
        <el-button type="primary" class="search" @click="preview">查询数据</el-button>
      </div>
      <div class="level2">
        <el-button type="info" class="save" @click="addReport">保存设置</el-button>
        <el-button type="info"  class="save" @click="handleCancel">取消</el-button>
      </div>
    </div>
    <iw-Modal
        append-to-body
        title="选择测点"
        class="dialogClass"
        :visible.sync="dialogPointVisible"
        :close-on-click-modal="false"
        @close="closeDialog"
        width="1080px"
    >
      <choose-point @closePointDialog="handlePointDialog" :deviceGroup="deviceGroup" 
      :defaultPointList="defaultPointList" 
      @handlePointList="getPointList" v-if="dialogPointVisible"></choose-point>
    </iw-Modal>
    <iw-Modal
        append-to-body
        title="选择设备"
        class="dialogClass"
        :visible.sync="dialogDeviceVisible"
        :close-on-click-modal="false"
        @close="closeDialog"
        width="1080px"
    >
      <choose-device @closeDeviceDialog="handleDeviceDialog" :defaultDomainCodeList="defaultDomainCodeList"
      @handleDeviceList="getDeviceList" v-if="dialogDeviceVisible"></choose-device>
    </iw-Modal>
  </div>
</template>
<script>
import iwModal from "components/iw/iwModal.vue"
import choosePoint from "./choosePoint.vue"
import chooseDevice from "./chooseDevice.vue"
import {DatePicker} from "element-ui"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
export default{
  components: {
    iwModal,
    elDatePicker: DatePicker,
    choosePoint,
    chooseDevice
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  props: {
    defaultReportData: {}
  },

  data(){
    return {
      dialogPointVisible: false,
      dialogDeviceVisible: false,
      showPointError: false,
      deviceNum: 0,
      pointNum: 0,
      addForm: {
        name: "",
        durtion: "",
        maxMinValues: [],
        tableBreakers: [],
        domain: "Y轴",
        dateRange: []
      },
      deviceGroup: [],
      pickerMinDate: null,
      pickerOptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today =  new Date()
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime()// 直接return需要禁止的选择的日期
        }
      },
      currentId: "",
      groupList: [],
      maxMinValuesList: [{
        label: "最大值",
        value: 0
      }, {
        label: "最小值",
        value: 1
      }, {
        label: "平均值",
        value: 2
      }],
      durtionList: [],
      defaultDomainCodeList: [],
      defaultPointList: [],
      currenttypeArr: [],
      isUpdate: false,
      rules: {
        name: [{required: true, trigger: "blur", message: "请输入报表名称"}],
        dateRange: [{required: true, trigger: "change", message: "请选择日期范围"}],
        durtion: [{required: true, trigger: "change", message: "请选择采集周期"}],
        domain: [{required: true, trigger: "change", message: "请选择坐标轴"}]
        // maxMinValues: [{required: true, trigger: "change", message: "请选择集合点"}]
      }
    }
  },
  mounted(){
    this.getGroupList()
    this.timeSpans()
    if( !isEmpty(this.defaultReportData) ){
      this.initData()
      this.isUpdate = true
    }
  },
  methods: {
    changeDurtion(){
      if(this.addForm.dateRange[0]?.length == 10){
        this.addForm.dateRange[0] = this.addForm.dateRange[0] + " 00:00:00"
        this.addForm.dateRange[1] = this.addForm.dateRange[1] + " 00:00:00"
      }
    },
    setpickerMinDate() {
      this.pickerMinDate = null
    },
    initData(){
      http(api.reportLoad, {id: this.defaultReportData.id}).then( res => {
        this.addForm = {...JSON.parse(JSON.stringify(res)), ...{dateRange: []}}
        this.addForm.dateRange = []
        this.addForm.dateRange.push(res.start)
        this.addForm.dateRange.push(res.end)
        this.defaultDomainCodeList = res.tableBreakers.map( item => {
          return item.domainCode
        } )
        this.deviceGroup = this.handlerDatas(res.tableBreakers)
        this.currenttypeArr = this.deviceGroup.map( item => {
          return item.breakerLargeType
        } )
        this.defaultPointList = JSON.parse(JSON.stringify(res.tableBreakers))
        let pointList = []
        res.tableBreakers.map( item => {
          item.groupCodesArray.map( t => {
            pointList.push(t)
          } )
        } )
        this.pointNum = 0
        let lengthArr = this.deviceGroup.map( item => {
          return item.children[0].groupCodesArray.length
        } )
        if(lengthArr.length > 0){
          let count = lengthArr.reduce((prev, curr)=>prev + curr)
          this.pointNum = count
        }
      } )
    },
    //将设备大类相同的数据合并
    handlerDatas(data){
      const sameObj = {}
      data.forEach((item) => {
        const {breakerLargeType} = item //解构赋值
        if (!sameObj[breakerLargeType]) {
          sameObj[breakerLargeType] = {
            breakerLargeType,
            children: []
          }
        } 
        sameObj[breakerLargeType].children.push(item)
      })
      let deviceList = []
      for( let item in sameObj ){
        deviceList.push(sameObj[item])
      }
      return deviceList
    },
    // 获取采集周期
    timeSpans(){
      http(api.timeSpan).then(res=>{
        this.durtionList = res
      })
    },
    //选择分组
    getGroupList(){
      http(api.personalTableGroupList, {projectId: this.getStationCode}).then(res => {
        this.groupList = res.slice(0, this.groupList.length - 1)
      })
    },
    handleDeviceChange(){
      this.dialogDeviceVisible = true
    },
    handlePointChange(){
      if( !this.defaultDomainCodeList.length){
        this.$message({
          type: "error",
          message: "请先选择设备！"})
      }else{
        this.dialogPointVisible = true
      }
    },
    closeDialog(){
      this.dialogVisible = false
    },
    handlePointDialog(){
      this.dialogPointVisible = false
    },
    handleDeviceDialog(){
      this.dialogDeviceVisible = false
    },
    handleCancel(){
      this.$emit("checkTool", {activeTool: 1})
    },
    //查询数据
    preview(){
      this.getTotalTableBreakers()
      this.$refs.addForm.validate((valid) => {
        if (valid && !this.showPointError && this.addForm.tableBreakers.length) {
          this.addForm.start = this.addForm?.dateRange[0]
          this.addForm.end = this.addForm?.dateRange[1]
          this.addForm.projectId = this.getStationCode
          this.$emit("handleReport", this.addForm)
        }
      })
    },
    //选择设备后回传数据
    getDeviceList({val, deviceNum, domainCodeList}){
      this.deviceGroup = val
      this.deviceNum = deviceNum
      this.dialogDeviceVisible = false
      this.defaultDomainCodeList = JSON.parse(JSON.stringify(domainCodeList))
      let breakerCodeArr = []
      let typeArr = this.deviceGroup.map( item => {
        item.children.map( breaker => {
          breakerCodeArr.push(breaker.breakerLargeType)
        } )
        return item.breakerLargeType
      } )
      let defaultPointList =  this.defaultPointList.filter( item => {
        return breakerCodeArr.includes(item.breakerLargeType)
      } )
      this.defaultPointList = JSON.parse(JSON.stringify( defaultPointList ))
      this.pointNum = this.defaultPointList.length
      let finalNumArr = this.handlerDatas(this.defaultPointList)
      let lengthArr = finalNumArr.map( item => {
        return item.children[0].groupCodesArray.length
      } )
      if( lengthArr.length ){
        let count = lengthArr.reduce((prev, curr)=>prev + curr)
        this.pointNum = count
      }
      
      if( this.defaultPointList.length !== 0 ){
        if( typeArr.length > this.currenttypeArr.length ){
          this.showPointError = 2
        }else if( typeArr.length === this.currenttypeArr.length){
          if(!typeArr.every((ele) => this.currenttypeArr.includes(ele))){
            this.showPointError = 2
          }
        }
      }
      this.currenttypeArr = JSON.parse(JSON.stringify(typeArr)) 
    },
    //选择测点后回传数据
    getPointList({defaultPointList, finalCheckedArr}){
      this.defaultPointList = JSON.parse(JSON.stringify(defaultPointList))
      this.dialogPointVisible = false
      this.defaultCheckedArr = JSON.parse(JSON.stringify(finalCheckedArr))
      this.pointNum = finalCheckedArr.length
      this.showPointError = false
      this.getTotalTableBreakers()
    },
    //测点选择后，整合接口发送数据
    getTotalTableBreakers(){
      let totalPointList = []
      this.deviceGroup.map( item => {
        this.defaultPointList.map( t => {
          let breakerCodeList =  item.children.map(code => {
            return code.breakerLargeType
          })
          if( breakerCodeList.includes(t.breakerLargeType) ){
            item.groupCodesArray = t.groupCodesArray
          }
        } )
        item.children.map( t => {
          if( item.groupCodesArray && item.groupCodesArray.length > 0 ){
            totalPointList.push({
              breakerCode: t.breakerCode,
              groupCodesArray: item.groupCodesArray
            })
          }
        } )
      } )
      this.addForm.tableBreakers = totalPointList.flat()
      if( this.showPointError !== 2 ){
        if( this.addForm.tableBreakers.length ){
          this.showPointError = false
        }else{
          this.showPointError = 1
        }
      }
    },
    addReport(){
      this.getTotalTableBreakers()
      this.$refs.addForm.validate((valid) => {
        
        if (valid && !this.showPointError && this.addForm.tableBreakers.length) {
          this.submit()
        }
      })
    },
    submit(){
      let url = ""
      let str = ""
      if( this.isUpdate ){
        url = api.updateReport
        str = "编辑"
      }else{
        url = api.insertReport
        str = "新增"
      }
      if(this.addForm.durtion === "1天"){
        this.addForm.start = this.addForm.dateRange[0] + " 00:00:00"
        this.addForm.end = this.addForm.dateRange[1] + " 00:00:00"
      }else{
        this.addForm.start = this.addForm?.dateRange[0]
        this.addForm.end = this.addForm?.dateRange[1]
      }
      this.addForm.projectId = this.getStationCode
      http(url, this.addForm).then(() => {
        this.$emit("checkTool", {activeTool: 1})
        this.$message({
          type: "success",
          message: str +  "报表成功"})
      })
    }
  },
  watch: {
  }
}
</script>
<style lang="less" scoped>
.addContainer{
  height: 100%;
  position: relative;

  .addReportTitle{
    display: flex;
    align-items: center;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border);
    color: var(--fontColorTitle);
    .addFile{
      width: 18px;
      height: 18px;
      margin-right: 8px;
    }
    .addReport{
      font-size: 18px;
      font-weight: 500;
    }
  }
  .addReportForm{
    padding-top: 16px;
    overflow: auto;
    height: 80%;
    /deep/.el-range-editor.el-input__inner{
      width: 100%;
    }
    /deep/.el-select{
      width: 100%;
    }
    .name{
      margin-bottom: 8px!important;
      /deep/.el-form-item__label{
        font-size: 18px;
        font-weight: 500;
        color:var(--fontColorTitle)!important;
        position: relative;
      }
      /deep/.el-form-item__label::before{
        position: absolute;
        right: 0;
        top: 2px;
        margin: 0;
        
      }
      .form_content{
        margin-top: 30px;
        width: 100%;
        display: flex;
        flex-direction: column;
      }
      .form_content:last-child{
        margin-top: 8px;
      }
    }
    .second_form_label{
      font-size: 14px;
      color: var(--fontColorRegular);
      text-align: left;
    }
    .second_form_content{
      .content_item{
        border: 1px dashed var(--border);
        border-radius: 8px;
        display: flex;
        align-items: center;
        height: 48px;
        padding-left:16px;
        padding-right:4px;
        justify-content: space-between;
        .num{
          color:var(--themeColor)
        }
        .selectDevice{
          width: 80px;
          height: 40px;
          border-radius: 4px;
        }
      }
      .content_item:last-child{
        margin-top: 16px;
      }
    }

  }
  .form_footer{
    position: absolute;
    bottom: 16px;
    left: 0;
    width: 324px;
    .search{
      width: 100%;
    }
    .level2{
      margin-top: 16px;
      .save{
        width: calc(50% - 8px);
      }
    }
  }
}
  
 
</style>
