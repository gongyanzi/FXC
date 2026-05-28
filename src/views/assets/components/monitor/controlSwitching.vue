<template>
  <div>
    <div class="control" :class="isDKG? 'DKControl': ''">
      <div class="controlBox controlSwitch">
        <div>
          <span class="switchType" :class="parseInt(operationInfo) === 0 || rotateNum == -45? 'green' : 'grey'">
            就地
          </span>
          <span class="switchType" :class="operationInfo == '1' || rotateNum == 45? 'green' : 'grey'">远方</span>
        </div>
        <img :src="$loadImg('/new/switch-control-outer.svg')" class="switchImg" :class="isDKG? 'switchImgBig':''"/>
        <img :src="$loadImg('/new/switch-control.svg')" class="switchImg"  id="switch"
          :style="{ transform: 'rotate(' + rotateNum + 'deg)' }" 
          :class="{'disable' : parseInt(rotateNum) === 0 || isDKG, 'switchImgBig': isDKG}"
          />
      </div>
      <div class="controlBox" >
        <span class="controlTitle">
          遥控操作
        </span>
        <div class="controlBottom" :class="isDKG ? 'DKBottom':''">
          <div class="btnBox">
            <div class="controlBtn" @click="handleOpenCloseControl" 
              :class="{'disable' :isDisabled,'DKSize': isDKG}">
              <img
                :src="$loadImg('/icon/on-off-' + (onLineState == 1 ? 'turquoise' : 'grey') + '.svg')"
                class="offImg" />
            </div>
            <div :style="{ color: filterColor(onLineState) }" class="pwdTitle " 
              :class="{'centerText':!isDKG}">{{ onLineState == 1 ? pwdTitle : '--' }}</div>
          </div>
          <div class="btnBox returnBox" v-if="isDKG">
              <img
                :src="$loadImg('/icon/return'+ (isReturnDisabled || showNum ? '-off': '') +'.svg')"
                class="offImg" @click="handleReturn" :class="isReturnDisabled || showNum  ? 'disable': ''"/>
            <div class="pwdTitle">{{ '信号复归' }}</div>
          </div>
        </div>
        <div class="count" v-show="!(isReturnDisabled) && showNum">
         {{ '('+countdown+')'}}
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default {
  props: {
    // 就地远方状态
    operationInfo: String,
    // 是否在线（linkFlag 是否在线  1是  0否）
    onLineState: Boolean,
    domain: Object,
    // 判断信号复归是否被禁用
    baseInfo: Object 
  },
  data() {
    return {
      rotateNum: 0,
      isDKG: true,
      startAndStop: 1,
      pwdTitle: "控制",
      quitReturnBtn: false,
      showNum: false,
      countdown: 10,
      timer: null
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"]),
    isDisabled(){
      // 就地且不在线
      // return !this.onLineState || this.operationInfo !== 1
      return !this.onLineState
    },
    isReturnDisabled(){
      // 不在线
      return  !this.onLineState
        || this.baseInfo.signalRecoveryCode == null
        || this.baseInfo.signalRecoveryValue == null
    }
  },
  mounted() {
    this.getStatus()
  },
  watch: {
    operationInfo(){
      this.getStatus()
    }
  },
  beforeDestroy(){
    clearInterval(this.timer) //清除计时器
  },
  methods: {
    // 1远方 0就地
    getStatus(){
      this.pwdTitle = "控制"
      if(this.operationInfo == "0"){
        this.rotateNum = -45
      }else if(this.operationInfo == "1"){
        this.rotateNum = 45
      }else{
        this.rotateNum = 0
      }
    },
    filterColor(val) {
      let color = val == 1 ? "rgba(0, 216, 195, 1)" : "rgba(107, 138, 153, 1)"
      return color
    },
    // 远程控制
    handleOpenCloseControl(){
      // 如果不是远方的
      if (this.onLineState == 1 && this.operationInfo !== "1") {
        this.$message({
          type: "warning",
          message: "请将远方/就地按钮旋转至“远方”"
        })
      }
      // 在线并且远方
      this.onLineState == 1 && this.operationInfo == "1" && this.$emit("changeControl")
    },
    // 复归
    handleReturn(){
      if (this.isReturnDisabled) {
        return
      }else if (this.onLineState == 1 && this.operationInfo !== "1") { // 如果不是远方的
        this.$message({
          type: "warning",
          message: "请将远方/就地按钮旋转至“远方”"
        })
      } else if(this.onLineState == 1 && this.countdown === 10 && this.baseInfo.signalRecoveryCode
        && this.baseInfo.signalRecoveryValue){
        this.$confirm("复归后所有保护信息恢复初始设置是否执行复归操作？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            this.showNum = true
            let that = this
            this.returnControl()
            this.timer = setInterval(function(){
              that.countdown --
              if(that.countdown == 0){
                clearInterval(that.timer) //清除计时器
                that.showNum = false
                that.countdown = 10
              }
            }, 1000)
          })
      }
    },
    returnControl(){
      let data = {
        breakerCode: this.domain.breakerCode,
        pointValueList: [
          {
            numValue: this.baseInfo.signalRecoveryValue,
            pointCode: this.baseInfo.signalRecoveryCode
          }
        ]
      }
      http(api.signalRecovery, data).then( () => {
        this.$message.success("操作成功")
      })
    },
    animation(type) {
      let timer = setInterval(() => {
        if (type === 0) {
          this.rotateNum += 5
          if (this.rotateNum === 45) {
            clearInterval(timer)
          }
        } else {
          this.rotateNum -= 5
          if (this.rotateNum === -45) {
            clearInterval(timer)
          }
        }
      }, 20)
    }
  }
}
</script>
<style scoped lang="less">
.DKControl{
  width:206px!important
}
.control {
  display: flex;
  flex-direction: column;
  width: 168px;
  height: 100%;
  background: var(--background1stLvContainer);

  .controlBox {
    height: 132px;
    border-radius: 4px;
    background-color: var(--background2ndLvContainer);
    // margin-right: 12px;
    display: flex;
    flex-direction: column;
    position: relative;
    padding: 12px;
    .controlTitle {
      font-size: 14px;
      font-weight: 400;
      color: #829199;
      line-height: 1;
      text-align: center;
    }
    .controlBottom{
      display: flex;
      justify-content: center;
      position: relative;
      .centerText{
        position: absolute;
        left:calc(50% - 14px);
        bottom: -5px;
      }
    }
    .DKBottom{
      justify-content: space-around;
    }
  }
  .count{
    position: absolute;
    right: 5px;
    bottom: 9px;
    font-size: 14px;
  }
.returnBox{
  position: relative;
  margin-top: 5px;
  .pwdTitle{
    width: 100%;
    position: absolute;
    bottom:11px;
  }
  .offImg{
    cursor: pointer;
    width:56px;
    height: 56px;
  }
}
.btnBox{
  height: 94px;
}
  .controlSwitch {
    .switch {
      margin: 16px 0 10px;
    }

    /deep/.el-switch__core {
      width: 88px !important;
      height: 32px;
      border-radius: 16px;
    }

    /deep/.el-switch__core::after {
      width: 20px;
      height: 20px;
      background: rgba(255, 255, 255, 0.9);
      box-shadow: 0px 2px 4px 0px rgba(0, 22, 26, 0.2);
      border: 1px solid #FFFFFF;
      top: 4px;
      left: 4px;
    }

    /deep/.el-switch.is-checked .el-switch__core::after {
      margin-left: -26px;
      left: 100%;
    }

    /deep/.el-switch__core:before {
      content: "";
      position: absolute;
      top: 1px;
      left: 1px;
      border-radius: 100%;
      transition: all .3s;
      width: 26px;
      height: 26px;
      background: rgba(255, 255, 255, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.4);
    }

    /deep/.el-switch.is-checked .el-switch__core::before {
      margin-left: -29px;
      left: 100%;
    }

    .switchImg {
      width: 80px;
      height: 80px;
      position: absolute;
      left: calc(50% - 40px);
      top: calc(50% - 25px);
    }

    .switchImgBig{
      width: 96px;
      height: 96px;
      position: absolute;
      left: calc(50% - 48px);
      top: calc(50% - 32px);
    }

    .switchImg:last-child {
      z-index: 10;
      cursor: pointer
    }

    .switchType {
      font-size: 14px;
      font-weight: 400;
      width: 40px;
      height: 24px;
      border-radius: 4px;
      text-align: center;
      line-height: 24px;
      background: #F2F4F5;
    }

    .switchType:first-child {
      float: left;
      // background: #F2F4F5;
      // color: #829199
    }

    .switchType:last-child {
      float: right;
      // color: #fff;
      // background: #00D8C3;
    }

    .green {
      background: #00D8C3;
      color: #fff;
    }

    .grey {
      background: #F2F4F5;
      color: #829199
    }
  }

  .controlBox:first-child {
    margin-bottom: 10px;
  }

  .controlBox:last-child {
    padding-bottom: 10px;

    .controlBtn {
      width: 64px;
      height: 64px;
      background: linear-gradient(180deg, #FBFBFB 0%, #F5F5F5 100%);
      box-shadow: 0px 4px 15px 0px rgba(0, 0, 0, 0.1);
      // border: 3px solid #FFFFFF;
      border-radius: 50%;
      margin: 5px auto 4px;
      font-size: 12px;
      font-weight: 500;

      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      .offImg {
        width: 25px;
        height: 25px;
      }
    }
    .pwdTitle{
      font-size: 14px;
      font-weight: 400;
      line-height: 24px;
      text-align: center;
    }
    .grayColor{
      color: rgb(107, 138, 153);
    }
  }
.DKSize{
  width: 54px !important;
  height: 54px !important;
}
  .disable {
    cursor: not-allowed !important
  }
}
</style>
