<template>
  <div class="envir-content" v-loading="loading">
    <div class="envir-title">
      <span>
        环境信息
      </span>
      <span v-if="envData.status" ref="detailBtn" class="right" @mouseenter="mouseIn" 
            @click="refShow=!refShow">
        <img class="right-icon" :src="$loadImg('/icon/envir-detail.svg')" alt="详情">
        详情
      </span>
    </div>
    <div class="envir-item-box scrollWarrp">
      <div class="envir-item-center">
        <div  v-for="(item) in commonSensor" :key="item.name"
        :class="item.status?['envir_item_box','warning']:'envir_item_box'">
          <svg-icon v-if="item.status" icon-class="alarm" class-name="envir_svg"></svg-icon>
          <svg-icon v-else :icon-class="item.icon" class-name="envir_svg"></svg-icon>
          <div class="envir_item_box_text">
            <p v-if="item.value">{{ item.value }}{{ item.unit }}</p>
            <p v-else>{{ item.minValue }}~{{ item.maxValue }}{{ item.unit }}</p>
            <p>{{ item.sensorTypeName }}</p>
          </div>
        </div>
        <div class="envir_item_longbox" v-if="envData.dustSensor?.pmList?.length">
          <svg-icon v-if="envData.dustSensor.status" icon-class="alarm" class-name="envir_svg"></svg-icon>
          <svg-icon v-else icon-class="env5" class-name="envir_svg"></svg-icon>
          <div class="envir_item_longbox_right">
            <div class="envir_item_longbox_cont" v-for="(item,index) in envData.dustSensor?.pmList" :key="index">
              <p v-if="item.value">{{item.value}}{{ item.unit }}</p>
              <p v-else>{{ item.minValue }}~{{ item.maxValue }}{{ item.unit }}</p>
              <p>粉尘-{{item.pmName}}</p>
            </div>
          </div>
        </div>
        <div class="envir_item_lastbox"  v-if="envData.doorSensor?.length">
          <svg-icon v-if="envData.doorSensor.status" icon-class="alarm" class-name="envir_svg"></svg-icon>
          <svg-icon icon-class="env6" class-name="envir_svg"></svg-icon>
          <div class="envir_item_lastbox_right">
            <div class="envir_item_lastbox_right_box">
              <div class="envir_item_longbox_cont" v-for="(item,index) in envData.doorSensor" :key="item.breakerCode">
                <span>{{ item.breakerName }}</span>
                <span :class="{'warn-color':getItemStatus(index,item.value)}">{{ item.value == 1 ? '开' : '关' }}</span>
              </div>
            </div>
            <p>门禁</p>
          </div>
        </div>
        <!-- <div class="envir-item" v-for="(item,index) in list" :key="item.name">
          <span class="envir-item-left">
            <img class="envir-item-left-icon" :src="$loadImg(item.icon)" alt="">
            {{ item.name }}
          </span>
          <div class="envir-item-right-sepc scrollWarrp" v-if="item.isDoor">
            <template v-if="envData.doorSensor?.length">
              <div class="item" v-for="(item,index) in envData.doorSensor"
                   :class="{'warn-color':getItemStatus(index,1)}" :key="item.breakerCode">{{ item.breakerName }} <span
                  class="value">{{ item.value == 1 ? '开' : '关' }}</span></div>
            </template>
            <template v-else>
              <div class="item-empty">--</div>
            </template>
          </div>
          <div class="envir-item-right" v-else :class="{'warn-color':getItemStatus(index,0)}">
            <div v-if="isDustSensor(item)">
              <template v-if="$formatUiValue(getTabItemValue(item,index))">
                <div v-for="ite in $formatUiValue(getTabItemValue(item,index)).pmList" :key="ite.value"
                    class="envir-item-right-dustSensor">
                  <span class="envir-item-right-dustSensor-title">{{ ite.pmName }}</span>

                  <span v-if="ite.value">{{ ite.value }}{{ ite.unit }}</span>
                  <span v-else-if="!ite.value && ite.maxValue">
                    {{ ite.minValue }}-{{ ite.maxValue }}{{ ite.unit }}
                  </span>
                  <span v-else-if="!ite.value && !ite.maxValue">--</span>

                </div>
              </template>
              <template v-if="!$formatUiValue(getTabItemValue(item,index))">
                {{ $formatUiValue(getTabItemValue(item, index)) }}
              </template>
              <template v-if="!$formatUiValue(getTabItemValue(item,index)).pmList">--</template>
            </div>
            <span v-else>{{ $formatUiValue(getTabItemValue(item, index)) }}
              <span class="unit"
                :class="{'warn-color':getItemStatus(index,0)}">{{ item.isWater || item.isSmoke ? '' : item.unit }}
              </span>
            </span>
          </div>
        </div> -->
      </div>
    </div>
    <!--  @mouseout="mouseOut" -->
    <div :class="['scrollWarrp',refShow?'reference show':'reference']" @mouseleave="refShow=false">
      <div class="tTit">告警设备</div>
      <div class="reference-item title">
        <span class="spec">SN序列号</span><span class="spec">设备名称</span><span>报警值</span><span>门限值</span>
      </div>
      <div class="reference-item" v-for="item in envData.warningBreakerInfo" :key="item.breakerCode">
        <span class="spec">{{ item.propertyNumber }}</span><span
          class="spec name">{{ item.breakerName }}</span>
          <span>{{ item.waringValue }}</span><span>{{ item.waringThresholdValue }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import {get} from "lodash"
import http from "http"
import api from "api"
import bus from "../../../../components/common/bus"

const envirMap = [
  {
    name: "环境温度", icon: "/icon/envir-temperature.svg", unit: "℃"
  },
  {
    name: "环境湿度", icon: "/icon/envir-humidity.svg", unit: "%"
  },
  {
    name: "烟雾", icon: "/icon/envir-smoke.svg", unit: "ppm", isSmoke: true
  },
  {
    name: "水浸", icon: "/icon/envir-water-influx.svg", unit: "", isWater: true
  },
  {
    name: "粉尘", icon: "/icon/envir-dust.svg", unit: "ug/m³"
  },
  {
    name: "门禁", icon: "/icon/envir-entrance-guard.svg", unit: "", isDoor: true
  }
]
export default {
  name: "environmentalInfomation",
  inject: ["domain"],
  data() {
    return {
      envData: [],
      loading: false,
      list: [],
      commonSensor: [],
      warningBreakerInfo: [],
      refShow: false,
      warnList: [
        {
          id: "asdfasdz1223xcr3",
          name: "水侵1",
          value: "有水",
          limit: ""
        },
        {
          id: "asdf23455asdz1223xcr3",
          name: "烟雾",
          value: "24ppm",
          limit: 24
        }
      ]
    }
  },
  watch: {
    "domain.code"() {
      this.loadRoomEnvData()
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.loadRoomEnvData()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    loadRoomEnvData() {
      this.loading = true
      let obj = {domainCode: this.domain.code}
      http(api.getEnvMonitorFindSensorCards, obj).then(res => {
        this.loading = false
        this.list = envirMap
        res.commonSensor?.forEach(element => {
          // eslint-disable-next-line default-case
          switch (element.sensorTypeName) {
            case "温度":
              element.icon  = "env1"
              break
            case "湿度":
              element.icon  = "env2"
              break
            case "烟雾":
              element.icon  = "env3"
              break
            case "水浸":
              element.icon  = "env4"
              break
          }
        })
        this.commonSensor = res.commonSensor
        this.envData = res
      }).finally(()=>{
        this.loading = false
      })
    },
    isDustSensor(item) {
      return item.name == "粉尘" 
    },
    getTabItemValue(item, index) {
      return item.name == "粉尘" ? this.envData.dustSensor : item.isWater ||
       item.isSmoke ? this.envData.commonSensor[index]?.value ||
        "--" : !this.envData.commonSensor[index]?.minValue ? "--" : 
          this.envData.commonSensor[index]?.minValue + "~" + this.envData.commonSensor[index]?.maxValue
    },
    getItemStatus(index, type) {
      return type == 0 ?
        get(this.envData, `commonSensor[${index}].status`, false) : get(this.envData, "doorSensor[index].status", false)
    },
    mouseIn(){
      this.refShow = true
    },
    mouseOut(){
      this.refShow = false
    }
  }
}
</script>

<style lang="less" scoped>
.envir-content {
  height: 100%;
  width: 480px;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  padding: 16px;
  position: relative;
  border: 1px solid var(--border);

  .envir-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 18px;
    color: var(--fontColorTitle);
    font-weight: 600;
    margin-bottom: 24px;

    .right {
      cursor: pointer;
      display: flex;
      align-items: center;
      font-size: 14px;
      color: var(--warn);
      font-weight: 500;

      &-icon {
        width: 20px;
        height: 20px;
        padding-right: 2px;
      }
    }
  }

  .envir-item-box {
    width: calc(100% + 32px);
    height: calc(100% - 48px);
    overflow: auto;
    display: flex;
    flex-direction: column;
    margin-left: -16px;

    .envir-item-center {
      padding: 0 16px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      .envir_item_box{
        width: 48%;
        height: 70px;
        background: var(--background2ndLvContainer);
        border-radius: 4px;
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        padding: 20px 0 20px 10px;
        
        .envir_svg{
          width: 32px;
          height: 32px;
          margin-right: 5px;
          color: var(--themeColor);
        }
        .envir_item_box_text{
          p:nth-child(1){
            font-size: 16px;
            font-family: PingFangSC, PingFang SC;
            font-weight: bold;
            color: var(--fontColorTitle);
          }
          p:nth-child(2){
            font-size: 14px;
            font-family: PingFangSC, PingFang SC;
            font-weight: 400;
            color: var(--fontColorRegular);
          }
        }
      }
      .envir_item_box.warning{
        background: var(--warnAlpha10Per);
      }
      .envir_item_longbox{
        width: 100%;
        height: 70px;
        background: var(--background2ndLvContainer);
        border-radius: 4px;
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        padding: 20px 0 20px 10px;
        .envir_svg{
          width: 32px;
          height: 32px;
          margin-right: 5px;
          margin-top: 7px;
        }
        .envir_item_longbox_right{
          display: flex;
          .envir_item_longbox_cont{
            padding: 0 20px;
            height: 32px;
            border-right: 1px solid var(--border);
            p:nth-child(1){
              font-size: 16px;
              font-family: PingFangSC, PingFang SC;
              font-weight: 600;
              color: var(--fontColorTitle);
            }
            p:nth-child(2){
              font-size: 14px;
              font-family: PingFangSC, PingFang SC;
              font-weight: 400;
              color: var(--fontColorRegular);
            }
          }
          .envir_item_longbox_cont:nth-child(1){
              padding: 0 20px 0 0;
            }
          .envir_item_longbox_cont:last-child{
            border: none;
          }
        }
      }
      .envir_item_lastbox{
        width: 100%;
        height: 70px;
        background: var(--background2ndLvContainer);
        border-radius: 4px;
        display: flex;
        margin-bottom: 10px;
        padding: 20px 0 20px 10px;
        .envir_svg{
          width: 32px;
          height: 32px;
          margin-right: 5px;
        }
        .envir_item_lastbox_right{
          width: 100%;
          .envir_item_lastbox_right_box{
            width: 100%;
            display: flex;
            .envir_item_longbox_cont{
              height: 16px;
              line-height: 16px;
              border-right: 1px solid var(--border);
              padding: 0 16px;
              margin-bottom: 5px;
              span:nth-child(1){
                font-size: 14px;
                font-family: PingFangSC, PingFang SC;
                font-weight: 400;
                color: var(--fontColorSecondary);
                vertical-align: middle;
                margin-right: 8px;
              }
              span:nth-child(2){
                font-size: 18px;
                font-family: PingFangSC, PingFang SC;
                font-weight: 500;
                color: var(--fontColorTitle);
                vertical-align: top;
              }
            }
            .envir_item_longbox_cont:nth-child(1){
              padding: 0 16px 0 0;
            }
            .envir_item_longbox_cont:last-child{
              border: none;
            }
          }
          p{
            color: var(--fontColorRegular);
          }
        }
      }
      .envir-item {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
        color: var(--fontColorRegular);
        padding-bottom: 13px;

        & + .envir-item {
          padding-top: 13px;
          border-top: 1px solid var(--border);
        }

        &-left {
          display: flex;
          align-items: center;

          &-icon {
            width: 20px;
            height: 20px;
            margin-right: 8px;
          }
        }

        &-right {
          font-size: 16px;
          color: var(--fontColorTitle);
          font-weight: 600;

          &-sepc {
            // flex: 1;
            display: flex;
            flex-wrap: nowrap;
            overflow-x: scroll;
            overflow-y: hidden;
            width: 100px;
            height: 35px;

            &::-webkit-scrollbar {
              width: 1px;
            }

            .item {
              min-width: 60px;
              display: inline-block;
              font-size: 14px;
              color: var(--fontColorSecondary);

              & + .item {
                margin-left: 5px;
              }

              &-empty {
                width: 100%;
                text-align: right;
                font-weight: 600;
                display: flex;
                align-items: center;
                justify-content: flex-end;
                color: var(--fontColorTitle);
              }

              &.warn-color {
                color: var(--warn);
              }
            }

            .value {
              font-size: 18px;
              color: var(--fontColorTitle);
            }
          }

          &.warn-color {
            color: var(--warn);
          }

          .unit {
            font-weight: 500;
            font-size: 14px;
            color: var(--fontColorSecondary);

            &.warn-color {
              color: var(--warn);
            }
          }
        }
      }
    }
  }

  .reference {
    display: none;
    min-width: 538px;
    position: absolute;
    padding: 16px;
    right: 20px;
    z-index: 999;
    max-height: 490px;
    overflow-y: auto;
    top: 35px;
    border-radius: 4px;
    background: var(--background1stLvContainer);
    border: 1px solid var(--border);
    box-shadow: 0px 0px 10px 0px var(--boxShadow);

    .tTit {
      font-size: 18px;
      line-height: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 16px;
    }

    &-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      color: var(--fontColorTitle);
      min-width: 56px;

      &.title {
        color: var(--fontColorSecondary);
      }

      & > .spec {
        min-width: 150px;
      }

      & > span {
        min-width: 56px;

        &.name {
          color: var(--decideButton);
        }
      }

      & + .reference-item {
        padding-top: 16px;
      }
    }
  }

  .show {
    display: inline-block;
  }
}

.envir-item-right-dustSensor {
  width: 150px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;

  .envir-item-right-dustSensor-title {
    min-width: 50px;
    color: var(--fontColorSecondary);
    font-weight: 100;
    text-align: left;
  }
}
</style>
