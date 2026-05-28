<template>
  <div class="home-center">
    <!-- <v-header /> -->
    <div class="center-content project-home">
      <!--  :room-types="roomTypes" ref="map" -->
      <project-map :selected-store-type="roomType" :storeType="storeType" :room-types="roomTypes" ref="map" />
      <div class="shadeLeft map-shade" />
      <div class="shadeLeftThin map-shade" />
      <div class="shadeBottom map-shade" />
      <div class="shadeBottomThin map-shade" />
      <div class="shadeRight map-shade" />
      <div class="shadeTop map-shade" />
      <template v-for="item in cards">
        <component :key="item.id" v-if="item.id !== '66' || cardVisibleMap[item.id]"
          :class="['card_' + item.id, 'card', cardVisibleMap[item.id] ? 'visible' : 'invisible']"
          v-bind:is="item.component" :store="currentStore" :room-types="roomTypes" :visible="cardVisibleMap[item.id]"
          @changeRoomType="changeRoomType" @changeStoreType="changeStoreType" :selected-store-type="roomType"
          :storeType="storeType" ref="cards" :current-error="currentError">
        </component>
      </template>

    </div>

    <!-- <img src="../../assets/dark/center/home-center-edge.png" class="background-eg" /> -->
    <!-- <h1>消防项目首页</h1> -->
  </div>
</template>
<script>
import vHeader from "./common/Header.vue"
import ProjectMap from "./map/projectMap"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import bus from "../../components/common/bus"
import StoreStatusSummary from "./cards/storeStatusSummary"
import AlarmList from "./cards/alarmList"
import ElectricFaultSummaryB from "./cards/electricFaultSummaryB"
import Comprehensive from "./cards/comprehensive"
import streetBreakNum from "./cards/streetBreakNum"
import StoreCurrent from "./cards/storeCurrent"
import FaultSummaryB from "./cards/faultSummaryB"

export default {
  components: {
    vHeader,
    ProjectMap,
    FaultSummaryB,
    StoreStatusSummary,
    streetBreakNum,
    AlarmList,
    Comprehensive,
    StoreCurrent,
    ElectricFaultSummaryB
  },
  data(){
    return {
      roomTypes: [],
      roomType: "-1",
      cards: [
        {id: "1", component: "FaultSummaryB"},
        {id: "2", component: "StoreStatusSummary"},
        {id: "3", component: "streetBreakNum"},
        {id: "4", component: "AlarmList"},
        {id: "6", component: "Comprehensive"},
        {id: "66", component: "StoreCurrent"},
        {id: "7", component: "ElectricFaultSummaryB"}
      ],
      storeType: "-1",
      currentStore: {},
      timerPer5Min: null,
      timerPer30Sec: null
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("fireStore", ["alarmStatics"]),
    cardVisibleMap() {
      return {
        "1": true,
        "2": true,
        "3": true,
        "4": true,
        "6": !this.currentStore?.domainCode,
        "66": !!this.currentStore?.domainCode,
        "7": true
      }
    },
    currentError() {
      return this.currentStore?.error
    }
  },
  created(){
    this.loadRoomTypes()
    this.setIntervalTask()
    bus.$on("mapInfoWindowDataChange", (data) => {
      this.currentStore = data
    })
  },
  beforeDestroy() {
    this.clearIntervalTask()
  },
  methods: {
    loadRoomTypes() {
      http(api.roomCategory, {projectId: this.getStationCode}).then(res => {
        this.roomTypes = res.slice(0, 6) || []
      })
    },
    setIntervalTask() {
      this.timerPer5Min = setInterval(() => bus.$emit("refreshHomeCenterCardPer5Min"), 300000)
      this.timerPer30Sec = setInterval(() => bus.$emit("refreshHomeCenterCardPer30Sec"), 30000)
    },
    clearIntervalTask() {
      clearInterval(this.timerPer5Min)
      bus.$off("refreshHomeCenterCardPer5Min")
      this.timerPer5Min = null

      clearInterval(this.timerPer30Sec)
      bus.$off("refreshHomeCenterCardPer30Sec")
      this.timerPer30Sec = null
    },
    changeRoomType(type) {
      this.roomType = type
    },
    changeStoreType(type) {
      this.storeType = type
    }
  }
}
</script>
<style lang="less" scoped>
@import "less/center";
.home-center {
  width: 99%;
  height: 100%;
  background: #001926;
  overflow: hidden;
  border: none !important;
  display: flex;
  flex-direction: column;
  border-radius: 16px;

  .header {
    flex-shrink: 0;
  }

  .center-content {
    width: 100%;
    height: 100%;
    position: relative;
  }
}
.background-eg {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  pointer-events: none;
  width: 100%;
  height: 100%;
  z-index: 8;
}

.map-shade {
  pointer-events: none;
}
</style>
