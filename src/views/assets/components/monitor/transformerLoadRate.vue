<template>
  <div ref="wrapper" class="load-rate-wrapper">
    <div class="transformerGauge-box">
      <div id="transformerGauge" ></div>
    </div>
    <div class="desc">
      <div class="capacity_power">
        <div class="data-item">
          <span class="left-img"><img :src="$loadImg('/center/edrl.svg')" alt="">额定容量</span>
            <div class="UiValue">{{ $formatUiValue(capacity) }}</div>
        </div>
        <div class="data-item">
          <span class="left-img"> <svg-icon icon-class="szgl" class-name="left-img-spec"></svg-icon>视在功率</span>
            <div class="UiValue">{{ $formatUiValue(inspectingPower) }}</div>
        </div>
      </div>
      <!-- <div class="line"></div> -->
      <div class="capacity_power">
        <div class="data-item">
          <span class="left-img"><img :src="$loadImg('/center/ycdy.svg')" alt="">一次电压</span>
          <div class="UiValue">{{ $formatUiValue(primaryVoltage) }}</div>
        </div>
        <div class="data-item">
          <span class="left-img"><img :src="$loadImg('/center/ycdy.svg')" alt="">二次电压</span>
          <div class="UiValue">{{ $formatUiValue(secondaryVoltage) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import {orderBy} from "lodash"
export default {
  name: "transformerLoadRate",
  data() {
    return {
      chart: undefined,
      rate: 0,
      colorBg: [],
      colorValue: [],
      currentColor: "#00D8C3",
      colorInterval: [100],
      colorStrList: ["#00D8C3"]
    }
  },
  components: {
  },
  inject: ["domain"],
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"])
  },
  mounted() {
    this.chart?.clear()
    this.chart = this.$echarts.init(document.getElementById("transformerGauge"))
    this.initColor()
  },
  props: {
    loadRate: [String, Number],
    capacity: String,
    primaryVoltage: String,
    secondaryVoltage: String,
    inspectingPower: String,
    colorList: Array
  },
  watch: {
    getTheme() {
      this.drawChart()
    },
    colorList: {
      deep: true,
      handler(){
        this.initColor()
      }
    },
    loadRate() {
      this.loadData()
    },
    "domain.code"() {
      this.loadData()
    }
  },
  methods: {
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
        this.colorStrList = ["#00D8C3"]
        this.currentColor = "#00D8C3"
      }
      this.loadData()
      console.log(this.currentColor)
    },
    loadData() {
      this.drawChart()
    },
    drawChart() {
      this.chart?.clear()
      this.chart?.setOption(this.getOption())
    },
    getOption() {
      //获取data
      let data = [{
        name: "负载率",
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
          text: "负载率(%)",
          bottom: "0",
          x: "center",
          borderRadius: 15,
          padding: [7, 14],
          textStyle: {
            fontWeight: "400",
            fontSize: 14,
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
            radius: "96%",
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
              offsetCenter: [-3, "70%"],
              textStyle: {
                color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
                fontSize: this.loadRate && this.loadRate.length > 3 ? 12 : 20,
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

<style lang="less" scoped>
.load-rate-panel {
  display: flex;
  // flex-direction: column;
}

#transformerGauge {
  margin: 16px;
  width:140px;
  height:140px
}
/deep/.breaker-top-panel{
  width:100%
}
.load-rate-wrapper {
  flex: 1;
  display: flex;
  // flex-direction: column;
  height: 100%;
  justify-content: center;
  background: var(--background2ndLvContainer);
  // width: 192px;
  // background: var(--background2ndLvContainer);
  border: 1px solid var(--border);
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
}

.line {
  width: calc(100% - 20px);
  margin: 10px 10px;
  height: 1px;
  background: #e6e6e6;
}

.capacity_power {
  display: flex;
  // padding: 10px 20px 30px 20px;
  justify-content: space-between;
  overflow: hidden;
  background-color: var(--background1stLvContainer);
  border: 1px solid var(--border);
  margin:0 12px 12px;
  border-radius: 4px;
  padding: 3px 12px;

  .data-item {
    font-size: 14px;
    color: var(--fontColorTitle);
    display: flex;
    align-items: left;
    flex-direction: column;
    max-width: 50%;

    .value{
      width: 58px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .UiValue{
      margin-left: 22px;
      max-width: 100%;
      overflow:hidden;
      margin-top: 4px;
      text-overflow:ellipsis;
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
    white-space: nowrap;

    img {
      width: 16px;
      height: 16px;
      margin-right: 5px;
      margin-top: 3px;
    }

    &-spec {
      color: var(--decideButton);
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
