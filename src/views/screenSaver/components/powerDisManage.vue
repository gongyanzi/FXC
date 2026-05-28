<template>
  <div class="screenBox">
    <div class="tops">
      <div class="t-left" @click="clickRoute">
        <div class="titles">
          <img src="../../../assets/dark/center//route.png" alt="">
          配电管理
        </div>
        <div class="eng">DISTRIBUTION MANAGEMENT</div>
      </div>
      <img class="t-right" src="../../../assets/dark/center/screen2.png" />
    </div>
    <img class="segmentate" src="../../../assets/dark/center/segmentate.png" alt="">
    <div class="cont-load">
      <loadRate :utilizationRate="powerData?.loadRate" />
      <div class="load-legend">
        <div class="legend-content">
          <div class="label">
            <span></span>
            日平均负荷
          </div>
          <div class="value">{{powerData?.dailyAverageLoad??"--"}}{{powerData?.dailyAverageLoadUnit??""}}</div>
        </div>
        <div class="legend-content">
          <div class="label label1">
            <span></span>
            日最高负荷
          </div>
          <div class="value">{{powerData?.dailyMaxLoad??"--"}}{{powerData?.dailyMaxLoadUnit??""}}</div>
        </div>
      </div>
    </div>
    <div class="breakParam">
      <div class="params">
        <svg-icon icon-class="power1" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">电压等级</div>
          <div class="number">{{powerData?.voltageLevel??"--"}}{{powerData?.voltageLevelUnit??""}}</div>
        </div>
      </div>
      <div class="params">
        <svg-icon icon-class="power2" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">总容量</div>
          <div class="number">{{powerData?.totalCapacity??"--"}}{{powerData?.totalCapacityUnit??""}}</div>
        </div>
      </div>
      <div class="params">
        <svg-icon icon-class="power3" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">申报需量</div>
          <div class="number">{{powerData?.declarationDemand??"--"}}{{powerData?.declarationDemandUnit??""}}</div>
        </div>
      </div>
      <div class="params">
        <svg-icon icon-class="power4" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">网关数量</div>
          <div class="number">{{powerData?.gatewayNumber??"--"}}{{powerData?.gatewayNumberUnit??""}}</div>
        </div>
      </div>
      <div class="params">
        <svg-icon icon-class="power5" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">变压器数量</div>
          <div class="number">{{powerData?.transformerNumber??"--"}}{{powerData?.transformerNumberUnit??""}}</div>
        </div>
      </div>
      <div class="params">
        <svg-icon icon-class="power6" class-name="titImg"></svg-icon>
        <div class="param-num">
          <div class="name">监测点数量</div>
          <div class="number">{{powerData?.monitoringPointNumber??"--"}}{{powerData?.monitoringPointNumberUnit??""}}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import loadRate from "./loadRate"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
export default{
  components: {
    loadRate
  },
  data(){
    return {
      powerData: {},
      
      timer: null
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  created(){ 
    this.getPower()
    this.timer = setInterval(()=>{
      this.getPower()
    }, 300000)
  },
  destroyed(){
    clearInterval(this.timer)
  },
  methods: {
    getPower(){
      http(api.queryPowerManagement, {projectId: this.getStationCode}).then(res=>{
        this.powerData = res
      })
    },
    clickRoute(){
      this.$emit("clickRout", "/monitor/ele/monitoring")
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
      margin-top: 40px;
      cursor: pointer;
      .titles {
        width: 270px;
        height: 60px;
        line-height: 60px;
        background: url(../../../assets//dark/center/titleBg.png) no-repeat;
        background-size: 100% 100%;
        font-size: 32px;
        color: #fff;
        img {
          width: 50px;
          height: 50px;
          vertical-align: middle;
          margin-left: -10px;
        }
      }
      .eng {
        font-size: 12px;
        color: var(--fontColorSecondary);
        margin: 25px 0 0 55px;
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
  .cont-load {
    display: flex;
    
.chartContent {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  // background-color: rgba(255, 255, 255, 0.9);
  background: var(--backgroundotherTransparent90);
  border-radius: 4px;
  border: 1px solid var(--border);
  .mvCabintleChart {
    width: 235px;
    height: 130px;
    position: absolute;
    top: 0px;
  }
}
    .load-legend {
      margin-top: 30px;
      .legend-content {
        margin-bottom: 16px;
        .label {
          font-size: 14px;
          color: var(--fontColorSecondary);
          span {
            display: inline-block;
            width: 10px;
            height: 10px;
            border-radius: 3px;
            background: var(--themeColor);
          }
        }
        .label1 {
          span {
            background: var(--fontColorSecondary);
          }
        }
        .value {
          font-size: 20px;
          line-height: 28px;
          color: #fff;
        }
      }
    }
  }
  .breakParam {
    display: flex;
    flex-wrap: wrap;
    .params {
      width: 50%;
      display: flex;
      margin-top: 24px;
      .titImg {
        width: 45px;
        height: 45px;
        margin-right: 9px;
      }
      .name {
        font-size: 14px;
        color: var(--fontColorSecondary);
      }
      .number {
        font-size: 18px;
        color: #fff;
        margin-top: 6px;
        
      }
    }
  }
}
</style>
