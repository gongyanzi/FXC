<template>
  <div ref="wrapper" class="load-rate-wrapper">
    <div class="transformerGauge-box">
      <div id="transformerGauge" :style="{ width: '100%' }"></div>
    </div>
    <div class="desc">
      <div class="capacity_power">
        <div class="data-item">
          <span class="left-img"
          ><img :src="$loadImg('/center/edrl.svg')" alt=""/>日平均负荷</span
          >
          <div>{{ $formatUiValue(averageDailyLoad) }}kW</div>
        </div>
        <div class="data-item">
          <span class="left-img"
          >
            <svg-icon icon-class="szgl" class-name="left-img-spec"></svg-icon>日最高负荷</span
          >
          <div>{{ $formatUiValue(maximumDailyLoad) }}kW</div>
        </div>
      </div>
      <!-- <div class="line"></div>
      <div class="capacity_power">
        <div class="data-item-spec">
          <span class="left-img"><img :src="$loadImg('/center/ycdy.svg')" alt="">一次电压</span>{{ $formatUiValue(primaryVoltage) }}
        </div>
        <div class="data-item-spec">
          <span class="left-img"><img :src="$loadImg('/center/ycdy.svg')" alt="">二次电压</span>{{ $formatUiValue(secondaryVoltage) }}
        </div>
      </div> -->
    </div>
  </div>
</template>

<script>
import {orderBy} from "lodash"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"

export default {
  name: "roomLoadRate",
  data() {
    return {
      chart: undefined,
      rate: 0,
      currentColor: "#00D8C3",
      colorInterval: [100],
      colorStrList: ["#00D8C3"],
      colorList: [],
      loadRate: "",
      averageDailyLoad: "",
      maximumDailyLoad: ""
    }
  },
  inject: ["domain"],
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getThemeColor"])
  },
  mounted() {
    this.chart = this.$echarts.init(document.getElementById("transformerGauge"))
    this.loadData()
    this.thresholdList()
    this.getLoadRate()
  },
  props: {
    // loadRate: [String, Number],
    // averageDailyLoad: String,
    // maximumDailyLoad: String
  },
  watch: {
    "domain.code"() {
      this.thresholdList()
      this.initColor()
      this.getLoadRate()
    },
    loadRate() {
      this.drawChart()
      this.initColor()
    },
    getThemeColor() {
      this.$nextTick(this.drawChart())
      
    },
    colorList: {
      deep: true,
      handler(){
        this.initColor()
      }
    }
  },
  methods: {
    getLoadRate(){
      http(api.loadRate, {domainCode: this.domain.code}).then(res=>{
        this.loadRate = (res.LOAD_RATE_VALUE).toFixed(2)
        this.averageDailyLoad = (res.AVERAGE_VALUE).toFixed(2)
        this.maximumDailyLoad = (res.MAX_VALUE).toFixed(2)
      })
    },
    thresholdList(){
      let params = {
        domainCode: this.domain.code,
        searchType: this.domain.type == "D06" ? 2 : 1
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
      let loadRate = Number(this.loadRate)
      if(this.colorList?.length){
        if( loadRate <= this.colorList[0].up && loadRate >= this.colorList[0].down ){
          this.currentColor = this.colorList[0].colorStr
        }else if(loadRate <= this.colorList[1]?.up && loadRate >= this.colorList[1]?.down){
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

      let data = [{
        name: "负荷率",
        value: this.loadRate,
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
          center: ["50%", "52%"],
          radius: 120
        },
        //
        series: [...seriesData,
          {
            type: "gauge",
            center: ["50%", "52%"],
            radius: "97%",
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
              fontSize: 14,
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
            radius: "42%",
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
            radius: "40%", // 半径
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
                return this.loadRate || "--"
              },
              offsetCenter: [-5, "70%"],
              textStyle: {
                color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                fontSize: 12,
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

      // const rate = this.loadRate
      // const themeColorAlpha100Per = document.documentElement.style.getPropertyValue("--themeColorAlpha100Per")
      // const themeColorAlpha10Per = document.documentElement.style.getPropertyValue("--themeColorAlpha10Per")
      // const themeColorAlpha20Per = document.documentElement.style.getPropertyValue("--themeColorAlpha20Per")
      // const themeColorAlpha5Per = document.documentElement.style.getPropertyValue("--themeColorAlpha5Per")
      // return {
      //   series: [
      //     {
      //       type: "gauge",
      //       center: ["50%", "50%"],
      //       startAngle: 270,
      //       endAngle: -90,
      //       min: 0,
      //       max: 100,
      //       splitNumber: 100,
      //       itemStyle: {
      //         normal: {
      //           color: {
      //             type: "linear",
      //             x: 0,
      //             y: 0,
      //             x2: 0,
      //             y2: 1,
      //             colorStops: [
      //               {
      //                 offset: 0,
      //                 color: themeColorAlpha100Per // 0% 处的颜色
      //               },
      //               {
      //                 offset: 1,
      //                 color: themeColorAlpha10Per // 100% 处的颜色
      //               }
      //             ],
      //             global: false // 缺省为 false
      //           },
      //           shadowColor: "#333",  // 阴影颜色
      //           shadowBlur: 0,
      //           label: {
      //             show: false
      //           },
      //           labelLine: {
      //             show: false
      //           }
      //         }
      //       },
      //       progress: {
      //         show: true,
      //         width: 20
      //       },
      //       pointer: {
      //         show: false
      //       },
      //       axisLine: {
      //         lineStyle: {
      //           width: 20,
      //           color: [[1, {
      //             type: "linear",
      //             x: 0,
      //             y: 0,
      //             x2: 0,
      //             y2: 1,
      //             colorStops: [
      //               {
      //                 offset: 0,
      //                 color: themeColorAlpha20Per // 0% 处的颜色
      //               },
      //               {
      //                 offset: 0,
      //                 color: themeColorAlpha10Per // 0% 处的颜色
      //               },
      //               {
      //                 offset: 1,
      //                 color: "rgba(0, 216, 195, 0)" // 100% 处的颜色
      //               }
      //             ],
      //             global: false // 缺省为 false
      //           }]]
      //         }
      //       },
      //       axisTick: {
      //         distance: -28,
      //         splitNumber: 5,
      //         lineStyle: {
      //           width: 1,
      //           color: themeColorAlpha5Per
      //         }
      //       },
      //       splitLine: {
      //         show: false

      //       },
      //       axisLabel: {
      //         show: false,
      //         distance: -20,
      //         color: "#999",
      //         fontSize: 20
      //       },
      //       anchor: {
      //         show: false
      //       },
      //       title: {
      //         show: true,
      //         offsetCenter: [0, "25%"],
      //         fontSize: 12,
      //         color: document.documentElement.style.getPropertyValue("--fontColorTitle")
      //       },
      //       detail: {
      //         valueAnimation: true,
      //         width: "60%",
      //         lineHeight: 40,
      //         borderRadius: 8,
      //         offsetCenter: [0, "-10%"],
      //         fontSize: 18,
      //         fontWeight: "bolder",
      //         formatter: function () {
      //           return "{value|" + (rate >= 0 && !isNull(rate) ? rate : "--") + "}{unit|%}"
      //         },
      //         color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
      //         rich: {
      //           value: {
      //             fontSize: 15,
      //             fontWeight: "bold",
      //             color: document.documentElement.style.getPropertyValue("--fontColorTitle")
      //           },
      //           unit: {
      //             fontSize: 14,
      //             color: document.documentElement.style.getPropertyValue("--fontColorTitle")
      //           }
      //         }
      //       },
      //       data: [
      //         {
      //           value: rate,
      //           name: "负荷率"
      //         }
      //       ]
      //     },
      //     {
      //       type: "gauge",
      //       center: ["50%", "50%"],
      //       startAngle: 270,
      //       endAngle: -90,
      //       min: 0,
      //       max: 100,
      //       itemStyle: {
      //         normal: {
      //           color: {
      //             type: "linear",
      //             x: 0,
      //             y: 0,
      //             x2: 0,
      //             y2: 1,
      //             colorStops: [
      //               {
      //                 offset: 0,
      //                 color: themeColorAlpha100Per // 0% 处的颜色
      //               },
      //               {
      //                 offset: 1,
      //                 color: themeColorAlpha10Per // 100% 处的颜色
      //               }
      //             ],
      //             global: false // 缺省为 false
      //           },
      //           shadowColor: "#333",  // 阴影颜色
      //           shadowBlur: 0,
      //           label: {
      //             show: false
      //           },
      //           labelLine: {
      //             show: false
      //           }
      //         }
      //       },
      //       progress: {
      //         show: true,
      //         width: 2
      //       },
      //       pointer: {
      //         show: false
      //       },
      //       axisLine: {
      //         show: false
      //       },
      //       axisTick: {
      //         show: false
      //       },
      //       splitLine: {
      //         show: false
      //       },
      //       axisLabel: {
      //         show: false
      //       },
      //       detail: {
      //         show: false
      //       },
      //       data: [
      //         {
      //           value: rate
      //         }
      //       ]
      //     }
      //   ]
      // }
    }
  }
}
</script>

<style lang="less" scoped>
.load-rate-panel {
  display: flex;
}

.load-rate-wrapper {
  width: 100%;
  margin: 0 auto;
  display: flex;
  height: 100%;
  justify-content: center;
  background: var(--backgroundotherTransparent90);
}

.transformerGauge-box {
  // width: 100%;
  display: flex;
  flex: 1;
  justify-content: center;
}

.desc {
  flex-shrink: 0;
  height: fit-content;
  margin-bottom: 10px;
}

.line {
  width: calc(100% - 20px);
  margin: 10px 10px;
  height: 1px;
  background: #e6e6e6;
}

.capacity_power {
  display: flex;
  flex-direction: column;
  // padding: 10px 20px 30px 20px;
  justify-content: space-between;
  justify-content: center;

  .data-item {
    margin: 10px 50px 0px 10px;
    font-size: 14px;
    padding-top: 2px;
    color: var(--fontColorTitle);
    // background: var(--background1stLvContainer);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    border-radius: 4px;

    & + .data-item{
      margin-top: 10px;
    }

    &-spec {
      margin: 0px 10px;
      font-size: 14px;
      padding: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--fontColorTitle);
      background: var(--background1stLvContainer);
      border-radius: 4px;
    }
  }

  .left-img {
    display: flex;
    align-items: center;
    font-size: 14px;
    color: var(--fontColorSecondary);
    padding-bottom: 5px;

    img {
      width: 16px;
      height: 16px;
      margin-right: 5px;
      margin-top: 3px;
    }

    &-spec {
      color: #1DBBEE;
      width: 16px;
      height: 16px;
      margin-right: 5px;
      margin-top: 3px;
    }
  }
}

.chart-title {
  text-align: center;
  font-size: 16px;
  color: var(--fontColorSecondary);
  font-weight: bold;
}
</style>
