<template>
  <div class="statisticsBar_box" v-loading="loading">
    <div class="statisticsBar_title">
      <span>点位统计</span>
    </div>
    <div class="statisticsBar_content">
      <div class="statisticsBar" ref="statisticsBar1" :style="{ width: '100%' }">
      </div>
      
        <div class="titles">
          <div class="number">{{ datas["总数"] ? datas["总数"] : datas["总数"] == 0 ? 0 : "--" }}</div>
          <div class="title">总数</div>
        </div>
      <div class="barInfo">
        <div class="barNav">
          <svg-icon icon-class="online" class-name="signalicon"></svg-icon>
          <div class="info">
            <div class="number">{{ datas["在线"] ? datas["在线"] : datas["在线"] == 0 ? 0 : "--" }} <span>套</span></div>
            <div class="txt">在线</div>
          </div>
        </div>
        <div class="barNav">
          <svg-icon icon-class="offline" class-name="signalicon"></svg-icon>
          <div class="info">
            <div class="number">{{ datas["离线"] ? datas["离线"] : datas["离线"] == 0 ? 0 : "--" }}<span>套</span></div>
            <div class="txt">离线</div>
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
      loadColors: ["#B8C5CC", "rgb(0, 216, 195)"],
      loading: false,
      chart: null,
      datas: {}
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
        if(this.treeNodeData.domainCode){
          this.getOnLine()
        }
      }
    }
  },
  methods: {
    getOnLine(){
      this.datas = {}
      http(api.countOffLineAndOnLine, {
        projectId: this.getStationCode,
        domainCode: this.treeNodeData.domainCode
      }).then((res)=>{
        this.datas = res
        this.drawChart()
      })
    },
    drawChart() {
      let dataBar = [
        {
          value: this.datas["离线"],
          name: "离线"
        }, {
          value: this.datas["在线"],
          name: "在线"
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
          color: this.loadColors,
          label: {
            show: false
          },
          data: dataBar
        }]
      }
      console.log(dataBar)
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
        width: 49%;
        padding-left: 0px;
        &:first-of-type{
          border-right: 1px solid var(--border);
        }
        &:last-of-type{
          padding-left: 20px;
        }
        .signalicon{
          width: 36px;
          height: 36px;
        }
        .info{
          margin-left: 6px;
          .number{
            font-size: 22px;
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
