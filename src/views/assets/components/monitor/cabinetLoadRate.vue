<template>
  <div ref="wrapper" class="load-rate-wrapper">
    <div :id="'chartBox'+refName" class="transformerGauge-box">
      <div :id="refName" :style="{ width: '100%' }"></div>
    </div>
    <div class="desc">
      <div class="capacity_power">
        <div class="data-item">
          <span class="left-img"
          ><img :src="$loadImg('/center/edrl.svg')" alt=""/>日平均有功</span
          >
          <div>{{ $formatUiValue(averageDailyLoad) }}Hz</div>
        </div>
        <div class="data-item">
          <span class="left-img"
          >
            <svg-icon icon-class="szgl" class-name="left-img-spec"></svg-icon>日最高有功</span
          >
          <div>{{ $formatUiValue(maximumDailyLoad) }}Hz</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import http from "http"
import api from "api"

export default {
  name: "cabinetLoadRate",
  data() {
    return {
      chart: undefined,
      rate: 0,
      currentColor: "#00D8C3",
      colorInterval: [100],
      colorStrList: ["#00D8C3"],
      colorList: []
    }
  },
  inject: ["domain"],
  computed: {
    ...mapGetters("login", ["getStationCode", "getcollapse"]),
    ...mapGetters("theme", ["getThemeColor"])
  },
  mounted() {
    // this.chart = this.$echarts.init(this.$refs[this.refName])
    // this.thresholdList()
    setTimeout(() => {
      //渲染画布方法
      this.chart = this.$echarts.init(document.getElementById(this.refName))
      this.loadData()
      //画布自适应代码
      const resizeOb = new ResizeObserver(() => this.chart.resize())
      resizeOb.observe(document.getElementById(this.refName))
    })
  },
  props: {
    refName: String,
    loadRate: [String, Number],
    averageDailyLoad: [String, Number],
    maximumDailyLoad: [String, Number]
  },
  watch: {
    getcollapse() {
      // nextTick(()=>{
      console.log(this.refName)
      // this.$echarts.init(document.getElementById(this.refName)).resize()
      // invoke(this.chart, "resize")
      // this.drawChart()
      // })
    },
    "domain.code"() {
      // this.thresholdList()
      this.loadData()
      // this.getLoadRate()
    },
    loadRate() {
      this.drawChart()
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
      // http(api.loadRate, {domainCode: this.domain.code}).then(res=>{
      //   this.loadRate = res
      // })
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
      let element = document.getElementById("chartBox" + this.refName)
      let style = window.getComputedStyle(element)
      console.log(style.width, style.height)
      let {clientWidth: width, clientHeight: height} = document.getElementById(this.refName)
      let {clientWidth: width1, clientHeight: height1} = document.getElementById("chartBox" + this.refName)
      console.log(width, height, width1, height1)
      this.chart?.clear()
      this.chart?.setOption(this.getOptionNew())
    },
    initColor(){
      let loadRate = Number(this.loadRate)
      console.log(this.colorList.length, loadRate)
      if(this.colorList.length){
        if( loadRate <= this.colorList[0].up && loadRate >= this.colorList[0].down ){
          this.currentColor = this.colorList[0].colorStr
        }else if(loadRate <= this.colorList[1]?.up && loadRate >= this.colorList[1]?.down){
          this.currentColor = this.colorList[1]?.colorStr
        }else{
          this.currentColor = "#00D8C3"
        }
        this.colorInterval = []
        this.colorStrList = []
        this.colorList.map( item => {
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
        
        this.currentColor = "#00D8C3"
        this.colorStrList = ["#00D8C3"]
        this.colorInterval = [100]
      }
      this.loadData()

    },
    loadData() {
      this.drawChart()
    },
    getOptionNew(){
      const data = this.loadRate ? Number(this.loadRate) : 0
      return {
        series: [
          {
            center: ["50%", "90%"],
            name: "进度条",
            type: "gauge",
            radius: "160%",
            startAngle: 180,
            endAngle: 0,
            min: 0,
            max: 100,
            splitNumber: 10,
            z: 2,
            itemStyle: {
              color: "#FD7347"
            },
            roundCap: true,
            progress: {// 进度条
              show: true,
              width: 8,
              roundCap: true,
              itemStyle: {
                color: {
                  type: "linear",
                  x: 0,
                  y: 0,
                  x1: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0, color: "rgba(57, 126, 240, 0)" // 0% 处的颜色
                  }, {
                    offset: 1, color: "rgba(57, 126, 240, 1)" // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              }
            },
            pointer: {// 仪表盘指针
              show: true,
              icon: "image://data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAYAAABQCAYAAAA6GwSiAAAACXBIWXMAABYlAAAWJQFJUiTwAAABZWlDQ1BEaXNwbGF5IFAzAAB4nHWQvUvDUBTFT6tS0DqIDh0cMolD1NIKdnFoKxRFMFQFq1OafgltfCQpUnETVyn4H1jBWXCwiFRwcXAQRAcR3Zw6KbhoeN6XVNoi3sfl/Ticc7lcwBtQGSv2AijplpFMxKS11Lrke4OHnlOqZrKooiwK/v276/PR9d5PiFlNu3YQ2U9cl84ul3aeAlN//V3Vn8maGv3f1EGNGRbgkYmVbYsJ3iUeMWgp4qrgvMvHgtMunzuelWSc+JZY0gpqhrhJLKc79HwHl4plrbWD2N6f1VeXxRzqUcxhEyYYilBRgQQF4X/8044/ji1yV2BQLo8CLMpESRETssTz0KFhEjJxCEHqkLhz634PrfvJbW3vFZhtcM4v2tpCAzidoZPV29p4BBgaAG7qTDVUR+qh9uZywPsJMJgChu8os2HmwiF3e38M6Hvh/GMM8B0CdpXzryPO7RqFn4Er/QfBIQM2AAACbUlEQVR4AYVU7Y3bMAwlKR2QPwW6U2foHh2iA7RdowPcOs4EJ6PAIUBj8R5JWZLjAOc4jkPqPT5+SPzt51qJmUiVFU+84SYSfFdVtfewxFXMUZgnU3cEdvfEEjzFaHYqGNqbksC3dAIIcITyIhO7hs3EVVANY18DFpOr18mong9DlTaKvnjKowliVxUalDJeV2LaJUcasAmLvHX+hjCbUK09654HbJkeIhtEBTcLL1OGTpWIr7JtW4vIhyTzXga2HjUuBNIskt7cuKOwpm7bNefEa7TUWttU5Ww31InZaW8T1Jovcbl7D7Vrk7wh+Pa/pJy6IHPLnZZMF1+sHha3NKzLTSbUpYa6l0vDf//1r7qx1fbvjy/iCIF2H0YauYfDiOeWU4woYnCxcRFAEa90B/6Hg71X5UA1Wi9TDB5dws9EhWaBm5I4elClMet6aFRQuWCuOjsSXz2CGl3MQFBhujFMDtE2sV1uayHvzcpRA888glBdR0myvNlkCI88cntwbSSaYi/lJr8kK5T1RHWdHNjrvsPYCzrkJjpdLY9WxP07aqWLStSp1rQMVZjHTWMD7Tum/dwRVKxLe0V2R15yUtufcKUyOfaqK22XbTgumLy6hfelLYzO325tSuz9Ug4J/Xl9r79f34+t9Rji99mRmdv0nBC6TPM7HCJ8OKC6oxfyhIg+lDMiSZm5JsSRaxx9dg7yU4SuQfeAmM6AByppkp/kseChJ4RkwXFRz7WKqZAnZSeMZn0SA9UtOAbPCBvTab+P4D6/NSb9gMA5uGSWM8KuOz5PHfM18sABSXZAfoY4OG74nKhAUy5f6fPrA9mB9uq90qS2AAAAAElFTkSuQmCC",
              width: 4,
              length: 20,
              offsetCenter: [0, -57.5]
            },
            axisLine: {// 仪表盘轴线
              show: true,
              roundCap: true,
              lineStyle: {
                color: [[1, document.documentElement.style.getPropertyValue("--border")]],
                width: 8
              }
            },
            axisTick: {// 刻度
              show: false
            },
            splitLine: {// 分割线
              show: false
            },
            axisLabel: {// 刻度标签
              show: false
            },
            anchor: {
              show: false
            },
            detail: {
              show: true,
              formatter: () => {
                return data + "%" || "--"
              },
              offsetCenter: ["0%", "-30%"],
              textStyle: {
                color: "#333333",
                fontSize: this.loadRate && this.loadRate.length > 3 ? 12 : 14,
                fontWeight: 600
              }
            },
            emphasis: {
              disabled: true
            },
            data: [data]
          },
          {
            center: ["50%", "90%"],
            name: "进度条阴影",
            type: "gauge",
            radius: "126%",
            startAngle: 180,
            endAngle: 0,
            min: 0,
            max: 100,
            splitNumber: 10,
            z: 1,
            progress: {
              show: true,
              width: 100,
              itemStyle: {
                color: {
                  type: "linear",
                  x: 0,
                  y: 0,
                  x1: 1,
                  y2: 0,
                  colorStops: [{
                    offset: 0, color: "rgba(57, 126, 240, 0.01)" // 0% 处的颜色
                  }, {
                    offset: 0.5, color: "rgba(57, 126, 240, .2)"
                  }, {
                    offset: 1, color: "rgba(57, 126, 240, 0.01)" // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              }
            },
            axisLine: {
              show: false
            },
            axisLabel: {
              show: false
            },
            axisTick: {
              show: false
            },
            pointer: {// 仪表盘指针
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
            emphasis: {
              disabled: true
            },
            data: [
              {
                value: 100,
                name: "负荷率",
                title: {
                  offsetCenter: ["0", "-14%"],
                  color: "#829199",
                  fontSize: "14"
                }
              }
            ]
          }
        ]
      }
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
  flex-direction: column;
  height: 100%;
  justify-content: center;
  background: var(--backgroundotherTransparent90);
}

.transformerGauge-box {
  width: 100%;
  display: flex;
  flex: 1;
  // justify-content: center;
}

.desc {
  flex-shrink: 0;
  height: 20px;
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
  align-items: center;

  .data-item {
    // margin: 10px 50px 0px 10px;
    font-size: 14px;
    padding-top: 2px;
    color: var(--fontColorTitle);
    // background: var(--background1stLvContainer);
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 4px;

    &+.data-item{
      margin-left: 5px;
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
    margin-right: 5px;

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
