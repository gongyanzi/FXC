<template>
    <div class="screen-saver">
      <div class="screenTop"> 
        <div class="left-screen">
          <svg-icon icon-class="location" class-name="titlocate"></svg-icon>
          {{ address??"--" }}
        </div>
        <div class="midd">
          <svg-icon icon-class="screenLogo" class-name="titImg"></svg-icon>
          <div class="title">FXC电安先锋</div>
        </div>
        <div class="right">
          <span>{{ todayDate }}</span>
          <span>{{ currentWeekDay }}</span>
          <span @click="resetScreenSaver" class="tit">
            <svg-icon icon-class="setClose" class-name="titImg"></svg-icon>
          </span>
        </div>
      </div>
      <div class="content">
      <div class="screenLeft"> </div>
      <div class="contScreen">
        <div class="cont-box">
          <cockpit v-on="$listeners" />
        </div>
        <div class="cont-box">
          <powerDisManage v-on="$listeners" />
        </div>
        <div class="cont-box">
          <energyUsage v-on="$listeners" />
        </div>
        <div class="cont-box">
          <operation v-on="$listeners" />
        </div>
      </div>
      <div class="screenRight"> </div>
      </div>
      <div class="screenBot"></div>
    <!-- <img src="../../assets/dark/center/back.png" alt="Screensaver"> -->
    </div>
</template>
 
<script>
import cockpit from "./components/cockpit"
import powerDisManage from "./components/powerDisManage"
import energyUsage from "./components/energyUsage"
import operation from "./components/operation"
import {formatDate} from "../../utils"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
export default {
  components: {
    cockpit,
    powerDisManage,
    energyUsage,
    operation
  },
  created(){
    this.todayDate = formatDate(new Date(), "yyyy.MM.dd")
    let now = new Date()
    let weekDays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"]
    this.currentWeekDay = weekDays[now.getDay()]

    http(api.getElectricityAddress, {projectId: this.getStationCode}).then(res=>{
      this.address = res?.cityName
    })
  },
  data(){
    return {
      todayDate: "",
      currentWeekDay: "",
      address: ""
    }
  },
  
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    resetScreenSaver() {
      this.$emit("close", true)
    }
  }
}
</script>
 
<style lang="less" scoped>
.screen-saver {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #000;
  z-index: 9999; /* 确保屏保在最上层 */
  display: flex;
  flex-direction: column;
  .screenTop{
    width: 100%;
    height: 140px;
    background: url("../../assets/dark/center/screenTop.png") no-repeat;
    background-size: 100% 100%;
    display: flex;
    justify-content: space-between;
    .left-screen{
      width: 180px;
      display: flex;
      margin: 20px 0 0 20px;
      font-size: 14px;
      color: #fff;
      height: 40px;
      .titlocate{
        width: 14px;
        height: 18px;
        margin-right: 4px;
      }
    }
    .midd{
      width: 440px;
      display: flex;
      justify-content: flex-start;
      margin-top: 30px;
      .titImg{
        width: 118px;
        height: 28px;
        margin-right: 21px;
        vertical-align: middle;
      }
      .title{
        font-size: 24px;
        color: #fff;
        span{
          color: #00D8C3;
        }
      }
    }
    .right{
      width: 180px;
      line-height: 50px;
      color: var(--overviewSvgFont);
      display: flex;
      span{
        margin-right: 10px;
      }
      .tit{
        width: 20px;
        cursor: pointer;
        .titImg{
          width: 20px;
          height: 20px;
          position: relative;
          top: 5px;
        }
      }
      
    }
  }
  .content{
    display: flex;
    justify-content: space-between;
    flex: 1;
    padding: 0;
    .screenLeft{
      width: 62px;
      height: 100%;
      position: absolute;
      top: 60px;
      left: 0;
      bottom: 0;
      background: url("../../assets/dark/center/screenLeft.png") no-repeat;
      background-size: 100% 100%;
    }
    .screenRight{
      width: 62px;
      height: 100%;
      position: absolute;
      top: 60px;
      right: 0;
      bottom: 0;
      background: url("../../assets/dark/center/screenRight.png") no-repeat;
      background-size: 100% 100%;
    }
    .contScreen{
      width: 95%;
      display: flex;
      justify-content: space-between;
      margin:0 auto;
      .cont-box{
        width: 25%;
      }
    }
    
  }
  .screenBot{
    width: 100%;
    height: 75px;
    background: url("../../assets/dark/center/screenBot.png") no-repeat;
    background-size: 100% 100%;
    position: absolute;
    bottom: 0;
  }
}
.screen-saver img, .screen-saver video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover; /* 确保视频或图片覆盖屏保区域 */
}
.bounce-enter-active {
  animation: bounce-in 0.5s;
}
.bounce-leave-active {
  animation: bounce-in 0.5s reverse;
}
@keyframes bounce-in {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.25);
  }
  100% {
    transform: scale(1);
  }
}
</style>
