<template>
  <div>
    <div class="deviceList scrollWarrp" v-if="deviceList.length">
      <div class="deviceBox" v-for="(item, index) in deviceList" :key="index">
        <div class="deviceItem" @click="handleSelect(item, index)"
             :class=" {'active' : currentIndex === index}">
          <div class="deviceImg">
            <img :src="$imageUrls + item.pic" @error="handleDomainPicError" :class="{'nodataPic':!item.pic}"/>
          </div>
          <div class="deviceInfo" :class="{'itemCenter':item.lockFlag === null||item.domainType == 'ZHJDBHQ'}">
        
              <iw-tooltip :content="item.breakerName" placement="top-start">
                <span class="deviceName"
                :class="showTitleCenter(item)?'textCenter':'nocenter'">
                    {{ item.breakerName }}
                </span>
              </iw-tooltip>
            <div class="handleBtn" :class="!item.linkStatus ? 'outline' : ''"
                 v-if="item.lockFlag == 0 && item.domainType != 'ZHJDBHQ'" @click="handleSocket(item)">
              <svg-icon icon-class="on-off-green" class-name="status-icon"></svg-icon>
              分闸
            </div>
            <div class="handleBtn red" v-else-if="item.lockFlag == 1 && item.domainType != 'ZHJDBHQ'"
                 :class="!item.linkStatus ? 'outline' : ''"
                 @click.stop="handleSocket(item)">
              <svg-icon icon-class="on-off-red" class-name="status-icon"></svg-icon>
              合闸
            </div>
            <div class="handleBtn" :class="!item.linkStatus ? 'outline' : ''"
                 v-if="item.domainType == 'ZHJDBHQ'&&item?.pointCodeLockFlag?.length==1&&item?.pointCodeLockFlag[0]?.lockFlag==0"
                 @click="handleSocket(item)">
              <svg-icon icon-class="on-off-green" class-name="status-icon"></svg-icon>
              分闸
            </div>
            <div class="handleBtn red"
                 v-if="item.domainType == 'ZHJDBHQ'&&item?.pointCodeLockFlag?.length==1&&item?.pointCodeLockFlag[0]?.lockFlag==1"
                 @click="handleSocket(item)">
              <svg-icon icon-class="on-off-red" class-name="status-icon"></svg-icon>
              合闸
            </div>
            <div class="handleBtn" v-if="item.domainType == 'ZHJDBHQ' && item?.pointCodeLockFlag?.length > 1"
                 @click.stop="handleSocket(item)">
              多闸位
            </div>
            <div class="handleBtn" style="border:none" v-if="item.healthStatusVO &&
            (item.healthStatusVO.healthIndicators || item.healthStatusVO.healthIndicators === 0)">
            </div>
          </div>
          
          <div class="chartContent" v-if="item.healthStatusVO &&
            (item.healthStatusVO.healthIndicators || item.healthStatusVO.healthIndicators === 0)">
            <div class="healthLevel" :id="'healthLevel' + index"></div>
            <el-popover placement="right" width="192" trigger="click" popper-class="healthPopover"
                        :ref="'popover' + index" :tabindex="index" @show="handleShow()" @hide="handleHide()">
              <div class="healthInfo" :style="{ height: healthHeight + 'px' }">
                <liquid-health-status :ref="'healthy' + index" :healthy-status="item.healthStatusVO"
                                      v-if="showHealthInfo"
                                      :title="item.breakerName" :showBorder="false"/>
              </div>
              <div slot="reference" class="chartBtn"></div>
            </el-popover>
          </div>
        </div>
      </div>
    </div>
    <div class="nodata" v-else>暂无可选设备</div>
    <openClosedmodal :from-page-type="fromPageType" v-if="openClosed" :breakerObj2="itemDomain"
                     :showF="true"></openClosedmodal>

    <el-dialog append-to-body title="远程控制" :visible.sync="isControl" width="640px" :close-on-click-modal="false">
      <dialogSynthPro :domainList="domainList" @onSubmit="onSubmit"/>
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {Dialog, Popover} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import bus from "../../../../components/common/bus"
import {isIntegratedProtector} from "../../../../utils/breakers"
import openClosedmodal from "../../../common/equipment/openClosedmodal"
import dialogSynthPro from "./dialogSynthPro"
import LiquidHealthStatus from "./liquidHealthStatus"
import {round} from "lodash"
import {TrackEvent} from "utils/eventTrack"
import IwTooltip from "components/iw/iwTooltip.vue"
export default {
  props: {
    domain: {}
  },
  components: {
    LiquidHealthStatus,
    elPopover: Popover,
    elDialog: Dialog,
    openClosedmodal,
    dialogSynthPro,
    IwTooltip
  },
  data() {
    return {
      isControl: false,
      domainList: [],
      deviceList: [],
      chart: null,
      actived: false,
      currentIndex: "",
      deviceHealthStatus: {},
      colors: ["0, 216, 195", "243, 222, 74", "225, 159, 83", "255, 62, 62", "205, 15, 15"],
      showHealthInfo: false,
      breakerCode: "",
      itemDomain: {},
      openClosed: false,
      showIndex: "",
      healthHeight: 296,
      nodataPic: false,
      lastTime: ""
    }
  },
  watch: {
    domain: {
      handler() {
        this.getDeviceList()
      },
      deep: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Monitor"]["eventKey"]
    }
  },
  mounted() {
    this.getDeviceList()
  },
  methods: {
    showTitleCenter(item) {
      return (item.domainType == "ZHJDBHQ"
          && (item.protocol != "PSL" && item.protocol != "PST")
          && !item?.pointCodeLockFlag) || (item.domainType != "ZHJDBHQ" && item.lockFlag === null)
    },
    onSubmit(item) {
      if (item) {
        this.isControl = false
      } else {
        this.isControl = true
      }

    },
    fatherClosed() {
      this.openClosed = false
    },
    handleShow() {
      this.showHealthInfo = false
      setTimeout(() => {
        this.showHealthInfo = true
      }, 200)
    },
    handleHide() {
      this.showHealthInfo = false
      this.showIndex = ""
    },
    handleSelect(item, index) {
      this.currentIndex = index
      this.breakerCode = item.breakerCode
      bus.$emit("domainCode", item)
    },
    handleSocket(item) {
      if (!item.linkStatus) {
        this.handleCancleTip()
        return
      }
      if (item.domainType == "ZHJDBHQ" && item?.pointCodeLockFlag.length > 1) {
        this.isControl = true
        this.domainList = item
      } else {
        this.itemDomain = {
          ...item,
          code: item.domainCode,
          type: item.domainType,
          stationCode: this.getStationCode,
          switchWays: item.domainType == "ZHJDBHQ" && item?.pointCodeLockFlag?.length == 1 ?
            item?.pointCodeLockFlag[0].lockMarkers : ""
        }
        this.$prompt("请输入控制密码", "远程操作", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputPlaceholder: "请输入控制密码",
          inputType: "password",
          inputValidator: (val) => {
            if (val.length == 0) {
              return "密码不能为空"
            }
            if (val.length > 0 && val.length < 30) {
              return true
            } else {
              return "长度超出限制"
            }
          }
        }).then(({value}) => {
          this.passWordConfirm(value)
        })
      }
    },
    //离线截流
    handleCancleTip() {
      //获取当前时间的时间戳
      let now = new Date().valueOf()
      //第一次点击
      if (this.lastTime == 0) {
        this.$message({
          type: "error",
          message: "设备离线不能操作"
        })
        this.lastTime = now
      } else {
        if ((now - this.lastTime) > 3000) {
          this.$message({
            type: "error",
            message: "设备离线不能操作"
          })
          this.lastTime = now
        }
      }
    },
    passWordConfirm(value) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        this.$message({
          type: "success",
          message: "密码正确"
        })
        this.openClosed = true
      })
    },
    getDeviceList() {
      if (this.domain.voltageType == "ZY") {
        http(api.getQueryZYGCommunicationBreaker, {
          domainCode: this.domain.code
        }).then(res => {
          this.deviceList = res
          this.currentIndex = 0
          let domainCode = res[0] && res[0] ? res[0] : ""
          bus.$emit("domainCode", domainCode)
          this.$nextTick(() => {
            let zbArr = []
            this.deviceList.map((item, index) => {
              if (isIntegratedProtector(item.domainType)) {
                zbArr.push(item)
              }
              item.showPopover = false
              if (item.healthStatusVO && item.healthStatusVO.healthIndicators) {
                let valueArr = [item.healthStatusVO.electricalLife,
                  item.healthStatusVO.mechanicalLife, item.healthStatusVO.healthIndicators]
                let isNotEmptyArr = valueArr.filter(item => {
                  return item ? item : false
                })
                if (isNotEmptyArr.length === 3) {
                  this.healthHeight = 296
                } else if (isNotEmptyArr.length === 2) {
                  this.healthHeight = 246
                } else {
                  this.healthHeight = 220
                }
                this.liquidColor()
                this.drawChart(item, index)
              }
            })
            if (zbArr.length === this.deviceList.length && this.deviceList.length > 0) {
              this.$emit("allIntegratedProtector", true)
            }
          })
        })
      } else {
        http(api.queryDYGCommunicationBreaker, {
          domainCode: this.domain.code
        }).then(res => {
          this.deviceList = res
          this.currentIndex = 0
          let domainCode = res[0] ?? ""
          bus.$emit("domainCode", domainCode)
          this.$nextTick(() => {
            this.deviceList.map((item, index) => {
              item.showPopover = false
              if (item.healthStatusVO && item.healthStatusVO.healthIndicators) {
                let valueArr = [item.healthStatusVO.electricalLife, item.healthStatusVO.mechanicalLife,
                  item.healthStatusVO.healthIndicators]
                let isNotEmptyArr = valueArr.filter(item => {
                  return item ? item : false
                })
                if (isNotEmptyArr.length === 3) {
                  this.healthHeight = 296
                } else if (isNotEmptyArr.length === 2) {
                  this.healthHeight = 246
                } else {
                  this.healthHeight = 220
                }
                this.liquidColor()
                this.drawChart(item, index)
              }
            })
          })
        })
      }
    },
    handleDomainPicError(e) {
      e.target.src = this.$loadImg("/new/no-img.svg")
      e.target.onerror = null
    },
    liquidColor(value) {
      const index = this.getColorIndex(value)
      return {color: `rgba(${this.colors[index]}, 1)`, bgColor: `rgba(${this.colors[index]}, 0.2)`}
    },
    getColorIndex(status) {
      if (status > 40) {
        return 0
      } else if (status > 20) {
        return 1
      } else if (status > 5) {
        return 2
      }
      return 3
    },
    drawChart(item, index) {
      let value = item.healthStatusVO.healthIndicators
      const {color, bgColor} = this.liquidColor(value)
      this.chart = this.$echarts.getInstanceByDom(document.getElementById("healthLevel" + index))
      if (this.chart == null) {
        this.chart = this.$echarts.init(document.getElementById("healthLevel" + index))
      } else {
        this.chart.clear()
      }
      let option = {
        series: [
          {
            type: "liquidFill",
            radius: "95%",
            center: ["50%", "50%"],
            color: [color, bgColor],
            data: [round(value / 100, 4), round(value / 100, 4)], // data个数代表波浪数
            amplitude: 4,
            backgroundStyle: {
              color: this.getTheme === "dark" ? "#282C38" : "#fff" // 水球未到的背景颜色
            },
            // 图形样式
            itemStyle: {
              // opacity: 1, // 波浪的透明度
              shadowBlur: 0 // 波浪的阴影范围
            },
            label: {
              show: true,
              insideColor: "transparent",
              textStyle: {
                color: "#00161A",
                fontSize: 12
              },
              formatter: (params) => {
                return `${(params.value * 100)}%`
              }
            },
            outline: {
              show: true,
              borderDistance: 1,
              itemStyle: {
                color: "none",
                borderColor: this.getTheme === "dark" ? "#282C38" : "#E6EDF0",
                borderWidth: 1
              }
            }

          }
        ]
      }
      this.chart.setOption(option)
    }
  }
}
</script>
<style lang="less" scoped>
.deviceList {
  width: 100%;
  height: 210px;
  overflow: auto;

  .deviceBox {
    width: 20%;
    float: left;
  }

  .deviceItem {
    width: calc(100% - 16px);
    max-width: 222px;
    height: 98px;
    border-radius: 8px;
    border: 1px solid var(--border);
    margin-top: 14px;
    display: flex;
    position: relative;
    margin-left: 16px;
    cursor: pointer;

    .deviceImg {
      // padding: 0 15px;
      width: 80px;
      background: var(--background1stLvContainer);
      border-radius: 8px 0px 0px 8px;
      border-right: 1px solid var(--border);
      overflow: hidden;
      display: flex;

      img {
        width: 100%;
        object-fit: contain;
      }

      .nodataPic {
        transform: scale(1.6);
      }
    }

    .deviceInfo {
      padding: 14px 14px;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      
      .deviceName {
        font-size: 16px;
        font-weight: 500;
        line-height: 16px;
        color: var(--fontColorTitle);
         
        width:150px;
        text-overflow: ellipsis;
        max-height: 32px;
        min-height: 20px;
        // overflow: auto;
        
      }
      .nocenter{
        white-space: nowrap;    
        overflow: hidden;     
      }
      .textCenter {
        text-align: center;
      }

      .deviceValue {
        font-size: 14px;
        font-weight: 400;
        color: #829199;
        padding: 4px 0;
      }

      .handleBtn {
        width: 60px;
        height: 24px;
        border-radius: 4px;
        border: 1px solid #00d8c3;
        line-height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #00d8c3;
        display: flex;
        justify-content: center;
        cursor: pointer;

        .status-icon {
          width: 12px;
          height: 12px;
          margin-right: 2px;
          margin-top: 5px;
        }
      }

      .outline {
        cursor: not-allowed;
        opacity: 0.5;
      }

      .red {
        color: #d92b38;
        border: 1px solid #d92b38;
      }
    }

    .itemCenter {
      justify-content: center;
    }

    .chartContent {
      position: relative;
    }

    .healthLevel {
      width: 42px;
      height: 42px;
      position: absolute;
      right: 6px;
      bottom: 6px;
    }
  }

  .chartBtn {
    width: 42px;
    height: 42px;
    position: absolute;
    right: 12px;
    bottom: 12px;
    border-radius: 50%;
    cursor: pointer;
  }

  .active {
    border: 2px solid var(--themeColor);
  }
}

.nodata {
  height: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
<style>
.healthPopover {
  /* .items-wrapper {
    justify-content: flex-start !important;
  } */
}
</style>
