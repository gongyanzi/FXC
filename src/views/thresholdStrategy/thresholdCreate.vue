<template>
  <div class="thresholdCreate">
    <top-step :active="active" class="steps" @setActive="setActive"></top-step>
    <div class="thresholdInfo">
      <thresholdInfo v-if="active == 1 &&(!id ||(id&&!isEmptyData))" ref="child1" 
      @getValue="getValue" :dataForm ='oneData' >
      </thresholdInfo>
      <selectObj v-if="active == 2&&(!id ||(id&&!isEmptyData))" :isEdit="isEdit" ref="child2"
        @getValueSelectObj="getValueSelectObj" :defaultCheck="defaultCheck" :dataForm ='twoData'
       >
      </selectObj>
      <setThreshold v-if="active == 3&&(!id ||(id&&!isEmptyData))" :listForms="threeData" 
      ref="child3" @getlistObj="getlistObj" :breakers="twoData" >
      </setThreshold>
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
        <el-button type="primary" @click="goList" v-else-if="active == 4">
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
import thresholdInfo from "./common/thresholdInfo.vue"
import TopStep from "./common/topStep.vue"
import {isEmpty, difference} from "lodash"

export default {
  name: "thresholdCreate",
  components: {
    thresholdInfo,
    selectObj,
    setThreshold,
    TopStep
  },
  data() {
    return {
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      searchObj: {},
      active: 1,
      one: {},
      two: {
        monitorDimension: "1",
        large: "",
        breakerLargeType: ""
      },
      three: {},
      isEdit: 0,
      id: "",
      breakerLargeType: "",
      strategyObj: {},
      defaultCheck: [],
      oneData: {},
      twoData: {},
      threeData: {},
      detailData: {},
      isEmptyData: true,
      station: ""
    }
  },
  mounted() {
    this.getNum()
    this.station = this.getStationCode
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    twoData: {
      deep: true,
      handler(val, oldVal){
        if( val.breakerLargeType && typeof val.breakerLargeType !== "string" ){
          val.breakerLargeType = val.breakerLargeType.join(",")
        }
        if( oldVal.breakerLargeType && typeof oldVal.breakerLargeType !== "string" ){
          oldVal.breakerLargeType = oldVal.breakerLargeType.join(",")
        }
        if( oldVal.breakerLargeType !== val.breakerLargeType ){
          this.threeData = {
            list: []
          }
        }
      }
    }
  },
  methods: {
    getNum() {
      if (this.$route.query.id) {
        this.id = this.$route.query.id
        this.isEdit = 1
        this.initData()
      } else {
        this.isEdit = 0
        this.active = 1
      }
    },
    initData(){
      http(api.findStrategy, {strategyId: this.id}).then((res) =>{
        this.isEmptyData = isEmpty(res)
        this.detailData = res
        this.detailData.breakers = res.breakers ? res.breakers : []
        //步骤一
        this.oneData.strategyName = res.alarmStrategy.strategyName
        this.oneData.description = res.alarmStrategy.description
        this.oneData.status = res.alarmStrategy.status
        //步骤二
        this.twoData.breakerLargeGroup = res.alarmStrategy.breakerLargeGroup
        this.twoData.breakerLargeType = res.alarmStrategy.breakerLargeType
        this.twoData.monitorDimension = res.alarmStrategy.monitorDimension
        if( res.breakers ){
          this.twoData.breakerCode = res.breakers.map(item => {
            return item.breakerCode
          })
          this.defaultCheck = res.breakers
        }else{
          this.twoData.breakerCode = []
          this.defaultCheck = []
        }
        this.two = JSON.parse(JSON.stringify(this.twoData))
        //步骤三
        res.thresholds.map( item => {
          item.switchStatus = item.status == 1 ? false : true
        } )
        this.threeData = {
          list: res.thresholds
        }
        this.initThresholds = res.thresholds
      })
    },
    tabs(num) {
      if (num == 2) {
        if (this.two.breakerLargeType) {
          this.active = num
        }
      } else if (num == 3) {
        if (this.three.list && this.three.list.length > 0) {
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
    goList(){
      this.$router.push({
        path: "/thresholdStrategy"
      })
    },
    setActive(val){
      let validateForm = false
      function fun(value){
        validateForm = value
      }
      if( this.active < 4 ){
        this.$refs["child" + this.active].nextGo(fun)
      }
      this.$nextTick(() => {
        if( this.active > Number(val) + 1 ){
          this.active = Number(val) + 1
        }else{
          if(validateForm){
            this.active = Number(val) + 1
          }
        }
      })
    },
    getValue(data) {
      this.one = JSON.parse(JSON.stringify(data))
      this.oneData = JSON.parse(JSON.stringify(data))
      this.active = this.active + 1
    },
    getValueSelectObj(data, finalCheckedArr) {
      this.two = data
      this.defaultCheck = finalCheckedArr
      this.twoData = JSON.parse(JSON.stringify(data))
      if( this.isEdit ){
        let curentTwoData = JSON.parse(JSON.stringify(data))
        if(typeof this.twoData.breakerLargeType == "string"){
          if( typeof curentTwoData.breakerLargeType !== "string" ){
            curentTwoData.breakerLargeType = curentTwoData.breakerLargeType.join(",")
          }
        }
        if( JSON.stringify(curentTwoData) != JSON.stringify(this.twoData)){
          this.threeData = {
            list: []
          }
        }
      }
      this.active = this.active + 1
    },
    getlistObj(data, type) {
      this.three = data
      this.threeData = JSON.parse(JSON.stringify(data))
      if( type ){
        this.$confirm("确定提交此阈值策略？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            this.submitData()
          })
          .catch(() => {
          })
      }
    },
    submitData(){
      let submitData = {}
      submitData.breakers = []
      submitData.alarmStrategy = {...this.one, ...this.two}
      submitData.thresholds = this.three.list
      let list = JSON.parse(JSON.stringify(this.three.list))
      list.map( item => {
        item.status = item.switchStatus ? "0" : "1"
        item.paramCode = item.paramCode ? item.paramCode.join(",") : ""

      } )
      submitData.thresholds = list
      submitData.alarmStrategy.projectId = this.getStationCode
      if( this.two.breakerLargeType === "" ){
        this.two = JSON.parse(JSON.stringify(this.twoData))
      }
      if( typeof this.two.breakerLargeType === "string" ){
        submitData.alarmStrategy.breakerLargeType = this.two.breakerLargeType
      }else{
        submitData.alarmStrategy.breakerLargeType = this.two.breakerLargeType.join(",")
      }
      submitData.alarmStrategy.strategyId = this.id
      this.two.breakerCode.map( item => {
        submitData.breakers.push({breakerCode: item})
      } )
      if( this.isEdit ){
        if( parseInt(this.two.monitorDimension) !== 1 ){
          let breakers = submitData.breakers.map(item => {
            return item.breakerCode
          })
          let initBreakers = this.detailData?.breakers.map( item => {
            return item.breakerCode
          } )
          let deleteBreaker = difference(initBreakers, breakers)
          let deleteListOfStrategyBreakerId = []
          this.detailData?.breakers.map( item => {
            if( deleteBreaker.includes(item.breakerCode) ){
              deleteListOfStrategyBreakerId.push(item.strategyBreakerId)
            }
          } )
          submitData.deleteListOfStrategyBreakerId = deleteListOfStrategyBreakerId
        }else{
          submitData.breakers = []
        }
        let thresholdIds = submitData.thresholds.map(item => {
          return item.thresholdId
        })
   
        let initThresholdIds = this.initThresholds.map( item => {
          return item.thresholdId
        } )
        submitData.deleteListOfThresholdId = difference(initThresholdIds, thresholdIds)
        submitData.alarmStrategy.strategyType = this.detailData.alarmStrategy.strategyType
      }
      let message = ""
      if (!this.isEdit) {
        message = "新增"
      } else {
        message = "编辑"
      }
      http(api.thresholdStrategyAdd, submitData).then(() => {
        this.$message({
          type: "success",
          message: message + "成功"
        })
        // this.$router.push({
        //   path: "/thresholdStrategy"
        // })
        this.active = 4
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
  // padding: 10px
  margin: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.steps {
  margin-bottom: 16px
}

.thresholdInfo {
  height: calc(100vh - 310px);
  width: 100%;
  flex: 1;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  border: 1px solid var(--border);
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
