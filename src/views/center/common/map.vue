<template>
  <div class="echart" style="height:100%">
    <div ref="myEchart" :style="{ width: '100%', height: '100%' }"></div>
    <div>
      <map-tooltip ref="tooltip" :station="tooltipData"/>
    </div>
  </div>
</template>

<script>
import {mapGetters, mapMutations} from "vuex"
import {loopShowTooltip} from "../js/tooltip-auto-show-vue"
import chinaJson from "../json/china.json"
import {chinaMapOutline} from "../js/Location"
import MapTooltip from "./mapTooltip"
import {isEqual, map} from "lodash"
import routerMenu from "view/center/js/routerMenu"

export default {
  mixins: [routerMenu],
  props: {
    stationMapList: Array
  },
  components: {
    MapTooltip
  },
  data() {
    return {
      points: [],
      tootipTimer: "",
      tooltipData: {},
      markerColorMap: {
        normalNum: "#00DAC2",
        faultNum: "#F93E3A",
        warningNum: "#FFEC18"
      },
      gloableMap: null
    }
  },
  mounted() {
    this.getAllStation("chinas", chinaJson)
  },
  beforeDestroy() {
    clearInterval(this.timer2)
    this.timer2 = null
    if (this.gloableMap) {
      this.gloableMap.clear() // 移除容器上的 _echarts_instance
    }
  },
  computed: {
    ...mapGetters("login", ["getStations"])
  },
  watch: {
    stationMapList(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.getAllStation()
      }
    }
  },
  methods: {
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setSites"]),
    //地图接口
    getAllStation() {
      this.points = this.stationMapList.filter(station => station.positionX && station.positionY).map((station) => {
        return {
          ...station,
          value: [station.positionX, station.positionY],
          name: station.projectName,
          stationCode: station.projectId
        }
      })
      this.drawMap()
    },
    clearMap() {
      console.log("Center:clearMap")
      if (this.gloableMap) {
        this.gloableMap.clear()
      }
    },
    drawMap() {
      console.log("Center:drawMap")
      const name = "chinas"
      if (!this.gloableMap) {
        this.$echarts.registerMap(name, chinaJson)
        this.$echarts.registerMap("chinaMapOutline", chinaMapOutline)
        this.gloableMap = this.$echarts.init(this.$refs.myEchart) //这里是为了获得容器所在位置
        window.onresize = this.gloableMap.resize
        this.gloableMap.on("dblclick", (params) => {
          if (params.data && params.data.stationCode) {
            this.goProjectHome(params.data)
          }
        })
        this.gloableMap.on("georoam", (params) => {
          let options = this.gloableMap.getOption() //获得option对象
          if (params.zoom != null && params.zoom != undefined) { //捕捉到缩放时
            if (params.componentType !== "geo") {
              // options.series[1].zoom=  options.geo[0].zoom//下层geo的缩放等级跟着上层的geo一起改变
              // options.series[0].zoom=  options.geo[0].zoom
              options.geo[0].zoom = options.series[0].zoom //下层geo的缩放等级跟着上层的geo一起改变
              options.geo[0].zoom = options.series[1].zoom
              // options.geo[0].zoom = options.series[2].zoom;
              // options.geo[0].zoom = options.series[3].zoom;
              options.geo[0].center = options.series[1].center
            } else {
              options.series[0].zoom = options.geo[0].zoom //下层geo的缩放等级跟着上层的geo一起改变
              options.series[1].zoom = options.geo[0].zoom
              options.series[1].center = options.geo[0].center
              const [x, y] = options.geo[0].center
              options.series[0].center = [x, y + 1.2]
            }

            // options.geo[0].center = options.series[1].center;
            // options.series[0].zoom=  options.geo[0].zoom//下层geo的缩放等级跟着上层的geo一起改变
            // // options.series[0].center=options.geo[0].center  //下层的geo的中心位置随着上层geo一起改变
            // options.series[0].zoom= options.series[1].zoom;
            // // // options.series[0].center = options.series[1].center;
            // // options.series[1].zoom=  options.geo[0].zoom//下层geo的缩放等级跟着上层的geo一起改变
            // // // options.series[1].center=options.geo[0].center  //下层的geo的中心位置随着上层geo一起改变
            // options.series[1].zoom= options.series[0].zoom;
            // options.series[1].center = options.series[0].center;
          } else { //捕捉到拖曳时
            // options.geo[0].center = options.series[0].center; //下层的geo的中心位置随着上层geo一起改变
            // options.geo[0].center = options.series[1].center;
            // options.series[0].center=options.geo[0].center;
            // options.series[1].center=options.geo[0].center
          }
          this.gloableMap.setOption(options, true) //设置option
        })

      }
      let option = { // 进行相关配置\
        tooltip: {
          trigger: "item",
          show: true,
          borderColor: "RGBA(0,0,0,0)",
          enterable: true,
          backgroundColor: "transparent",
          extraCssText: "z-index: 10",
          padding: 0
        }, // 鼠标移到图里面的浮动提示框
        geo: {
          name: name,
          map: "chinas",
          zoom: 1,
          top: 0,
          roam: "scale",
          aspectScale: 1, //长宽比
          layoutCenter: ["50%", "50%"],
          center: [104.29, 35.8],
          silent: true,
          scaleLimit: {
            min: 0.5,
            max: 3
          },
          z: 2,
          zlevel: 2,
          itemStyle: {
            emphasis: {
              disabled: true
            },
            normal: {
              areaColor: {
                type: "linear",
                x: 0,
                y: 1,
                x2: 1,
                y2: 1,
                colorStops: [{
                  offset: 0, color: "rgba(0, 0, 0, 0.1)" // 0% 处的颜色
                },
                {
                  offset: 0.5, color: "rgba(0, 255, 231, 0.1)" // 100% 处的颜色
                }, {
                  offset: 1, color: "rgba(0, 255, 231, 0.1)" // 100% 处的颜色
                }],
                global: false // 缺省为 false
              },
              opacity: 1,
              borderColor: "rgba(0, 255, 231, 0.5)",
              borderWidth: 0.5
            }
          },
          label: {
            show: false,
            normal: {
              show: false
            }
          },
          emphasis: {
            disabled: true
          },
          select: {
            disabled: true
          }
        },
        series: [
          {
            type: "map",
            aspectScale: 1, //长宽比
            layoutCenter: ["50%", "52%"],
            center: [104.29, 37],
            top: 0,
            zoom: 1,
            scaleLimit: {
              min: 0.5,
              max: 3
            },
            coordinateSystem: "geo",
            tooltip: {
              show: false
            },
            label: {
              normal: {
                show: false
              }
            },
            emphasis: {
              show: false,
              disabled: true
            },
            select: {
              disabled: true
            },
            itemStyle: {
              normal: {
                areaColor: {
                  image: "./bgMAP.jpg",
                  repeat: "repeat"
                },
                shadowBlur: 5,
                shadowColor: "rgba(0, 255, 231, 0.5)",
                borderColor: "rgba(93, 245, 232, 1)",
                borderWidth: 1,
                shadowOffsetX: 0
              },
              emphasis: {
                disabled: true
              }
            },
            roam: "scale",
            zlevel: 0,
            map: "chinas"
          },
          {
            type: "map",
            aspectScale: 1, //长宽比
            top: 0,
            zoom: 1,
            layoutCenter: ["50%", "52%"],
            center: [104.29, 35.8],
            coordinateSystem: "geo",
            scaleLimit: {
              min: 0.5,
              max: 3
            },
            label: {
              show: false,
              normal: {
                show: false
              }
            },
            tooltip: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            select: {
              disabled: true
            },
            itemStyle: {
              normal: {
                areaColor: {
                  image: "./mapBgvein.jpg",
                  repeat: "repeat-x"
                },
                opacity: 1,
                borderColor: "rgba(157, 250, 250, 0.9)",
                shadowColor: "rgba(0, 255, 231, 0.5)",
                shadowBlur: 5,
                shadowOffsetX: 0,
                shadowOffsetY: 0,
                borderWidth: 1.5
              }

            },
            roam: "scale",
            zlevel: 0,
            map: "chinaMapOutline"
          },
          {
            type: "effectScatter",
            coordinateSystem: "geo",
            rippleEffect: {
              period: 10,
              number: 3,
              scale: 5,
              brushType: "stroke"
            },
            index: 3,
            zlevel: 9,
            tooltip: {
              show: true,
              padding: 0,
              position: (point, params, dom) => {
                const mapWidth = this.$refs.myEchart.clientWidth
                const padding = 30
                const left = padding
                const right = mapWidth - padding - dom.clientWidth
                const originX = point[0] - (dom.clientWidth / 2)
                return [Math.min(Math.max(originX, left), right), Math.max(10, point[1] - dom.clientHeight) - 10]
              },
              formatter: (params) => {
                this.tooltipData = params.data
                return this.$refs.tooltip.$el
              }
            },
            symbolSize: [10, 6],
            data: this.convertEffectScatterData(this.points)
          },
          {
            type: "scatter",
            coordinateSystem: "geo",
            label: {

              show: true,
              position: "top",
              formatter(params) {
                return params?.name?.length > 15 ? (params.name.slice(0, 15) + "...") : params?.name
              },
              color: "rgba(255, 255, 255, 1)",
              fontSize: 14,
              lineHeight: 21,
              padding: [2, 14]
            },
            tooltip: {
              show: true,
              padding: 0,
              position: (point, params, dom) => {
                const mapWidth = this.$refs.myEchart.clientWidth
                const padding = 30
                const left = padding
                const right = mapWidth - padding - dom.clientWidth
                const originX = point[0] - (dom.clientWidth / 2)
                return [Math.min(Math.max(originX, left), right), Math.max(10, point[1] - dom.clientHeight) - 10]
              },
              formatter: (params) => {
                this.tooltipData = params.data
                return this.$refs.tooltip.$el
              }
            },
            symbolSize: [40, 40],
            symbolOffset: [0, -18],
            zlevel: 10,
            data: this.convertMarkerData(this.points)
          },
          {
            name: "lines",
            type: "lines",
            zlevel: 3,
            symbol: ["none", "none"],
            effect: {
              show: true,
              period: 5, //箭头指向速度，值越小速度越快
              trailLength: 0.5, //特效尾迹长度[0,1]值越大，尾迹越长重
              symbolSize: 4 //图标大小
            },
            tooltip: {
              show: false
            },
            lineStyle: {
              normal: {
                opacity: 0.1,
                curveness: -0.1, //曲线的弯曲程度
                shadowBlur: 3
              }
            },
            data: this.convertDataline(this.points)
          }
        ]
      }
      this.gloableMap.setOption(option, true)
    },
    getMapMarkerSymbol(project) {
      const marker = project.faultRecordNum ? "red" : (project.warningRecordNum ? "yellow" : "green")
      return "image://" + require(`../../../assets/white/center/map-marker-${marker}.svg`)
    },
    getMapMarkerLabelBg(project) {
      const marker = project.faultRecordNum ? "red" : (project.warningRecordNum ? "yellow" : "green")
      return require(`../../../assets/white/center/map-label-bg-${marker}.svg`)
    },
    convertEffectScatterData(data) {
      return map(data, project => ({...project, itemStyle: {color: this.getMarkerColor(project), opacity: 1}}))
    },
    convertMarkerData(data) {
      return map(data, project =>
        ({
          ...project,
          symbol: this.getMapMarkerSymbol(project),
          label: {backgroundColor: {image: this.getMapMarkerLabelBg(project)}},
          itemStyle: {opacity: 1}
        }))
    },
    convertDataline(data) {
      const coords = [data[0]?.positionX, data[0]?.positionY]
      return map(data, project => {
        const toCoord = [project.positionX, project.positionY]
        const color = this.getMarkerColor(project)
        return {
          coords: [coords, toCoord],
          lineStyle: {color, shadowColor: color}
        }
      })
    },
    getMarkerColor(project) {
      return project.faultRecordNum ? this.markerColorMap.faultNum
        : (project.warningRecordNum ? this.markerColorMap.warningNum : this.markerColorMap.normalNum)
    },
    tooltipMap(myChart, option) {
      // this.tootipTimer && this.tootipTimer.clearLoop() // this.tootipTimer 在data里定义
      // this.tootipTimer = 0
      // 调用轮播的方法
      // myChart为Echarts容器实例
      this.tootipTimer = loopShowTooltip(myChart, option, {
        interval: 3000, // 轮播间隔时间
        loopSeries: true // 是否开启轮播循环
      })
    }
  }
}
</script>

<style scoped lang="less">
@import './../less/animation.less';

.back {
  cursor: pointer;
  text-align: right;
  color: #fff;
  position: absolute;
  bottom: 25%;
  right: 25%;
  z-index: 10000;
  overflow: visible;
  border: 1.5px solid #3c8af2;
  width: 9rem;
  border-radius: 5px;
}

.back img {
}

.echart {
  overflow: visible;
}

canvas {
  overflow: visible !important;
}

/deep/ .dian {
  width: 2px;
  height: 2px;
  border-radius: 2px;
  background: #3D56FE;
}

.label-name {
  color: red !important;
}
</style>
