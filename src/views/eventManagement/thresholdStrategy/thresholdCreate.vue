<template>
  <div class="thresholdCreate">
    <div class="stepContent">
      <div class="back" @click="clickBack">
        <svg-icon icon-class="back" class-name="backImg"></svg-icon>
        返回
      </div>
      <!-- <el-steps :space="380" :active="active" finish-status="success">
        <el-step title="填写基本信息"></el-step>
        <el-step title="选择监控对象"></el-step>
        <el-step title="设置报警逻辑"></el-step>
        <el-step title="配置完成"></el-step>
      </el-steps> -->
      <top-step :active="active" class="steps" @setActive="setActive"></top-step>
    </div>
    
    <div class="thresholdInfo">
      <thresholdInfo v-if="active == 1" ref="child1" @getValue="getValue" :dataForm ="oneData" 
        :strategyId="id"></thresholdInfo>
      <selectObj v-if="active == 2"  ref="child2"
        @getValueSelectObj="getValueSelectObj" :dataForm ='twoData'
       >
      </selectObj>
      <setThreshold v-if="active == 3 && oneData.strategyType == 0 " :listForms="threeData" 
      ref="child3" @getlistObj="getlistObj" :breakers="twoData" :oneData="oneData">
      </setThreshold>
      <setThreshold1 v-if="active == 3 && oneData.strategyType == 1 " :listForms="threeData" 
      ref="child3" @getlistObj="getlistObj" :breakers="twoData" :isEdit="isEdit" :alarmTriggerList="alarmTriggerList">
      </setThreshold1>
      <div v-if="active==4"  ref="child" class="thresholdSuccess">
        <div class="thresholdSuccessContent">
          <svg-icon icon-class="thresholdSuccess" class-name="thresholdSuccessIcon"></svg-icon>
          策略配置成功
        </div>
      </div>
    </div>
    <div class="thresholdBottom">
      <div class="thresholdBottomBtn">
        <el-button @click="cancel" v-if="active != 4">取消</el-button>
        <el-button type="primary" @click="goPrev" v-if="active !=1">
         上一步
        </el-button>
        <el-button type="primary" @click="goNext" v-if="active<4">
          下一步
        </el-button>
        <el-button type="primary" @click="submitData" v-else-if="active == 4">
          确定
        </el-button>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import selectObj from "./common/selectObj.vue"
import setThreshold from "./common/setThreshold.vue"
import setThreshold1 from "./common/setThreshold1.vue"
import thresholdInfo from "./common/thresholdInfo.vue"
import topStep from "./common/topStep.vue"

export default {
  name: "thresholdCreate",
  components: {
    topStep,
    thresholdInfo,
    selectObj,
    setThreshold,
    setThreshold1
  },
  data() {
    return {
      active: 1,
      isEdit: 0,
      id: "",
      oneData: {},
      twoData: {},
      threeData: {
        repeatAlarmSetting: 0,
        repeatAlarmTime: 3,
        autoWorkOrder: 0,
        autoWorkOrderTime: 0
      },
      station: "",
      strategyId: "",
      alarmTriggerList: []
    }
  },
  mounted() {
    this.getNum()
    this.station = this.getStationCode
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  
  methods: {
    clickBack(){
      this.$router.push({
        path: "/thresholdStrategy"
      })
    },
    getNum() {
      if (this.$route.query.id) {
        this.id = this.$route.query.id
        this.isEdit = 1
        this.initData()
      } else {
        this.isEdit = 0
        this.active = 1
        this.getAlarmTriggerList()
      }
    },
    initData(){
      http(api.strategyDetail, {strategyId: this.id}).then((res) =>{
        //   //步骤一
        this.$set(this.oneData, "strategyType", res.strategyType)
        this.$set(this.oneData, "strategyName", res.strategyName)
        this.$set(this.oneData, "strategyLevel", res.strategyLevel)
        this.$set(this.oneData, "status", res.status)
        this.$set(this.oneData, "description", res.description)
        //   //步骤二
        this.$set(this.twoData, "breakerLargeGroup", res.breakerLargeGroup)
        this.$set(this.twoData, "breakerLargeType", res.breakerLargeType)
        this.$set(this.twoData, "breakerVos", res.breakerVos)
        //   //步骤三
        this.$set(this.threeData, "triggerElectricalOverLimitSubVos", res.triggerElectricalOverLimitSubVos)
        this.$set(this.threeData, "restoreElectricalOverLimitSubVos", res.restoreElectricalOverLimitSubVos)
        this.$set(this.threeData, "condition", res.condition)
        this.$set(this.threeData, "loadStrategy", res.loadStrategy)
        this.$set(this.threeData, "autoWorkOrder", res.autoWorkOrder)
        this.$set(this.threeData, "autoWorkOrderTime", res.autoWorkOrderTime)
        this.$set(this.threeData, "repeatAlarmSetting", res.repeatAlarmSetting)
        this.$set(this.threeData, "repeatAlarmTime", res.repeatAlarmTime)
        this.$set(this.threeData, "paramList", res.paramList)
        this.strategyId = res.strategyId
        this.$set(this.threeData, "strategyId", res.strategyId)
      })
    },
    tabs(num) {
      if (num == 2) {
        if (this.twoData.breakerLargeType) {
          this.active = num
        }
      } else if (num == 3) {
        if (this.three.list) {
          this.active = num
        }
      } else if (num == 1) {
        this.active = num
      }
    },
    goPrev(){
      this.active = this.active - 1
    },
    goNext() {
      this.$refs["child" + this.active].nextGo()
    },
    // setActive(val){
    //   let validateForm = false
    //   function fun(value){
    //     validateForm = value
    //   }
    //   if( this.active < 4 ){
    //     this.$refs["child" + this.active].nextGo(fun)
    //   }
    //   this.$nextTick(() => {
    //     if( this.active > Number(val) + 1 ){
    //       this.active = Number(val) + 1
    //     }else{
    //       if(validateForm){
    //         this.active = Number(val) + 1
    //       }
    //     }
    //   })
    // },
    getValue(data) {
      this.oneData = JSON.parse(JSON.stringify(data))
      console.log(this.oneData, "this.oneData")
      this.active = this.active + 1
    },
    getValueSelectObj(data) {
      this.twoData = JSON.parse(JSON.stringify(data))
      this.active = this.active + 1
    },
    getlistObj(data) {
      this.threeData = JSON.parse(JSON.stringify(data))
      this.$set(this.threeData, "strategyId", this.strategyId)
      this.active = this.active + 1
    },
    getAlarmTriggerList(){
      http(api.queryDictList, {dictCode: "alarm_trigger_type"}).then(res => {
        this.alarmTriggerList = res.map(item => ({
          alarmTriggerId: item.dictKey,
          alarmTriggerName: item.dictValue,
          switchData: 1, // 默认启用
          radioData: 0,  // 默认全天
          timeDataStart: "",
          timeDataEnd: ""
        }))
      })
    },
    submitData(){
      let message = ""
      if (!this.isEdit) {
        message = "新增"
      } else {
        message = "编辑"
      }
      let submitData = {
        ...this.oneData,
        ...this.twoData,
        ...this.threeData,
        projectId: this.getStationCode
      }
      console.log(this.threeData, "this.threeData")
      let url = !this.isEdit ? api.saveStrategy : api.updateStrategy
      if(this.isEdit){
        submitData.strategyId = this.id
      }
      http(url, submitData).then(() => {
        this.$message({
          type: "success",
          message: message + "成功"
        })
        this.$router.push({
          path: "/thresholdStrategy"
        })
      })
    },
    cancel() {
      this.$confirm("确定退出此阈值策略？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$router.push({
            path: "/thresholdStrategy"
          })
        })
        .catch(() => {
        })

    }
  }

}
</script>
<style lang="less" scoped>
.thresholdCreate {
  background: var(--backgroundWhole);
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--background1stLvContainer);
  border-radius: 24px;
  padding-bottom: 24px;
  width: calc(100% - 16px);
  .stepContent{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    height: 80px;
    position: relative;
    .back{
      width: 80px;
      margin-left: 16px;
      display: flex;
      align-items: center;
      font-size: 18px;
      color: var(--fontColorTitle);
      cursor: pointer;
      .backImg{
        width: 24px;
        height: 24px;
      }
    }
    .steps{
      position: absolute;
      left: 90px;
      width: calc(100% - 120px);
    }
    /deep/.el-steps{
      margin: auto;
      width: calc(100% - 120px);
      .el-step{
        position: relative;
        margin-right: 16px !important;
        .el-step__line{
          left: 150px;
        }
        .el-step__main{
          position: absolute;
          top: -7px;
          left: 35px;
        }
      }
    }
  }
}

.thresholdInfo {
  height: calc(100vh - 310px);
  width: 100%;
  flex: 1;
}

.thresholdBottom {
  // height: 85px;
  width: 100%;
  // background: var(--background1stLvContainer);
}

.thresholdBottomBtn {
  text-align: center;
  padding: 16px 16px 0;

  .el-button {
    width: 200px
  }
}
.thresholdSuccess{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  &Icon{
    width: 120px;
    height: 120px;
    color: var(--themeColor);
    margin-bottom: 20px;
  }
  &Content{
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 20px;
    color: var(--fontColorTitle);
  }
}
</style>
