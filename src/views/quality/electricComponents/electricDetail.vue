<template>
  <div v-if="monitorType == '0'" class="contents scrollWarrp"
    :style="{overflow: detailType == '0' ? 'auto' : 'hidden'}">
    <div v-if="detailType == '0'" class="content">
      <div class="step">
        <div class="stepTitle">
          <svg-icon icon-class="chart" class-name="icon"/>
          运行信息
        </div>
        <div class="stepRow">
          <div class="stepRowList">
            <svg-icon icon-class="address" class-name="icon"/>
            所在区域<span>{{ detailRow.breakerName }}</span>
          </div>
          <div class="stepRowList">
            <svg-icon icon-class="device" class-name="icon"/>
            监测设备
            <span>
              {{ detailData.monitoringEquipment ? detailData.monitoringEquipment : "--" }}
            </span>
          </div>
          <div class="stepRowList">
            <svg-icon icon-class="electricity" class-name="icon"/>
            标称电压<span>{{ detailData.nominalVoltage }}</span>
          </div>
        </div>
        <div class="infoBox">
          <div class="infoTable">
            <div class="titleBox">
              <div class="title" v-for="(item, index) in tableHeaderList" :key="index">{{ item }}</div>
            </div>
            <div v-for="(item, index) in detailData.infoList" :key="index" class="row">
              <div class="list">{{ item.parameter }}</div>
              <div class="list">{{ item.validValue }}</div>
              <div class="list">{{ item.deviation }}</div>
              <div class="list">{{ item.threePhaseUnbalance }}</div>
              <div class="list">{{ item.totalHarmonicContent }}</div>
              <div class="list">{{ item.oddWaveContent }}</div>
              <div class="list">{{ item.sag }}</div>
              <div class="list">{{ item.voltageShortInterruption }}</div>
            </div>
            <!-- <div class="row">
              <div class="list" v-for="item in 8" :key="item">
                <div class="itemDiv" v-if="item == 1">国际</div>
                <div class="itemDiv" v-if="item == 7 || item == 8">
                  <span>残余电压</span>
                  <span>0.1pu-0.9pu</span>
                  <span>残余电压</span>
                  <span>0.1pu-0.9pu</span>
                </div>
                <div class="itemDiv" v-if="item == 3">+10%</div>
              </div>
            </div> -->
          </div>
          <div class="frequency">
            <div class="frequencyTitle">频率</div>
            <div class="roundBox" ref="chartsRound"></div>
            <div class="characterShadow"></div>
            <div class="character">
              <div class="characterList">
                <!-- <div class="characterTop">{{ detailData.frequency }}</div> -->
                <div class="characterTop">--</div>
                <div class="characterBot">
                  <div class="dot"></div>
                  频率
                </div>
              </div>
              <div class="characterList">
                <!-- <div class="characterTop">{{ detailData.frequencyDeviation }}</div> -->
                <div class="characterTop">--</div>
                <div class="characterBot">
                  <div class="dot"></div>
                  频率偏差
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="step">
        <div class="stepTitle">
          <svg-icon icon-class="chart" class-name="icon"/>
          评估意见
        </div>
        <div class="estimateTable">
          <el-table :data="detailData.reasonList" style="width: 100%;">
            <el-table-column prop="oamCategory" label="发生问题" width="180">
            </el-table-column>
            <el-table-column prop="reason" label="发生原因" width="180">
            </el-table-column>
            <el-table-column label="处理意见">
              <template slot-scope="scope">
                <el-collapse>
                  <el-collapse-item >
                    <template slot="title">
                      <div class="collapseText-box" @click="showCollapse(scope.row,scope.$index)">
                        <div class="collapseText-box-item">
                          <div v-for="(item, index) in getOpinion(scope.row.guidanceList)" :key="index"
                            class="collapseText">
                            {{ index + 1 }}. {{ item.content }}
                          </div>
                        </div>
                        <span class="collapseText-box-right">
                          <svg-icon icon-class="ecollpase" :class-name="getNodeClass(scope.row)"></svg-icon>
                        </span>
                      </div>
                    </template>
                    <div class="collapseText-box">
                      <div class="collapseText-box-item">
                        <div v-for="(item, index) in getMoreOpinion(scope.row.guidanceList)" :key="index"
                          class="collapseText">
                          {{ index + getOpinion(scope.row.guidanceList).length + 1 }}. {{ item.content }}
                        </div>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <div v-if="detailType == '1'" class="content">
      <div class="chartsTop">
        <div class="chartsTopItem">
          <!-- <el-radio v-model="chartRadio" label="1" class="chartsBtn">偏差</el-radio>
          <el-radio v-model="chartRadio" label="2" class="chartsBtn">有效值</el-radio> -->
        </div>
        <div class="chartsTopItem">
          <el-tabs v-model="chartType" class="chartsTab">
            <el-tab-pane label="电压偏差" name="0"></el-tab-pane>
            <el-tab-pane label="三相不平衡" name="1"></el-tab-pane>
            <el-tab-pane label="频率偏差" name="2"></el-tab-pane>
            <el-tab-pane label="谐波" name="3"></el-tab-pane>
          </el-tabs>
          <div v-if="showData" class="download" @click="onDownload">
            <img :src="$loadImg('/electric/download2.png')"/>
          </div>
        </div>
      </div>
      <div v-if="chartType == 2" class="devInterValue"><span>频率偏差国际值≤±0.2</span></div>
      <div class="chartsBox">
        <div class="chartsContent">
          <div class="charts" id="chart" ref="chartsLine" v-show="showData"></div>
          <div class="charts nodata" v-show="!showData">暂无数据</div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="contents scrollWarrp">
    <div class="content">
      <div class="step stepBorder">
        <div class="stepTitle">
          <svg-icon icon-class="event" class-name="icon"/>
          报警信息<span class="deviation">{{ detailData.eventType }}</span>
        </div>
        <div class="stepEvent">
          <div class="stepEventList">
            <span class="title">监测回路</span><span class="text">{{ detailData.domainName }}</span>
          </div>
          <div class="stepEventList">
            <span class="title">区域</span><span class="text">{{ detailData.domainPath }}</span>
          </div>
          <div class="stepEventList">
            <span class="title">动作类型</span><span class="text">
              {{ detailData.actionType == 0 ? "开始" : "结束" }}
            </span>
          </div>
          <div class="stepEventList">
            <span class="title">报警信息</span><span class="text">{{ detailData.pointInfo }}</span>
          </div>
          <div class="stepEventList">
            <span class="title">持续时间</span><span class="text">{{ detailData.duration }}天</span>
          </div>
        </div>
      </div>
      <div class="step stepBorder">
        <div class="stepTitle">
          <svg-icon icon-class="reason" class-name="icon"/>
          原因<span class="stepSubtitle">或可能原因</span>
        </div>
        <div class="stepEvent">
          <div class="stepEventList">
            <span class="text">{{ detailData.reasonList ? detailData.reasonList[0].reason : "--" }}</span>
          </div>
        </div>
      </div>
      <div class="step stepBorder">
        <div class="stepTitle">
          <svg-icon icon-class="opinion" class-name="icon"/>
          指导意见
        </div>
        <div class="stepEvent">
          <ul v-if="detailData.reasonList">
            <li v-for="(item, index) in detailData.reasonList[0].guidanceList" :key="index">
              {{ index + 1 }}. {{ item.content }}
            </li>
          </ul>
          <div v-else class="notData">暂无数据</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import {collapse, collapseItem, table, tableColumn, TabPane, Tabs} from "element-ui"
import http from "http"
import {screenshotDomToPng} from "utils/exports"
import {mapGetters} from "vuex"
import {getCommonAxisX, getCommonAxisY, getCommonTooltip} from "components/charts/chart"
import gaugePointer from "assets/white/electric/gaugePointer.png"

export default {
  props: {
    monitorType: String,
    detailType: String,
    detailRow: Object
  },
  data() {
    return {
      chartRadio: "1",
      chartType: "0",
      tableHeaderList: [
        "参数", "有效值", "偏差", "三相不平衡", "总谐波含有率", "奇次波含有率", "电压暂降", "电压短时中断"
      ],
      chartData: {
        xList: [1, 2, 3, 4, 5],
        yList: [[12, 16, 21, 23, 22, 2, 3, 23, 2], [12, 16, 21, 23, 22, 2, 3, 23, 2]]
      },
      detailData: {},
      colorList: [
        ["rgba(0, 216, 195, 0.01)", "#00D8C3"],
        ["rgba(0, 128, 255, 0.01)", "#0080FF"],
        ["rgba(255, 153, 51, 0.01)", "#FF9933"]
      ],
      showData: false
    }
  },
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    elTable: table,
    elTableColumn: tableColumn,
    elCollapse: collapse,
    elCollapseItem: collapseItem
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.getData()
    this.$nextTick(() => {
      // this.chart = this.$echarts.init(document.getElementById("chart"))
      this.drawChartRing()
    })
  },
  watch: {
    detailType(newValue) {
      if (newValue == 0) {
        this.$nextTick(() => {
          this.drawChartRing()
        })
      } else {
        this.$nextTick(() => {
          this.getLine()
        })
      }
    },
    chartType(){
      this.$nextTick(() => {
        this.getLine()
      })
    }
  },
  methods: {
    getNodeClass(item){
      return item.isActive ? "collapseText-box-right-icon" : "collapseText-box-right-icon collapse-active"
    },
    showCollapse(item, index) {
      this.$set(this.detailData.reasonList[index], "isActive", !item.isActive)
    },
    getOpinion(list){
      let arr = JSON.parse(JSON.stringify(list))
      if(arr.length >= 2){
        if(arr[0].content.length > 50 || arr[1].content.length > 50){
          return arr.splice(0, 1)
        }else{
          return arr.splice(0, 2)
        }
      }else if(arr.length > 0){
        return arr
      }else{
        return []
      }
    },
    getMoreOpinion(list){
      let arr = JSON.parse(JSON.stringify(list))
      if(arr.length >= 2){
        if(arr[0].content.length > 50 || arr[2].content.length > 50){
          return arr.splice(1, arr.length - 1)
        }else{
          return arr.splice(2, arr.length - 1)
        }
      }else{
        return []
      }
    },
    onDownload() {
      let t = new Date()
      let y = t.getFullYear()
      let m = t.getMonth() + 1
      m = m < 10 ? "0" + m : m
      let d = t.getDay()
      d = d < 10 ? "0" + d : d
      let times = y + "-" + m + "-" + d
      let title = `${times} ${this.getStationInfo.projectName}电能质量参数曲线.png`
      screenshotDomToPng(this.$refs.chartsLine, title, {scale: 1.5})
    },
    getData(){
      if (this.monitorType == "0") {
        http(api.getDetectionDetails, {
          breakerName: this.detailRow.breakerName,
          domainCode: this.detailRow.domainCode,
          projectId: this.getStationCode
        }).then(res => {
          this.detailData = res
          this.detailData.reasonList.forEach(item=>{
            item.isActive = false 
          })
        })
      } else {
        http(api.getRecordDetail, {recordId: this.detailRow.eventRecordId}).then(res => {
          this.detailData = res
        })
      }
    },
    drawChartRing() {
      this.$nextTick(() => {
        const startAngle = 240
        const endAngle = -60
        // let datas = 56
        let datas = 0
        let option = {
          title: [
            {
              // text: "36.76%",
              text: "--",
              left: "center",
              top: "center",
              textStyle: {
                fontSize: "16"
              },
              z: 1000
            }
          ],
          series: [
            {
              name: "外部刻度",
              type: "gauge",
              radius: "75%",
              min: 0, //最小刻度
              max: 100, //最大刻度
              splitNumber: 20, //刻度数量
              startAngle,
              endAngle,
              axisLine: {
                show: false
              }, //仪表盘轴线
              axisLabel: {show: false}, //刻度标签。
              axisTick: {
                show: true,
                length: 3,
                lineStyle: {
                  color: "#00D8C3",
                  opacity: .5
                }
              }, //刻度样式
              splitLine: {show: false},
              pointer: {
                show: false
              }
            },
            // 中间灰色轴线
            {
              type: "gauge",
              radius: "90%", // 位置
              min: 0,
              max: 100,
              startAngle,
              endAngle,
              axisLine: {
                roundCap: true,
                lineStyle: {
                  color: [[1, document.documentElement.style.getPropertyValue("--background1stLvContainer")]],
                  width: 30
                }
              },
              axisTick: {
                // 刻度
                show: false
              },
              splitLine: {
                // 分割线
                show: false
              },
              axisLabel: {
                // 刻度标签
                show: false
              },
              pointer: {
                // 仪表盘指针
                show: false
              },
              detail: {
                // 仪表盘详情
                show: false
              }
            },
            // 内侧刻度
            {
              type: "gauge",
              radius: "80%", // 位置
              min: 0,
              max: 100,
              startAngle,
              endAngle,
              axisLine: {
                show: false
              },
              axisTick: {
                // 刻度
                show: false
              },
              splitLine: {
                // 分割线
                show: false
              },
              axisLabel: {
                // 刻度标签
                show: false
              },
              pointer: {
                // 仪表盘指针
                icon: "image://" + gaugePointer,
                offsetCenter: [0, 0],
                width: 8,
                length: "72%"
                // show: true,
                // itemStyle: {
                //   color: "green",
                //   borderCap: "round"
                // }
              },
              itemStyle: {
                //仪表盘指针样式
                normal: {
                  borderCap: "round"
                }
              },
              detail: {
                // 仪表盘详情
                show: false
              },
              data: [{value: datas}]
            },
            // 绿块
            {
              type: "gauge",
              radius: "90%", // 位置
              z: 999,
              min: 0,
              max: 100,
              startAngle: 106,
              endAngle,
              progress: {
                show: true,
                width: 26,
                radius: "140%",
                itemStyle: {
                  color: "#00D890",
                  borderWidth: 2,
                  borderColor: "#00BF80"
                }
              },
              axisLine: {
                show: false
              },
              pointer: {
                // 仪表盘指针
                show: false
              },
              axisTick: {
                // 刻度
                show: false
              },
              splitLine: {
                // 分割线
                show: false
              },
              axisLabel: {
                // 刻度标签
                show: false
              },
              detail: {
                // 仪表盘详情
                show: false
              },
              data: [
                {
                  value: 20
                }
              ]
            },
            // 数据
            {
              type: "gauge",
              radius: "90%", // 位置
              min: 0,
              max: 100,
              startAngle,
              endAngle,
              progress: {
                show: true,
                width: 26,
                radius: "140%",
                itemStyle: {
                  color: {
                    type: "linear",
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0,
                        color: "rgba(255, 77, 90, .8)"
                      },
                      {
                        offset: 1,
                        color: "rgba(255, 77, 90, 0)"
                      }
                    ]
                  },
                  borderWidth: 2,
                  borderColor: {
                    type: "linear",
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0,
                        color: "rgba(255,51,66, .4)"
                      },
                      {
                        offset: 1,
                        color: "rgba(255, 77, 90, 0)"
                      }
                    ]
                  }
                }
              },
              axisLine: {
                show: false
              },
              pointer: {
                // 仪表盘指针
                show: false
              },
              axisTick: {
                // 刻度
                show: false
              },
              splitLine: {
                // 分割线
                show: false
              },
              axisLabel: {
                // 刻度标签
                show: false
              },
              detail: {
                // 仪表盘详情
                show: false
              },
              data: [
                {
                  value: 100
                }
              ]
            },
            {
              name: "中心效果圆",
              type: "gauge",
              radius: "33%",
              z: 999,
              startAngle: 0,
              endAngle: 360,
              axisLine: {
                show: false
              },
              axisTick: {
                show: false
              },
              splitLine: {
                show: false
              },
              axisLabel: {
                show: false
              },
              detail: {
                show: false
              },
              pointer: {
                show: false
              },
              progress: {
                show: true,
                width: 50,
                itemStyle: {
                  color: {
                    type: "radial",
                    x: 0.5,
                    y: 0.5,
                    r: 0.5,
                    colorStops: [
                      {
                        offset: 0,
                        color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                      },
                      {
                        offset: 1,
                        color: document.documentElement.style.getPropertyValue("--background1stLvContainer")
                      },
                      {
                        offset: 1,
                        color: document.documentElement.style.getPropertyValue("--boxShadow")
                      }
                    ]
                  }
                }
              },
              data: [
                {
                  value: 100
                }
              ]
            },
            {
              name: "中心效果圆",
              type: "gauge",
              radius: "40%",
              startAngle: 0,
              endAngle: 360,
              axisLine: {
                show: false
              },
              axisTick: {
                show: false
              },
              splitLine: {
                show: false
              },
              axisLabel: {
                show: false
              },
              detail: {
                show: false
              },
              pointer: {
                show: false
              },
              progress: {
                show: true,
                width: 50,
                itemStyle: {
                  color: {
                    type: "radial",
                    x: 0.5,
                    y: 0.5,
                    r: 0.5,
                    colorStops: [
                      {
                        offset: 0,
                        color: "rgba(0, 22, 26, 0.4)"
                      },
                      {
                        offset: 1,
                        color: "rgba(0, 22, 26, 0)"
                      }
                    ]
                  }
                }
              },
              data: [
                {
                  value: 100
                }
              ]
            }
          ]
        }
        this.$echarts.init(this.$refs.chartsRound).setOption(option)
      })
    },
    getLine() {
      let params = {
        domainCode: this.detailRow.domainCode,
        type: this.chartType == 0 ? "电压偏差" : this.chartType == 1 ? "三相不平衡" : this.chartType == 2 ? "频率偏差" : "谐波",
        waveTypes: this.chartType == 3 ? 1 : 0,
        waveCodes: 1
      }
      if(this.chartType == 3){
        params.waveTimes = 1
      }
      http(api.getDetailHistory, params).then(res => {
        if(Object.keys(res.ylist).length){
          this.showData = true
          this.drawChartLine(res)
        }else{
          this.chartData.yList = []
          this.showData = false
        }
      })
    },
    drawChartLine(res) {
      this.chartData.yList = []
      this.chartData.xList = res.xlist
      
      this.$nextTick(() => {
        let series = []
        if(res.ylist){
          Object.keys(res.ylist).forEach((element, index) => {
            this.chartData.yList.push(res.ylist[element])
            series.push(
              {
                name: element,
                type: "line",
                symbolSize: 1,
                symbol: "circle",
                smooth: true,
                showSymbol: false,
                itemStyle: { //面积图颜色设置
                  normal: {
                    color: this.colorList[index][1],
                    lineStyle: {
                      color: {
                        type: "linear",
                        x: 0,
                        y: 1,
                        x2: 1,
                        y2: 1,
                        colorStops: [
                          {
                            offset: 1,
                            color: this.colorList[index][0] // 100% 处的颜色
                          },
                          {
                            offset: 0.5,
                            color: this.colorList[index][1] // 0% 处的颜色
                          },
                          {
                            offset: 0,
                            color: this.colorList[index][0] // 100% 处的颜色
                          }
                        ],
                        globalCoord: true // 缺省为 false
                      },
                      width: 2
                    },
                    areaStyle: {
                      opacity: 0.3,
                      color: {
                        type: "linear",
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                          {
                            offset: 0,
                            color: this.colorList[index][1] // 0% 处的颜色
                          },
                          {
                            offset: 0.5,
                            color: this.colorList[index][0] // 100% 处的颜色
                          },
                          {
                            offset: 1,
                            color: "rgba(0,0,0,0)" // 100% 处的颜色
                          }
                        ],
                        globalCoord: true // 缺省为 false
                      }
                    }
                  }
                },
                data: res.ylist[element]
              }
            )
          })
        }
        const option = {
          grid: {
            top: "50",
            right: "20",
            left: "20",
            bottom: "10",
            containLabel: true
          },
          tooltip: getCommonTooltip(res.unit),
          legend: {
            show: true,
            x: "center",
            top: "10",
            y: "35",
            icon: "roundRect",
            itemWidth: 12,
            itemHeight: 12,
            itemGap: 20,
            textStyle: {
              color: document.documentElement.style.getPropertyValue("--fontColorRegular")
            },
            data: ["A相电压", "B相电压", "C相电压"]
          },
          xAxis: getCommonAxisX(this.chartData.xList, true, true),
          yAxis: getCommonAxisY(this.chartData.yList[0], true, true),
          series: series
        }
        this.$echarts.init(this.$refs.chartsLine).clear()
        this.$echarts.init(this.$refs.chartsLine).setOption(option)
      })
    }
  }
}
</script>
<style lang="less" scoped>
.contents {
  height: 100%;

  .faultIcon {
    width: 16px;
    height: 16px;
    margin-right: 2px;
  }

  .content {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    .stepBorder {
      border-bottom: 1px solid var(--border);
    }

    .stepBorder:nth-last-child(1) {
      border-bottom: none;
    }

    .step {
      margin-bottom: 20px;

      .stepTitle {
        font-size: 16px;
        color: var(--fontColorTitle);
        font-weight: bold;
        line-height: 28px;
        display: flex;
        align-items: center;
        margin-bottom: 16px;

        .icon {
          width: 16px;
          height: 16px;
          margin-right: 4px;
        }

        .deviation {
          height: 28px;
          border-radius: 4px;
          background-color: var(--warnAlpha20Per);
          color: var(--warn);
          font-size: 14px;
          font-weight: 100;
          text-align: center;
          margin-left: 16px;
          padding: 0 6px;
        }

        .stepSubtitle{
          margin-left: 8px;
          color: var(--fontColorSecondary);
        }
      }

      .stepRow {
        width: 100%;
        height: 48px;
        background-color: var(--infoBtnColorHover);
        border: 1px solid var(--border);
        border-radius: 4px;
        padding: 0 16px;
        display: flex;
        align-items: center;
        margin-bottom: 16px;

        .stepRowList {
          display: flex;
          align-items: center;
          margin-right: 40px;
          font-size: 14px;
          color: var(--fontColorRegular);

          .icon {
            width: 16px;
            height: 16px;
            margin-right: 8px;
          }

          span {
            font-size: 14px;
            color: var(--fontColorTitle);
            margin-left: 8px;
          }
        }
      }

      .stepEvent {
        width: 100%;
        display: flex;
        flex-direction: column;
        border-bottom: 1px solid var(--border);
        margin-bottom: 16px;

        .stepEventList {
          width: 100%;
          height: 14px;
          line-height: 14px;
          font-size: 14px;
          margin-bottom: 24px;
          display: flex;

          .title {
            width: 82px;
            color: var(--fontColorRegular);
          }

          .text {
            color: var(--fontColorTitle);
          }
        }

        ul {
          width: 100%;
          list-style: none;

          li {
            font-size: 14px;
            line-height: 20px;
            color: var(--fontColorTitle);
          }
        }
        .notData{
          width: 100%;
          margin-top: 80px;
          text-align: center;
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .stepEvent:nth-last-child(1) {
        border-bottom: none;
      }

      .infoBox {
        display: flex;
        align-items: center;
        margin-top: 10px;

        .infoTable {
          flex: 1;
          height: 300px;
          background-color: var(--background1ndLvContainer);

          .titleBox {
            width: 100%;
            height: 50px;
            display: flex;
            margin-bottom: 2px;
            line-height: 50px;
            text-align: center;

            .title {
              flex: 2;
              margin-right: 2px;
              background-color: var(--background2ndLvContainer);
              color: var(--fontColorSecondary);
              font-size: 14px;
            }

            .title:nth-child(1) {
              flex: 1
            }

            .title:nth-last-child(1) {
              margin-right: 2px;
            }
          }

          .row {
            width: 100%;
            min-height: 54px;
            display: flex;
            margin-bottom: 2px;
            text-align: center;

            .list {
              flex: 2;
              margin-right: 2px;
              background-color: var(--themeColorAlpha10Per);
              color: var(--fontColorSecondary);
              font-size: 14px;
              line-height: 60px;

              .itemDiv {
                width: 100%;
                height: 100%;

                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
              }
            }

            .list:nth-child(1) {
              flex: 1
            }

            .list:nth-last-child(1) {
              margin-right: 2px;
            }
          }

          .row:nth-child(-n + 4) {
            .list:nth-child(n+3):nth-child(-n+5) {
              background-color: var(--warnAlpha10Per);
            }
          }

          .row:nth-last-child(1) {
            margin-bottom: 0;

            .list {
              color: var(--fontColorRegular);
            }

            .list:nth-last-child(-n + 2) {
              font-size: 12px;
              line-height: 14px;
              display: flex;
              align-items: center;
            }
          }
        }

        .frequency {
          width: 336px;
          height: 300px;
          background-color: var(--infoBtnColorHover);
          margin-left: 10px;
          position: relative;

          .frequencyTitle {
            width: 60px;
            height: 54px;
            font-size: 14px;
            color: var(--fontColorTitle);
            font-weight: bold;
            line-height: 54px;
            text-align: center;
            position: absolute;
            top: 0;
            left: 0;
            z-index: 1;
          }

          .roundBox {
            width: 240px;
            height: 240px;
            position: absolute;
            margin: auto;
            top: 0;
            bottom: 0;
            left: 0;
            right: 0;
          }

          .characterShadow {
            width: 288px;
            height: 50px;
            background-image: linear-gradient(to top, var(--background2stLvContainer) 0%, transparent 80%);
            box-shadow: 0px 10px 5px var(--background2stLvContainer);
            position: absolute;
            left: 24px;
            bottom: 76px;
          }

          .character {
            width: 288px;
            height: 60px;
            background-color: var(--infoBtnColorHover);
            box-sizing: border-box;
            position: absolute;
            left: 24px;
            bottom: 16px;
            z-index: 3;
            display: flex;
            justify-content: space-between;

            .characterList {
              width: 136px;
              height: 60px;
              border-radius: 4px;
              border: 1px solid var(--topologyBorder);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;

              .characterTop {
                width: 88px;
                height: 16px;
                line-height: 16px;
                font-size: 16px;
                color: var(--fontColorTitle);
                font-weight: bold;
                margin-bottom: 8px;
              }

              .characterBot {
                width: 88px;
                height: 14px;
                line-height: 14px;
                font-size: 14px;
                color: var(--fontColorRegular);
                display: flex;
                align-items: center;

                .dot {
                  width: 8px;
                  height: 8px;
                  background-color: #FF3342;
                  border-radius: 50%;
                  margin-right: 3px;
                }
              }
            }
          }
        }
      }

      .estimateTable {
        width: 100%;

        /deep/.el-collapse-item__arrow {
          display: none;
        }

        /deep/ .el-collapse {
          width: 100%;
          border: none;

          .el-collapse-item {
            padding: 8px 0;

            .el-collapse-item__header {
              width: 100%;
              height: 48px;
              border-bottom: none;
              position: relative;
              display: flex;
              flex-direction: column;
              align-items: flex-start;

              .collapseText-box{
                width: 100%;
                display: flex;
                justify-content: space-between;
                // flex-direction: column;
                align-items: center;
                &-item{
                  // flex: 1;
                  width: calc(100% - 30px);
                  // width: 100%;
                  .collapseText {
                    width: 100%;
                    min-height: 24px;
                    line-height: 24px;
                    display: block;
                  }
                }
                &-right{
                  .collapse-active {
                    transform: rotate(-90deg);
                  }
                  &-icon{
                    width: 14px;
                    height: 14px;
                  }
                }
              }

              // .collapseText:nth-child(1) {
              //   top: 0;
              // }

              // .collapseText:nth-child(2) {
              //   bottom: 0;
              // }

              .el-collapse-item__arrow {
                position: absolute;
                margin: auto;
                top: 0;
                bottom: 0;
                right: 8px;
                line-height: 48px;
              }
            }

            .el-collapse-item__content {
              padding-bottom: 0;
              color: var(--fontColorRegular);
            }

            .el-collapse-item__wrap {
              border-bottom: none;
            }
          }
        }
      }
    }

    .step:nth-last-child(1) {
      margin-bottom: 0;
    }

    .chartsTop {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;

      .chartsTopItem {
        display: flex;
        align-items: center;

        .chartsBtn {
          margin-right: 10px;
        }

        .download {
          width: 24px;
          height: 24px;
          margin: 0 0 15px 24px;
          border: 1px dashed var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;

          img {
            width: 18px;
            height: 18px;
          }
        }
      }
    }
    .devInterValue{
      width: 100%;
      display: flex;
      justify-content: flex-end;

      span{
        height: 28px;
        padding: 0 12px;
        background-color: var(--errorAlpha10Per);
        border-radius: 4px;
        color: var(--error);
        line-height: 28px;
        text-align: center;
        font-size: 14px;
      }
    }

    .chartsBox{
      width: 100%;
      flex: 1;
      .chartsContent{
        width: 100%;
        height: 100%;
        .charts {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}
.nodata{
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
