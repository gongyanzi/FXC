<template>
  <div class="top-count" v-loading="loading">
    <div class="top-count-item">
      <p class="top-count-item-title">通讯状态</p>
      <p class="top-count-item-all">全部({{numObj?.offline || 0 }})</p>
      <p class="top-count-item-count">在线({{numObj?.online || 0 }})</p>
      <p class="top-count-item-count">离线({{numObj?.offline || 0 }})</p>
    </div>
    <div class="top-count-item">
      <p class="top-count-item-title">故障跳闸</p>
      <p class="top-count-item-all">全部({{numObj?.faultCount  || 0 }})</p>
      <p class="top-count-item-count">过载({{numObj?.electricalFault?.overload || 0 }})</p>
      <p class="top-count-item-count">漏电({{numObj?.electricalFault?.leakageCurrent || 0 }})</p>
      <p class="top-count-item-count">短路({{numObj?.electricalFault?.shortCircuit || 0 }})</p>
    </div>
    <div class="top-count-item">
      <p class="top-count-item-title">违规用电</p>
      <p class="top-count-item-all">全部({{numObj?.breachCount || 0 }})</p>
      <p class="top-count-item-count">电动自行车充电({{numObj?.breachElectric?.electricBikeCharging || 0 }})</p>
      <p class="top-count-item-count">非营业时间用电({{numObj?.breachElectric?.offHoursCharging || 0 }})</p>
      <p class="top-count-item-count">违禁电器({{numObj?.breachElectric?.prohibitedAppliance || 0 }})</p>
    </div>
    <div class="top-count-item">
      <p class="top-count-item-title">电气预警</p>
      <p class="top-count-item-all">全部({{numObj?.overLimitCount || 0 }})</p>
      <p class="top-count-item-count">过温({{numObj?.electricalOverLimit?.overTemperature || 0 }})</p>
      <p class="top-count-item-count">过压({{numObj?.electricalOverLimit?.overVoltage || 0 }})</p>
      <p class="top-count-item-count">欠压({{numObj?.electricalOverLimit?.underVoltage || 0 }})</p>
      <p class="top-count-item-count">过载({{numObj?.electricalOverLimit?.overload || 0 }})</p>
      <p class="top-count-item-count">过功率({{numObj?.electricalOverLimit?.overPower || 0 }})</p>
      <p class="top-count-item-count">漏电({{numObj?.electricalOverLimit?.leakageCurrent || 0 }})</p>
      <p class="top-count-item-count">电压不平衡({{numObj?.electricalOverLimit?.voltageImbalance || 0 }})</p>
      <p class="top-count-item-count">电流不平衡({{numObj?.electricalOverLimit?.currentImbalance || 0 }})</p>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
export default {
  name: "topCount",
  props: {
    nodeData: Object
  },
  data() {
    return {
      loading: false,
      numObj: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    nodeData: {
      handler() {
        this.getCountTwoDimensionalBreakerStatus()
      }
    }
  },
  methods: {
    // 统计当前节点所有设备的状态
    getCountTwoDimensionalBreakerStatus() {
      this.loading = true
      this.numObj = {}
      let obj = {
        projectId: this.getStationCode,
        cascadeCode: this.nodeData?.domainCode
      }
      http(api.topologyStatusCount, obj).then((res) => {
        this.loading = false
        this.numObj = res
        if (this.numObj?.electricalFault == null) {
          this.numObj.electricalFault = {
            overload: null,
            leakageCurrent: null,
            shortCircuit: null
          }
        }
        if (this.numObj?.electricalOverLimit == null) {
          this.numObj.electricalOverLimit = {
            overVoltage: null,
            underVoltage: null,
            overload: null,
            overPower: null,
            leakageCurrent: null,
            voltageImbalance: null,
            currentImbalance: null
          }
        }
        if (this.numObj?.breachElectric == null) {
          this.numObj.breachElectric = {
            electricBikeCharging: null,
            offHoursCharging: null,
            prohibitedAppliance: null
          }
        }
      }).finally(()=>{
        this.loading = false
      })
    }
  }
  
}
</script>

<style scoped lang="less">
.top-count {
  width: 100%;
  height: 184px;
  background: var(--background1stLvContainer);
  border-radius: 16px;
  margin-bottom: 10px;
  padding: 24px;
  .top-count-item {
    display: flex;
    align-items: center;
    margin-bottom: 18px;
    .top-count-item-title {
      color: var(--fontColorSecondary);
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 16px;
     }
    .top-count-item-all {
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 16px;
      color: var(--themeColor);
      margin: 0 40px;
    }
    .top-count-item-count {
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 16px;
      color: var(--fontColorTitle);
      margin-right: 40px;
    } 
  }
}
</style>
