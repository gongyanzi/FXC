<template>
  <div class="trendAnalysis_box">
    <div class="statisticsBar_title">
      <span>报警趋势</span>
      <div class="date-types">
        <span v-for="item in dateTypes" :key="item.id" :class="['type', item.id === activeDate && 'active']"
          @click="clickDate(item)">
          {{ item.label }}
        </span>
      </div>
    </div>
    <div class="statisticsBar_chart">
    <div class="statisticsBar" ref="statisticsBar" v-show="chartData?.ymap"></div>
    <div class="nodata" v-show="!chartData?.ymap">暂无数据</div></div>
  </div>
</template>
<script>
import {
  getCommonAxisX,
  getCommonAxisY,
  getDataZoom,
  defaultLegendsOption,
  getCommonTooltip
} from "../../../components/charts/chart"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default {
  data(){
    return {
      dateTypes: [
        {id: "day", label: "日"},
        {id: "month", label: "月"},
        {id: "year", label: "年"}
      ],
      activeDate: "day",
      chartData: {}
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"])
  },
  props: {
    treeNodeData: Object
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    treeNodeData(){
      this.getDatas()
    }
  },
  created(){
  },
  methods: {
    clickDate(item){
      this.activeDate = item.id
      this.getDatas()
    },
    getDatas(){
      let params = {
        projectId: this.getStationCode,
        cascadeCode: this.treeNodeData.domainCode,
        dateType: this.activeDate
      }
      http(api.breakerAlarmTrend, params).then((res)=>{
        this.chartData = res
        this.chartData.ymap = [
          {name: "故障跳闸", data: this.chartData.electricalFaultList},
          {name: "违规用电", data: this.chartData.breachElectricList},
          {name: "电气预警", data: this.chartData.electricalOverLimitList}
        ]
        this.drawChart()
      })
    },
    drawChart(){
      let legend = []
      let datas = []
      for(let i in this.chartData?.ymap){
        legend.push(this.chartData.ymap[i].name)
        datas.push(this.chartData.ymap[i].data)
      }
      // let colors = ["#00D8C3", "#FF9933", "#FF3343"]
      const color = [
        [{offset: 0, color: "#FF3343"}, {offset: 1, color: "#FFADB4"}],
        [{offset: 0, color: "#FF9933"}, {offset: 1, color: "#FEE3AC"}],
        [{offset: 0, color: "#00D8C3"}, {offset: 1, color: "#99EFE7"}]
      ]
      const diamondData = this.chartData.ymap.reduce((pre, cur, index) => {
        pre[index] = cur.data.map((el, id) => el + (pre[index - 1] ? pre[index - 1][id] : 0))
        return pre
      }, []) 
      let series = this.chartData.ymap.reduce((p, c, i) => {
        p.push({
          z: i + 1,
          stack: true,
          type: "bar",
          name: c.name,
          barWidth: 12,
          data: c.data,
          itemStyle: {
            color:
            {type: "linear", x: 0, x2: 0, y: 0, y2: 1, colorStops: color[i]}
          }
        }, {
          z: i + 10,
          name: c.name,
          type: "pictorialBar",
          symbolPosition: "end",
          symbol: "circle",
          symbolOffset: [0, "-50%"],
          symbolSize: [12, 6],
          // data: diamondData[i],
          data: diamondData[i].map((val, idx) => c.data[idx] === 0 ? null : val),
          itemStyle: {
            // color: color[i + 1] ? color[i + 1][0].color : null
            color: color[i][0].color
          },
          tooltip: {show: false}
        })

        return p
      }, [])
      // // 最上边顶—--修改处：添加0值过滤
      // const topData = diamondData[diamondData.length - 1] || []
      // series.push({
      //   name: this.chartData.ymap[this.chartData.ymap.length - 1].name,
      //   z: 20,
      //   type: "pictorialBar",
      //   symbolPosition: "end",
      //   // data: diamondData[diamondData.length - 1],
      //   // 关键修改：当累加值为0时隐藏
      //   data: topData.map(val => val === 0 ? null : val),
      //   symbol: "circle",
      //   symbolOffset: ["0%", "-50%"],
      //   symbolSize: [12, 6],
      //   itemStyle: {
      //     color: color[color.length - 1][0].color
      //   },
      //   tooltip: {show: false}
      // })
      // // 最下边底--修改处：添加0值过滤
      // const bottomData = diamondData[0] || []
      // const totalHeight = diamondData[diamondData.length - 1] || []
      // // 最下边底
      // series.push({
      //   name: this.chartData.ymap[0].name,
      //   z: 30,
      //   type: "pictorialBar",
      //   symbolPosition: "start",
      //   // data: diamondData[0],
      //   // 关键修改：当整个柱子高度为0时隐藏
      //   data: bottomData.map((val, idx) => 
      //     totalHeight[idx] === 0 ? null : val
      //   ),
      //   symbol: "circle",
      //   symbolOffset: ["0%", "50%"],
      //   symbolSize: [12, 6],
      //   itemStyle: {
      //     color: color[0][0].color
      //   },
      //   tooltip: {show: false}
      // })

      let option = {
        legend: { 
          ...defaultLegendsOption(),
          left: "center",
          itemHeight: 12,
          itemWidth: 12,
          selectedMode: false,
          data: legend
        },
        grid: {
          left: "2%",
          right: "2%",
          bottom: "15%",
          top: "15%",
          containLabel: true
        },
        dataZoom: getDataZoom(),
        xAxis: getCommonAxisX(this.chartData.dateList, false),
        yAxis: getCommonAxisY("次", [0, 8, 0, -25], true, "right", false),
        tooltip: getCommonTooltip("次"),
        series: series
      }
      // for (let i = 0; i < legend.length; i++) {
      //   option.series.push({
      //     name: legend[i],
      //     type: "bar",
      //     stack: "总量",
      //     barWidth: "12px",
      //     label: {
      //       show: false,
      //       position: "insideRight"
      //     },
      //     data: datas[i]
      //   })
      // }
      this.$nextTick(()=>{
        this.chart = this.$echarts.init(this.$refs.statisticsBar)
        this.chart.setOption(option)
      })
    }
  }
}
</script>
<style lang="less" scoped>
.trendAnalysis_box {
  width: 100%;
  height: 100%;
  background: var(--background1stLvContainer);
  border-radius: 8px;
  // padding: 16px;
  .statisticsBar_title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    span {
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
  .statisticsBar {
    width: 100% !important;
    height: 90% !important;
  }
  .nodata{
    text-align: center;
    line-height: 200px;
  }
  .statisticsBar_chart{
    padding-top: 10px;
    width: 100%;
    height: calc(100% - 43px);
    border-radius: 16px;
    border: 1px solid var(--border);
  }
}
</style>
