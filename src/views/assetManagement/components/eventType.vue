<template>
  <div class="statisticsBar_box" v-loading="loading">
    <div class="statisticsBar_title">
      <span>报警类型</span>
      <div class="date-types">
        <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
          @click="changeDate(item)">
          {{ item.label }}
        </span>
      </div>
    </div>
    <div class="statisticsBar_content">
      <div class="statisticsBar" ref="statisticsBar1"></div>
      <div class="titles">
        <div class="number">{{ alldata }}</div>
        <div class="title">报警总数</div>
      </div>
      <div class="barInfo">
        <div class="barNav">
          <!-- <svg-icon icon-class="warn" class-name="signalicon"></svg-icon> -->
          <div class="info">
            <div class="number">
              <p class="circle1"></p>
              {{ datas.electricalFault ? datas.electricalFault : datas.electricalFault == 0 ? 0 : "--" }}
            </div>
            <div class="txt">故障跳闸（次）</div>
          </div>
        </div>
        <div class="barNav">
          <!-- <svg-icon icon-class="fault" class-name="signalicon"></svg-icon> -->
          <div class="info">
            <div class="number">
              <p class="circle2"></p>
              {{  datas.breachElectric ? datas.breachElectric : datas.breachElectric == 0 ? 0 : "--" }} 
            </div>
            <div class="txt">违规用电（次）</div>
          </div>
        </div>
        <div class="barNav">
          <!-- <svg-icon icon-class="fault" class-name="signalicon"></svg-icon> -->
          <div class="info">
            <div class="number">
              <p class="circle3"></p>
              {{  datas.electricalOverLimit ? datas.electricalOverLimit : datas.electricalOverLimit == 0 ? 0 : "--" }}
            </div>
            <div class="txt">电气预警（次）</div>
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
        {id: "day", label: "日"},
        {id: "month", label: "月"},
        {id: "year", label: "年"}
      ],
      activeDate: "day",
      loading: false,
      chart: null,
      datas: {},
      faultColors: [
        {
          color: "#00D8C3",
          highlight: "#99EFE7"
        },
        {          
          color: "#FF3343",
          highlight: "#FFADB4"
        },
        {
          color: "#FF9933",
          highlight: "#FEE3AC"
        }
      ]
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    alldata(){
      return this.datas.electricalOverLimit + this.datas.electricalFault + this.datas.breachElectric || "--"
    }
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
      http(api.breakerEventType, {
        projectId: this.getStationCode,
        cascadeCode: this.treeNodeData.domainCode,
        dateType: this.activeDate
      }).then((res)=>{
        this.datas = res
        this.drawChart()
      })
    },
    drawChart() {
      const dataBar = [
        {
          value: this.datas.electricalOverLimit || 0,
          name: "电气越线"
        }, {
          value: this.datas.electricalFault || 0,
          name: "故障跳闸"
        }, {
          value: this.datas.breachElectric || 0,
          name: "违规用电"
        }
      ]
      // 提取通用样式生成函数（减少重复代码）
      const generateRingStyle = (colors, index, isInner = false) => {
        const gradient = new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {offset: 0, color: colors[index].color},
          {offset: 1, color: colors[index].highlight}
        ], false)
  
        return {
          normal: {
            borderWidth: 5,
            color: gradient,
            shadowColor: colors[index].highlight,
            shadowBlur: 4,
            ...(isInner && {opacity: 0.1})  // 仅内环添加透明度
          }
        }
      }
      // 单次循环同时生成内外环数据（性能优化）
      const [outerRing, innerRing] = dataBar.reduce(
        ([outer, inner], item, index) => {
          outer.push({
            value: item.value,
            name: item.name,
            itemStyle: generateRingStyle(this.faultColors, index)
          })
          inner.push({
            value: item.value,
            name: item.name,
            itemStyle: generateRingStyle(this.faultColors, index, true)
          })
          return [outer, inner]
        },
        [[], []]
      )
      let option = {
        legend: {
          show: false
        },
        tooltip: {
          show: true,
          formatter: (params) => {
            if (params.name !== "") {
              return params.name + " : " + params.value + "\n"
            }
          }
        },
        series: [
          {
            type: "pie",
            padAngle: 3,
            radius: ["50%", "70%"],
            label: {
              show: false
            },
            data: innerRing
          },
          {
            type: "pie",
            padAngle: 3,
            radius: ["70%", "90%"],
            label: {
              show: false
            },
            data: outerRing
          }
        ]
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

  .statisticsBar_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    span{
      color: var(--fontColorTitle) !important;
      font-size: 18px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
    }
    .date-types {
      display: flex;
      align-items: center;
      width: 120px;
      height: 34px;
      background: var(--timeSwitchBg);
      border-radius: 17px;
      border: 1px solid var(--border);
      .type {
        width: 40px;
        height: 32px;
        line-height: 32px;
        text-align: center;
        border-radius: 17px;
        color: #C9CDD4;
        cursor: pointer;
        font-size: 14px;
        color: var(--fontColorRegular);
        font-weight: 400;
        box-sizing: border-box;
        
        &:hover {
          background: var(--themeColor);
          color: #FFFFFF !important;
          box-shadow: inset 0px -1px 8px 0px rgba(255,255,255,0.25);
        }
    
        &.active {
          background: var(--themeColor);
          color: #FFFFFF !important;
          box-shadow: inset 0px -1px 8px 0px rgba(255,255,255,0.25);
        }
      }
    }
  }

  .statisticsBar_content {
    display: flex;
    justify-content: center;
    flex-direction: column;
    width: 100%;
    height: calc(100% - 43px);
    position: relative;
    border-radius: 16px;
    border: 1px solid var(--border);
    padding: 0 0 16px 0;
    .titles{
      width: 100px;
      position: absolute;
      left: calc(50% - 50px);
      top: 22%;
      z-index: 999;
      display: flex;
      justify-content: center;
      flex-direction: column;
      .number{
        font-family: DOUYINSANSBOLD, DOUYINSANSBOLD;
        font-weight: normal;
        font-size: 24px;
        font-size: 24px;
        color: var(--fontColorTitle);
        text-align: center;
      }
      .title{
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        text-align: center;
      }
    }
    .statisticsBar {
      width: 100%;
      height: 100%;
      margin: 10px auto 0 auto;
    }
    .barInfo{
      width: 100%;
      margin-top: 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      .barNav{
        display: flex;
        align-items: center;
        // width: 48%;
        // padding-left: 8px;
        .signalicon{
          width: 20px;
          height: 20px;
        }
        .info{
          margin-left: 6px;
          .number{
            display: flex;
            align-items: center;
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

.circle1,.circle2,.circle3 { 
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 6px;
}
.circle1{
  background: #FF3343;
}
.circle2{
  background: #FF9933;
}
.circle3{
  background: #00D8C3;
}
</style>
