<template>
  <div class="home-center">
    <div class="center-content project-home">
      <project-map :roomType="roomType" :storeType="storeType" ref="map" />
      <div class="shadeLeft map-shade" />
      <div class="shadeLeftThin map-shade" />
      <div class="shadeBottom map-shade" />
      <div class="shadeBottomThin map-shade" />
      <div class="shadeRight map-shade" />
      <div class="shadeTop map-shade" />
      <template v-for="item in cards">
        <component :key="item.id" v-if="item.id !== '66' || cardVisibleMap[item.id]"
          :class="['card_' + item.id, 'card', cardVisibleMap[item.id] ? 'visible' : 'invisible']"
          v-bind:is="item.component" :store="currentStore" :visible="cardVisibleMap[item.id]"
          @changeRoomType="changeRoomType" @changeStoreType="changeStoreType" :roomType="roomType"
          :storeType="storeType" ref="cards" :current-error="currentError">
        </component>
      </template>
    </div>
    <div class="background-eg"></div>
    <!-- <img src="../../assets/dark/center/home-center-edge.png" class="background-eg" /> -->
    <!-- <h1>消防项目首页</h1> -->
  </div>
</template>
<script>
import {mapGetters} from "vuex"
import bus from "components/common/bus"
import ProjectMap from "./map/projectMap"
import storeStatusSummary from "./cards/storeStatusSummary"
import alarmFrequency from "./cards/alarmFrequency"
import onOffLineStatistics from "./cards/onOffLineStatistics"
import unresolvedEvent from "./cards/unresolvedEvent"
import electricFaultSummary from "./cards/electricFaultSummary"
import violationElectricSummary from "./cards/violationElectricSummary"
import electricOverSummary from "./cards/electricOverSummary.vue"
import storeCurrent from "./cards/storeCurrent"
export default {
  components: {
    ProjectMap,
    alarmFrequency,
    storeStatusSummary,
    onOffLineStatistics,
    unresolvedEvent,
    electricFaultSummary,
    electricOverSummary,
    violationElectricSummary,
    storeCurrent
  },
  data(){
    return {
      roomType: "-1",
      storeType: "-1",
      cards: [
        {id: "1", component: "alarmFrequency"},
        {id: "2", component: "storeStatusSummary"},
        {id: "3", component: "onOffLineStatistics"},
        {id: "6", component: "unresolvedEvent"},
        {id: "66", component: "storeCurrent"},
        {id: "8", component: "electricFaultSummary"},
        {id: "9", component: "violationElectricSummary"},
        {id: "10", component: "electricOverSummary"}
      ],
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
        "7": true,
        "8": true,
        "9": true,
        "10": true
      }
    },
    currentError() {
      return this.currentStore?.error
    }
  },
  mounted(){
    this.setIntervalTask()
    // bus.$on("mapInfoWindowDataChange", (data) => {
    //   this.currentStore = data
    // })
  },
  beforeDestroy() {
    this.clearIntervalTask()
  },
  methods: {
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
  position: relative;
  width: 99%;
  height: 100%;
  // background: #001926;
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
.dark-theme {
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
    background: url(../../assets/dark/center/home_bg.png);
    background-size: cover;
  }
}
.light-theme {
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
    background: url(../../assets/white/center/home_bg.png);
    background-size: cover;
  }
}
.map-shade {
  pointer-events: none;
}
</style>
