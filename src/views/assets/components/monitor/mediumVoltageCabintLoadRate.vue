<template>
  <div class="chartContent">
    <div class="mvCabintleChart" id="mvCabintleChart"></div>
  </div>
</template>
<script>
import {orderBy} from "lodash"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
export default {
  data() {
    return {
      chart: null,
      currentColor: "#00D8C3",
      colorInterval: [100],
      colorStrList: ["#00D8C3"],
      colorList: [],
      utilizationRate: ""
    }
  },
  inject: ["domain"],
  computed: {
    ...mapGetters("theme", ["getTheme"])
  },
  watch: {
    utilizationRate() {
      this.loadData()
      this.initColor()
    },
    "domain.code"() {
      this.thresholdList()
      this.getutilizationRate()
    },
    colorList: {
      deep: true,
      handler(){
        this.initColor()
      }
    }
  },
  mounted(){
    this.chart = this.$echarts.init(document.getElementById("mvCabintleChart"))
    this.loadData()
    this.thresholdList()
    this.getutilizationRate()
  },
  methods: {
    getutilizationRate(){
      http(api.loadRate, {domainCode: this.domain.code}).then(res=>{
        this.utilizationRate = (res.LOAD_RATE_VALUE).toFixed(2)
      })
    },
    thresholdList(){
      let params = {
        domainCode: this.domain?.code,
        searchType: this.domain.type == "PDG" ? 2 : 1
      }
      http(api.thresholdList, params).then(res=>{
        this.colorList = res ?? []
      })
    },
    drawChart() {
      this.chart?.clear()
      this.chart?.setOption(this.getOption())
    },
    initColor(){
      let utilizationRate = Number(this.utilizationRate)
      if(this.colorList?.length){
        if( utilizationRate <= this.colorList[0].up && utilizationRate >= this.colorList[0].down ){
          this.currentColor = this.colorList[0].colorStr
        }else if(utilizationRate <= this.colorList[1]?.up && utilizationRate >= this.colorList[1]?.down){
          this.currentColor = this.colorList[1]?.colorStr
        }else{
          this.currentColor = "#00D8C3"
        }
        this.colorInterval = []
        this.colorStrList = []
        const colorList = orderBy(this.colorList, ({down}) => Number(down), ["asc"])
        colorList.map( item => {
          if( !this.colorInterval.includes(item.down)){
            this.colorInterval.push(item.down)
            this.colorStrList.push("#00D8C3")
          }
          if( !this.colorInterval.includes(item.up)){
            this.colorInterval.push(item.up)
            this.colorStrList.push(item.colorStr)
          }
        } )
        if( !this.colorInterval.includes(100) ){
          this.colorInterval.push(100)
          this.colorStrList.push("#00D8C3")
        }
      }else{
        this.colorInterval = [100],
        
        this.currentColor = "#00D8C3"
        this.colorStrList = ["#00D8C3"]

      }
      this.loadData()
    },
    loadData() {
      this.drawChart()
    },
    getOption() {
      // let that = this
      this.chart = this.$echarts.getInstanceByDom(document.getElementById("mvCabintleChart"))
      if (this.chart == null) {
        this.chart = this.$echarts.init(document.getElementById("mvCabintleChart"))
      } else {
        this.chart.clear()
      }
      let data = [{
        name: "负荷率",
        value: this.utilizationRate,
        itemStyle: {
          color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
        }
      }]
      //获取仪表盘区间色值
      let seriesData = []
      for (let i = 0; i < this.colorInterval.length; i++) {
        seriesData.push({
          type: "bar",
          data: [{ //上层圆环，显示数据
            value: this.colorInterval[i],
            itemStyle: {
              color: this.colorStrList[i],
              shadowColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
              shadowBlur: 2
            }
          }],
          center: ["55%", "43%"],
          barGap: "-100%", //柱间距离,上下两层圆环重合
          coordinateSystem: "polar",
          roundCap: true, //顶端圆角
          z: 1000 - this.colorInterval[i] //圆环层级，同zindex
        })
      }
      seriesData.sort((a, b) => {
        return a.data[0]?.value - b.data[0]?.value
      })
      let option = {
        center: ["50%", "50%"],
        title: [{
          text: "负荷率(%)",
          bottom: "0",
          x: "center",
          borderRadius: 15,
          padding: [7, 14],
          textStyle: {
            fontWeight: "400",
            fontSize: 12,
            color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
            textAlign: "center"
          }
        }],
        angleAxis: {
          show: false,
          max: 100 * 360 / 270, //-45度到225度，二者偏移值是270度除360度
          type: "value",
          startAngle: 225, //极坐标初始角度
          splitLine: {
            show: false
          }
        },
        barMaxWidth: 6, //圆环宽度
        radiusAxis: {
          show: false,
          type: "category"
        },
        //圆环位置和大小
        polar: {
          center: ["50%", "50%"],
          radius: 115
        },
        //
        series: [...seriesData,
          {
            type: "gauge",
            center: ["50%", "52%"],
            radius: "101%",
            startAngle: 225, //起始角度，同极坐标
            endAngle: -45, //终止角度，同极坐标
            min: 0,
            max: 100,
            splitNumber: 5,
            axisLine: {
              roundCap: "round",
              lineStyle: {
                width: 15,
                color: [[1, document.documentElement.style.getPropertyValue("--background1stLvContainer")]],
                shadowColor: document.documentElement.style.getPropertyValue("--boxShadow"),
                shadowBlur: 2
              }
             
            },
            itemStyle: {
              show: false
            },
            axisLabel: {
              color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
              distance: -5
            },
            textStyle: {
              fontSize: 10,
              fontWeight: ""
            },
            axisTick: {
              show: false,
              splitNumber: 1
            },
            splitLine: {
              show: false
            },
            detail: {
              show: false
            }
            

          },
          {
            startAngle: 180,
            endAngle: 0,
            type: "gauge",
            radius: "50%",
            min: 0,
            max: 100,
            splitNumber: 10,
            pointer: { //仪表盘指针
              show: false
            },
            axisLine: { //仪表盘轴线
              lineStyle: {
                width: 2,
                color: [
                  [1, this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                    offset: 0,
                    color: document.documentElement.style.getPropertyValue("--border")
                  },
                  {
                    offset: 0.8,
                    color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                  },
                  {
                    offset: 1,
                    color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                  }
                  ])]
                ]
              },
              show: true
            },
            splitLine: { //分割线
              show: false,
              width: 5
            },
            axisTick: { //刻度
              show: false,
              length: 8
            },
            axisLabel: { //刻度标签
              show: false,
              distance: 10
            },
            title: { //标题
              show: false
            },
            detail: {
              show: false
            }
          },
          {
            name: "仪表盘",
            type: "gauge",
            radius: "55%", // 半径
            startAngle: 180, //开始角度 左侧角度
            endAngle: 0, //结束角度 右侧
            splitNumber: 10,
            axisLine: {
              lineStyle: {
                color: [
                  [1, this.$echarts.graphic.LinearGradient(0, 1, 0, 0, [{
                    offset: 0,
                    color: document.documentElement.style.getPropertyValue("--background2ndLvContainer")
                  },
                  
                  {
                    offset: 0.5,
                    color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                  },
                  {
                    offset: 1,
                    color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                  }
                  ])]
                ],          
                width: 40 // 线条宽度
              }
            },
            axisLabel: {
              show: false
            },
            axisTick: {
              show: false
            },
            splitLine: {
              show: false
            },
            itemStyle: {
              show: false
            },
            detail: {
              show: false
            },
            title: {
              show: false
            },
            pointer: {
              show: false
            }
          },
          //指针
          {
            title: {
              show: false
            },
            name: "",
            type: "gauge",
            
            startAngle: 225, //起始角度，同极坐标
            endAngle: -45, //终止角度，同极坐标
            axisLine: {
              show: false
            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: false
            },
            pointer: {
              show: true,
              length: "55%",
              radius: "5%", 
              width: 4, //指针粗细
              itemStyle: {
                color: this.currentColor
              }
            },
            detail: {
              formatter: () => {
                return this.utilizationRate || "--"
              },
              offsetCenter: [-5, "70%"],
              textStyle: {
                color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                fontSize: 13,
                fontWeight: 600
              }
            },
            data: data
          },
          //中心圆
          { //指针上的圆
            type: "pie",
            tooltip: {
              show: false
            },
            hoverAnimation: false,
            legendHoverLink: false,
            radius: ["0%", "4.5%"],
            center: ["50%", "50%"],
            label: {
              normal: {
                show: false
              }
            },
            labelLine: {
              normal: {
                show: false
              }
            },
            data: [{
              value: 120,
              itemStyle: {
                normal: {
                  color: this.currentColor
                }
              }
            }]
          }
        ]
      }
      return option
    }
  }
}
</script>
<style scoped lang="less">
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
</style>
