<template>
  <div class="screenBox">
    <div class="tops">
      <div class="t-left" @click="clickRoute">
        <div class="titles">
          <img src="../../../assets/dark/center//route.png" alt="">
          运维管理
        </div>
        <div class="eng">OPERATION AND MAINTENANCE MANAGEMENT</div>

      </div>
      <img class="t-right" src="../../../assets/dark/center/screen4.png" />
    </div>
    <img class="segmentate" src="../../../assets/dark/center/segmentate.png" alt="">
    <div class="faults">
      <div class="title">
        <svg-icon icon-class="faults" class-name="titImg"></svg-icon>
        故障
      </div>
      <div class="number">{{operData?.faultWarningNum ?? "--"}}</div>
    </div>
    <div class="carbonEmission">
      <div class="carbon">
        <span class="title">待处理</span>
        <span class="number">{{operData?.workStatusMap['200'] ?? "--"}}</span>
      </div>
      <div class="carbon carbon1">
        <span class="title">处理中</span>
        <span class="number">{{operData?.workStatusMap['300'] ?? "--"}}</span>
      </div>
      <div class="carbon carbon2">
        <span class="title">已处理</span>
        <span class="number">{{operData?.workStatusMap['500'] ?? "--"}}</span>
      </div>
    </div>
  </div>
</template>
<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
export default{
  data(){
    return {
      operData: {
        workStatusMap: {
          200: "",
          300: "",
          500: ""
        }
      },
      timer: null
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  created(){ 
    this.getFault()
    this.timer = setInterval(()=>{
      this.getFault()
    }, 30000)
  },
  destroyed(){
    clearInterval(this.timer)
  },
  methods: {
    getFault(){
      http(api.faultWarmingScreen, {projectId: this.getStationCode}).then(res=>{
        console.log(res)
        this.operData = res
      })
    },
    clickRoute(){
      this.$emit("clickRout", "/faultMag")
    }
  }
}
</script>
<style lang="less" scoped>
.screenBox {
  width: 100%;
  height:  calc(100% - 80px);
  background: url('../../../assets/dark/center/screenBox.png') no-repeat;
  background-size: 100% 100%;
  padding: 35px 45px;
  .tops {
    width: 100%;
    height: 160px;
    display: flex;
    justify-content: space-between;
    position: relative;
    .t-left {
      cursor: pointer;
      margin-top: 40px;
      .titles {
        width: 280px;
        height: 60px;
        line-height: 60px;
        background: url(../../../assets//dark/center/titleBg.png) no-repeat;
        background-size: 100% 100%;
        font-size: 32px;
        color: #fff;
        img {
          width: 40px;
          height: 50px;
          vertical-align: middle;
          margin-left: -10px;
        }
      }
      .eng {
        font-size: 12px;
        color: var(--fontColorSecondary);
        margin: 25px 0 0 15px;
      }
    }
    .t-right {
      width: 150px;
      height: 150px;
      position: absolute;
      right: 0;
    }
  }
  .segmentate {
    width: 100%;
    height: 5px;
  }
  .faults {
    width: 100%;
    height: 180px;
    background: url('../../../assets/dark/center/operBg1.png') no-repeat;
    background-size: 100% 100%;
    text-align: center;
    padding-top: 64px;
    .titImg {
      width: 18px;
      height: 18px;
      margin-right: 4px;
    }
    .title {
      font-size: 18px;
      color: #fff;
    }
    .number {
      font-size: 48px;
      color: #fff;
      font-style: italic;
      font-weight: bold;
    }
  }
  .carbonEmission {
    display: flex;
    flex-direction: column;
    margin-top: -10px;
    .carbon {
      width: 100%;
      max-width: 346px;
      height: 70px;
      background: url(../../../assets/dark/center/oper1.png) no-repeat;
      background-size: 100% 100%;
      margin-bottom: 16px;
      line-height: 74px;
      position: relative;
      .title {
        font-size: 14px;
        color: var(--fontColorSecondary);
        padding-left: 100px;
      }
      .number {
        font-size: 22px;
        color: #fff;
        position: absolute;
        right: 0;
      }
    }
    .carbon1 {
      background: url(../../../assets/dark/center/oper2.png) no-repeat;
    }
    .carbon2 {
      background: url(../../../assets/dark/center/oper3.png) no-repeat;
    }
  }
}
</style>
