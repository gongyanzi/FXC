<template>
  <div class="flow scrollWarrp">
    <iw-tree-collapse class="toptit left">
      <div class="left-content">
        <selectSearchRang @search="search"/>
        <div class="lenged" v-if="filter.energyName=='电'">
          <div class="titles">
            <img :src="$loadImg('/icon/info.svg')"/>造成“线损”可能原因
          </div>
          <div>
            <div class="reason-info">
              计量装置的误差、表计错误接线、输电线路损耗、变压器损耗以及其他偷电、私拉电线等导致的损耗
            </div>
          </div>
        </div>
      </div>
    </iw-tree-collapse>
    <div class="charts" ref="container" v-loading="loading">
      <div class="btns">
        <fullscreen-button class="fullscreen-btn" @changeScreenMode="changeScreenMode" :style="fullScreenButtonStyle"/>
        <el-button size="small" class="more-filter" @click="onDownload">
          <svg-icon icon-class="export2" class-name="operIcon"/>
        </el-button>
        <el-button size="small" class="more-filter" @click="printJson">
          <svg-icon icon-class="print" class-name="operIcon"/>
        </el-button>
      </div>
      <div v-if="dataNO" ref="chartBox" class="flowChart2 scrollWarrp" v-dragscroll>
        <div ref="myChart" id="seven" class="flowChart" :key="chartHeight"
             :style="{ height: '100%', minHeight: chartHeight + 'px', width: chartWidth}"/>
      </div>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </div>
</template>
<script>
import api from "api"
import {screenshotDomToPng} from "utils/exports"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import http from "http"
import {filter, find, forEach, groupBy, includes, keys, max, orderBy, values, uniqBy} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import selectSearchRang from "./tree/selectSearchRang.vue"
import FullscreenButton from "view/homeCenter/map/fullscreenButton.vue"
import {dragscroll} from "vue-dragscroll"
import print from "print-js"

export default {
  props: {},
  components: {
    selectSearchRang,
    IwTreeCollapse,
    FullscreenButton
  },
  directives: {
    dragscroll: dragscroll
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"]),
    dataNO() {
      return !!find(this.datas, data => data?.value != "000" ? data?.value : "")
    }
  },
  data() {
    return {
      filter: {},
      colorONe2: "#FF4D5A",
      links: [],
      loading: false,
      dataTypes: [],
      datas: [],
      option: {},
      searchObj: {},
      myChart: {},
      position: [],
      dragging: false,
      chartHeight: 0,
      fullScreenButtonStyle: {},
      isFullscreen: false,
      chartWidth: "100%",
      clientWidth: 0,
      parentDomainName: {}
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    changeScreenMode(fullscreen) {
      this.isFullscreen = fullscreen
      this.calcChartWidth()
    },
    printJson() {
      print({
        printable: "seven",
        type: "html",
        targetStyles: ["*"],
        maxWidth: 1000
      })
    },
    onDownload() {
      let title = this.filter.dateList?.[0] + "-" +
          this.filter.dateList?.[1] +
          this.getStationInfo.projectName + "用" +
          this.filter?.energyName + "能流图图表"
      screenshotDomToPng(this.$refs.myChart, title, {scale: 1.5})
    },
    getEnergyFlow(res) {
      // this.dataNO = false
      this.datas = []
      this.links = []
      if (res.links[0].domainCode == "X2446584586" && this.filter.modelType == "0") {
        res.links[0].value = res.links[2].value
        res.links[2].percentage = "100%"
      }

      const energyList = res.links || []
      this.fatherDepthMap = {"-1": 0}
      let group = groupBy(energyList, "parentDomainCode")
      let fathers = Object.keys(group)
      this.calcFatherDepthMap(fathers, energyList)
      forEach(energyList, v => {
        if (v.domainCode !== this.getStationCode) {
          if (v.domainCode != "P6686312433") {
            this.links.push({
              source: v.parentDomainCode + "/" + v.parentDomainName,
              name: v.parentDomainName,
              targetName: v.domainName,
              target: v.domainCode + "/" + v.domainName,
              showValueFlag: v.showValueFlag,
              value: v.value ?? "000",
              lineStyle: {
                color: v.domainName === "线损" ? this.colorONe2 : this.colorONe
              }
            }
            )
          }

        }
        const fatherDomain = find(energyList, ["domainCode", v.domainCode]) || {}
        const depth = max(filter(energyList, ({domainCode}) => domainCode == v.domainCode)
          .map(domain => this.getDepth(this.fatherDepthMap, domain)))
        if (v.domainCode != "P6686312433") {
          this.datas.push({
            name: v.domainCode + "/" + v.domainName,
            value: v.value ?? "000",
            percentage: v.percentage && v.percentage != "0.00%" ? v.percentage : "",
            showValueFlag: v.showValueFlag,
            depth,
            label: {
              color: v.domainName === "线损" ? this.colorONe2 : this.colorONe
            },
            itemStyle: {
              color: v.domainName === "线损" ? this.colorONe2 : this.colorONe
            },
            code: v.domainCode,
            domainName: v.domainName,
            parentDomainCode: fatherDomain.parentDomainCode,
            parentDomainName: fatherDomain.parentDomainName
          })
        }
      })
      const groupLengthArr = values(groupBy(this.datas, "depth")).map(arr => arr.length)
      this.chartHeight = max(groupLengthArr) * 50
      this.datas = orderBy(this.datas, ["depth", "parentDomainName", "domainCode"], ["asc", "asc", "asc"])
      this.$nextTick(this.drawLine)
    },
    calcparentDomainName(fathers, energyList) {
      fathers.forEach(key => {
        if (key !== this.getStationCode) {
          let fatherKey = (find(energyList, ["domainCode", key]) || {}).parentDomainCode
          if (fatherKey && includes(fathers, fatherKey)) {
            if (this.parentDomainName[fatherKey] >= 0) {
              this.parentDomainName[key] = (this.parentDomainName[fatherKey] || 0) + 1
            }
          } else {
            this.parentDomainName[key] = 0
          }
        }
      })
    },
    getDepth(depthMap, domain) {
      if (!domain.parentDomainCode || domain.domainCode == this.getStationCode) {
        return 0
      }
      return (depthMap[domain.parentDomainCode] || 0) + 1
    },
    calcFatherDepthMap(fathers, energyList) {
      fathers.forEach(key => {
        if (key !== this.getStationCode) {
          let fatherKey = (find(energyList, ["domainCode", key]) || {}).parentDomainCode
          if (fatherKey && includes(fathers, fatherKey)) {
            if (this.fatherDepthMap[fatherKey] >= 0) {
              this.fatherDepthMap[key] = (this.fatherDepthMap[fatherKey] || 0) + 1
            }
          } else {
            this.fatherDepthMap[key] = 0
          }
        }
      })
    },
    getEnergyFlowNew(res) {
      this.datas = []
      this.links = []
      res.list[0].parentDomainCode = null
      res.list = orderBy(res.list, "level")
      const energyList = uniqBy(res.list, "domainCode") || []
      this.fatherDepthMap = {"-1": 0}
      let group = groupBy(energyList, "parentDomainCode")
      let fathers = Object.keys(group)
      // console.log( "group", group, "fathers", fathers, "energyList", energyList)
      this.calcFatherDepthMap(fathers, energyList)
      // console.log( "fatherDepthMap", this.fatherDepthMap)
      forEach(res.list, v => {
        if (v.domainCode !== this.getStationCode) {
          if (v.domainCode != "P6686312433") {
            this.links.push({
              source: v.parentDomainCode + "/" + v.parentDomainName,
              name: v.parentDomainName,
              targetName: v.domainName,
              target: v.domainCode + "/" + v.domainName,
              showValueFlag: v.showValueFlag,
              value: v.value ?? "000",
              lineStyle: {
                color: v.domainName === "线损" ? this.colorONe2 : this.colorONe
              }
            }
            )
          }
        }
      })
      forEach(energyList, v => {
        // const depth = max(filter(energyList, ({domainCode}) => domainCode == v.domainCode)
        //   .map(domain => this.getDepth(this.fatherDepthMap, domain)))
        if (v.domainCode != "P6686312433") {
          this.datas.push({
            name: v.domainCode + "/" + v.domainName,
            value: v.value ?? "000",
            percentage: v.percentage && v.percentage != "0.00%" ? v.percentage : "",
            showValueFlag: v.showValueFlag,
            depth: v.level - 1,
            itemStyle: {
              color: v.domainName === "线损" ? this.colorONe2 : this.colorONe
            }
          })
        }
      })
      const groupLengthArr = values(groupBy(this.datas, "depth")).map(arr => arr.length)
      this.chartHeight = max(groupLengthArr) * 50
      this.datas = orderBy(this.datas, ["depth", "parentDomainName", "domainCode"], ["asc", "asc", "asc"])
      this.$nextTick(this.drawLine)
    },
    search(searchObj) {
      this.loading = true
      if (searchObj?.energyId) {
        this.filter = searchObj
        const isArea = this.filter.modelType == "0" ? true : false
        let apiUrl = isArea ? api.direct : api.stage
        this.cancelRequest(apiUrl.url)
        this.dataTypes = searchObj.dataTypes
        let obj = {
          projectId: this.getStationCode,
          ...searchObj,
          startTime: this.filter.dateList[0] + " 00:00:00",
          endTime: this.filter.dateList[1] + " 23:59:59"
        }
        http(apiUrl, obj).then((res) => {
          this.loading = false
          this.$nextTick(() => {
            isArea ? this.getEnergyFlow(res) : this.getEnergyFlowNew(res)
          })

        }).catch(() => {
          this.datas = []
          this.links = []
        }).finally(()=>{
          this.loading = false
        })
      }else if(searchObj?.hasError){
        this.loading = false
      }
    },
    calcChartWidth() {
      const layer = keys(groupBy(this?.datas, "depth"))?.length
      const actualWidth = this.$refs.myChart?.clientWidth < this.clientWidth ? this.$refs.myChart?.clientWidth : this.clientWidth
      this.chartWidth =  this.isFullscreen
        ? document?.body?.clientWidth + "px"
        : ((layer <= 5) ? "100%" : (actualWidth / 5 * layer + "px"))
    },
    drawLine() {
      if (!this.dataNO) {
        return
      }
      let that = this
      // 0 数值  1占比  2数值占比
      // 绘制图表
      that.option = {
        backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
        grid: {
          left: 40,
          right: 40,
          bottom: 40,
          top: 40,
          containLabel: true
        },
        series: [
          {
            nodeGap: 40,
            nodeAlign: "left",
            type: "sankey",
            left: 40.0,
            top: 20,
            right: 200.0,
            bottom: 90,
            label: {
              color: document.documentElement.style.getPropertyValue("--fontColorTitle"),
              formatter: (e) => {
                let isFlag = e.data.showValueFlag == 1 && (e.data.value == 0 || e.data.value == "000")
                let a = e.name.split("/")[1]
                let b = that.dataTypes.length == 2 ? (e.value == "000" ? "--" : e.value) + this.filter.unit +
                    (e.data.percentage ? ", " + e.data.percentage : "") : that.dataTypes.length > 0 ?
                  that.dataTypes[0] == 0 ? (e.value == "000" ? "--" : e.value) + this.filter.unit : e.data.percentage
                  : ""
                let str = ` {a|${a}} \n {b|${isFlag ? "" : b}}`
                return str
              },
              rich: { //在rich中对两个标识进行样式修改
                a: {
                  fontSize: 14,
                  height: 10,
                  fontWeight: "bold"
                },
                b: {
                  fontSize: 12,
                  height: 18
                }
              }
            },
            lineStyle: {
              color: "source",
              curveness: 0.5
            },
            data: that.datas,
            links: that.links,
            levels: [
              {
                depth: 0,
                itemStyle: {
                  color: "#00D8C3"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 1,
                itemStyle: {
                  color: "#FF8C19"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 2,
                itemStyle: {
                  color: "#27A6FF"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 3,
                itemStyle: {
                  color: "#14CC48"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 4,
                itemStyle: {
                  color: "gold"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 5,
                itemStyle: {
                  color: "#00D8C3"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 6,
                itemStyle: {
                  color: "#FF8C19"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 7,
                itemStyle: {
                  color: "#27A6FF"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 8,
                itemStyle: {
                  color: "#14CC48"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 9,
                itemStyle: {
                  color: "gold"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 10,
                itemStyle: {
                  color: "#00D8C3"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 11,
                itemStyle: {
                  color: "#FF8C19"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 12,
                itemStyle: {
                  color: "#27A6FF"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 13,
                itemStyle: {
                  color: "#14CC48"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              },
              {
                depth: 14,
                itemStyle: {
                  color: "gold"
                },
                lineStyle: {
                  color: "source",
                  opacity: 0.2
                }
              }
            ]
          }
        ],
        tooltip: {
          trigger: "item",
          triggerOn: "mousemove",
          backgroundColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
          textStyle: {
            color: document.documentElement.style.getPropertyValue("--fontColorTitle")
          },
          borderRadius: 4,
          fontSize: 14,
          formatter: (o) => {
            if (o.dataType !== "edge") {
              return ""
            }
            return (
              o.data.name +
                "  -->  " +
                o.data.targetName +
                "：" +
                o.data.value +
                this.filter.unit
            )
          }
        }
      }
      console.log(this.option)
      this.$nextTick(() => {
        if(this.$refs.myChart){
          this.clientWidth = this.$refs.myChart.clientWidth
          if(this.$refs.myChart?.clientWidth > 0){
            this.calcChartWidth()
            this.myChart = this.$echarts.init(this.$refs.myChart)
            // 绘制图表
            this.myChart.setOption(this.option, true)
          }else{
            let timer = null
            timer = setInterval(()=>{
              if(this.$refs.myChart?.clientWidth > 0){
                clearInterval(timer)
                this.calcChartWidth()
                this.myChart = this.$echarts.init(this.$refs.myChart)
                // 绘制图表
                this.myChart.setOption(this.option, true)
              }
            }, 100)
          }
        }
        // this.myChart.on('dblclick', (params) => {
        //   this.$router.push({path: '/realTimeMonitor', query: {domainCode: params.data.code}})
        // });
      })
    },
    scaleChartOnMouseWheel() {
      window.onmousewheel = (event) => {
        if (this.myChart && this.option) {
          //容器位置，{ x, y } 为鼠标位置，{ top, bottom, left, right }容器边界位置
          let {x, y} = event, {top, bottom, left, right} = this.$refs.chartBox.getClientRects()[0]

          const chartData = this.myChart.getOption()
          //画布DOM
          let box = this.$refs.myChart

          if (x > left && x < right && y > top && y < bottom) { //判断鼠标滚动事件是否在容器内
            if (event.deltaY < 0) { //小于0，向上滚动
              box.style.height = box.clientHeight + 20 + "px"//画布高度+20
              chartData.series[0].nodeGap += 2 //桑基图节点间距+2，默认为8
            } else {
              // box.style.height = box.clientHeight - 20 + 'px'
              chartData.series[0].nodeGap = chartData.series[0].nodeGap < 10 ? 8 : chartData.series[0].nodeGap - 2
            }
            //画布高度小于容器高度后，节点间距不再缩小
            if (box.style.height.split("px")[0] - this.$refs.chartBox.style.maxHeight.split("px")[0] <= 0) {
              chartData.series[0].nodeGap = 8
            }
            this.myChart.setOption(chartData)
            this.myChart.resize()
          }
        }
      }

    }
  },
  watch: {
    getTheme() {
      this.drawLine()
    },
    chartWidth() {
      this.$nextTick(() => {
        this.myChart?.resize?.()
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../assets/less/comLess/energyLess.less';

.left {
  width: 340px;
  margin-right: 16px;
  flex-shrink: 0;

  .left-content {
    width: 100%;
    height: 100%;
    border-right: 1px solid var(--border);
  }
}

.flow {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  overflow: hidden;
}

.btns {
  display: flex;
  justify-content: flex-end;
  margin: 16px;

  .fullscreen-btn {
    width: 32px;
    height: 32px;
    border: 1px solid var(--border);
    border-radius: 4px;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0;

    /deep/ .icon {
      width: 14px;
      height: 14px;
    }
  }

  .fullscreen-btn:hover {
    background: var(--themeColorAlpha10Per);
    color: var(--themeColor);

  }

  .more-filter {
    width: 32px;
    height: 32px;
    text-align: center;
    cursor: pointer;
  }

  .operIcon {
    width: 14px;
    height: 14px;
  }
}

.lenged {
  position: absolute;
  bottom: 16px;
  left: 16px;
  right: 16px;
  background: var(--background2ndLvContainer) !important;
  padding: 16px;
  border-radius: 4px;

  .titles {
    color: var(--fontColorRegular);
    font-size: 14px;
    font-weight: bold;
    line-height: 16px;
    display: flex;
    align-items: center;

    img {
      width: 20px;
      object-fit: contain;
      margin-right: 8px;
    }
  }

  .reason-info {
    font-size: 14px;
    font-weight: 400;
    color: var(--fontColorRegular);
    line-height: 24px;
    margin-top: 16px;
  }
}

.times {
  position: absolute;
  top: 20px;
  left: 20px;
}

.toptit {
  display: flex;
  justify-content: space-between;
  height: 100%;
  position: relative;

  .tit {
    font-size: 1.6rem;
    font-weight: bold;
  }
}

.flowChart2 {
  width: calc(100% - 10px);
  height: 100%;
  overflow-y: auto;
  // overflow-x: hidden;
  flex: 1;
}

.flowChart {
  width: 100%;
  height: calc(100% - 53px);
}

.charts {
  width: 100%;
  background: var(--background1stLvContainer);
  margin: 16px 16px 16px 0;
  border-radius: 8px;
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.nodata {
  height: 100%;
  line-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  color: #778ca2;
  margin: 0 auto;
}

.lengds {
  margin: 10px 10px 0 20px;
  line-height: 1.4rem;
  height: 1.4rem;

  .modeOne {
    font-size: 1.4rem;
    color: #778ca2;

    margin-right: 20px;
    display: inline-flex;

    > div {
      display: inline-block;
    }
  }

  .green {
    width: 1.4rem;
    height: 1.4rem;
    background: #00d8c3;
    margin-right: 5px;
  }

  .red {
    width: 1.4rem;
    height: 1.4rem;
    background: red;
    margin-right: 5px;
  }

  .orgin {
    width: 1.4rem;
    height: 1.4rem;
    margin-right: 5px;
  }
}

.el-icon-warning {
  color: var(--themeColor);
  font-size: 16px;
  margin-right: 5px;
}
</style>
