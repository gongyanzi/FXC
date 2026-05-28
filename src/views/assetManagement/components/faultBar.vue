<template>
  <div class="statisticsBar_box" v-loading="loading">
    <div class="statisticsBar_title">
      <span>异常统计</span>
      <div class="date-types">
        <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
          @click="changeDate(item)">
          {{ item.label }}
        </span>
      </div>
    </div>
    <div class="statisticsBar_content">
      <div class="statisticsBar" ref="statisticsBar1" :style="{ width: '100%' }"></div>
      <div class="titles">
          <div class="number">{{ datas["总数"] ? datas["总数"] : datas["总数"] == 0 ? 0 : "--" }}</div>
          <div class="title">总数</div>
        </div>
      <div class="barInfo">
        <div class="barNav">
          <svg-icon icon-class="warn" class-name="signalicon"></svg-icon>
          <div class="info">
            <div class="number">{{ datas["充电异常"] ? datas["充电异常"] : datas["充电异常"] == 0 ? 0 : "--" }} <span>次</span></div>
            <div class="txt">充电异常</div>
          </div>
        </div>
        <div class="barNav">
          <svg-icon icon-class="fault" class-name="signalicon"></svg-icon>
          <div class="info">
            <div class="number">
              {{  datas["设备故障"] ? datas["设备故障"] : datas["设备故障"] == 0 ? 0 : "--" }} <span>次</span>
            </div>
            <div class="txt">设备故障</div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import {mapGetters} from "vuex"
import api from "api"
import http from "http"
export default {
  name: "bar",
  components: {
  },
  props: {
    treeNodeData: Object
  },
  data() {
    return {
      dateTypes: [
        {id: 3, label: "日"},
        {id: 2, label: "月"},
        {id: 1, label: "年"}
      ],
      activeDate: 1,
      loading: false,
      chart: null,
      datas: {},
      
      faultColors: ["#FF3343", "#FF9933"]
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"])
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    treeNodeData: {
      handler() {
        this.getFault()
      }
    }
  },
  methods: {
    changeDate(item){
      this.activeDate = item.id
      this.getFault()
    },
    getFault(){
      this.faultDatas = {}
      http(api.countChargingIdentificationAndFault, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode,
        timeType: this.activeDate
      }).then((res)=>{
        this.datas = res
        this.drawChart()
      })
    },
    drawChart() {
      let dataBar = [
        {
          value: this.datas["设备故障"],
          name: "设备故障"
        }, {
          value: this.datas["充电异常"],
          name: "充电异常"
        }
      ]
      let option = {
        legend: {
          show: false
        },
        series: [{
          type: "pie",
          radius: ["80%", "100%"],
          hoverAnimation: false,
          color: this.faultColors,
          label: {
            show: false
          },
          data: dataBar
        }]
      }
      this.$nextTick(()=>{
        this.chart = this.$echarts.init(this.$refs.statisticsBar1)
        this.chart.setOption(option)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.statisticsBar_box {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  padding: 16px;
  border: 1px solid var(--border);

  .statisticsBar_title {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    span{
      color: var(--fontColorTitle) !important;
      font-size: 18px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
    }
    .date-types {
      display: flex;
      margin: 6px 0 0 auto;
      align-self: start;
      .type {
        width: 24px;
        height: 24px;
        line-height: 24px;
        text-align: center;
        border-radius: 4px;
        margin-left: 10px;
        color: #C9CDD4;
        cursor: pointer;
        font-size: 14px;
        color: var(--fontColorRegular);
        font-weight: 400;
        box-sizing: border-box;
        &:hover {
          border: 1px solid var(--themeColor);
          background: var(--decideButtonAlpha10Per);
          color: var(--themeColor) !important;
        }
    
        &.active {
          border: 1px solid var(--themeColor);
          background: var(--decideButtonAlpha10Per);
          color: var(--themeColor) !important;
        }
      }
    }
  }

  .statisticsBar_content {
    display: flex;
    justify-content: center;
    flex-direction: column;
    width: 100%;
    height: calc(100% - 24px);
    position: relative;
    .titles{
      width: 100px;
      position: absolute;
      left: calc(50% - 45px);
      top: 26%;
      z-index: 999;
      display: flex;
      justify-content: center;
      flex-direction: column;
      .number{
        font-size: 24px;
        color: var(--fontColorTitle);
        text-align: center;
      }
      .title{
        width: 80px;
        height: 32px;
        line-height: 32px;
        font-size: 16px;
        background: url(../../../assets/dark/center/titleBarbg.png) no-repeat;
        background-size: 100% 100%;
        margin: 8px 0 0 10px;
        text-align: center;
      }
    }
    .statisticsBar {
       margin-left: calc(50% - 125px);
      width: 260px !important;
      height: 160px;
      background: url(../../../assets/dark/center/barBg.png) no-repeat;
      background-size: 100% 100%;
      margin-top: 16px;
    }
    .barInfo{
      width: 100%;
      margin-top: 24px;
      display: flex;
      .barNav{
        display: flex;
        align-items: center;
        width: 48%;
        padding-left: 8px;
        &:first-of-type{
          border-right: 1px solid var(--border);
        }
        &:last-of-type{
          padding-left: 32px;
        }
        .signalicon{
          width: 40px;
          height: 40px;
        }
        .info{
          margin-left: 6px;
          .number{
            font-size: 24px;
            color: var(--fontColorTitle);
            line-height: 24px;
            span{
              font-size: 14px;
            }
          }
          .txt{
            font-size: 14px;
            line-height: 14px;
            color: var(--fontColorRegular);
            margin-top: 4px;
          }
        }
      }
    }
  }
}
</style>
