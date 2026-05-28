<template>
  <div class="storeStatusSummary collapse-right" :class="[collapse ? 'fold' : 'expand']">
   
    <img :src="require('@/assets/dark/center/collapse-expand.png')" class="collapse-button" @click="handleCollapse" />
    <div class="roomTypes">
      <div class="roomType" v-for="(item, index) in roomList" :key="index" :class="selectType == item.id?'act':''"
        @click="getRoomId(item)">
        <img v-if="selectType == item.id" :src="require(`../../../assets/dark/center/room${index}a.png`)" class="imgs"
          alt="">
        <img v-else :src="require(`../../../assets/dark/center/room${index}.png`) " class="imgs" alt="">
        <span>{{ item?.domainTypeName }} <span v-if="item?.domainTypeName!='全部'"> [{{ item?.roomTypeCount
            }}]</span></span>
      </div>
    </div>
    <div class="breakStatus">
      <div class="store-row" v-for="(storeRow, i) in stores" :key="i">
        <div class="store" v-for="(store, j) in storeRow" :key="j"
          :class="[selectedStoreType === store.type && 'active', store.type, store.type == 1 && 'abnormal']"
          @click="handleStoreTypeClick(store.type)">
          <!-- {{  store }} -->
          <span class="spot" v-if="store.type === 'offline'"></span>
          <img v-else :src="selectedStoreType === store.type ? store.activeIcon : store.defaultIcon" />
          {{ store.name }}[{{ store.count || 0 }}]
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"
import bus from "components/common/bus"

export default {
  data(){
    return {
      storeIconMap: {
        "全部": {defaultIcon: require("../../../assets/dark/center/store-6.png"), activeIcon: require("../../../assets/dark/center/store-6-green.png")},
        "正常": {defaultIcon: require("../../../assets/dark/center/store-7.png"), activeIcon: require("../../../assets/dark/center/store-7-green.png")},
        "异常": {defaultIcon: require("../../../assets/dark/center/store-8-red.png"), activeIcon: require("../../../assets/dark/center/store-8-red.png")}
      },
      roomList: [],
      selectType: "-1",
      collapse: false,
      resData: {},
      selectedStoreType: "-1"
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("fireStore", ["alarmStatics"]),
    stores() {
      const {totalCount, normalCount, abnormalCount} = this.resData || {}
      let firstRow = [
        {name: "全部", count: totalCount, ...this.storeIconMap["全部"], type: "-1"},
        {name: "正常", count: normalCount, ...this.storeIconMap["正常"], type: "0"},
        {name: "异常", count: abnormalCount, ...this.storeIconMap["异常"], type: "1"}
      ]
      return [firstRow]
    }
  },
  mounted(){
    http(api.roomCategory, {projectId: this.getStationCode}).then(res=>{
      let obj = {
        domainTypeName: "全部",
        id: "-1",
        domainType: "-1"
      }
      res.unshift(obj)
      this.roomList = res.slice(0, 6) || []
      this.domainType = -1
      this.getBreakNum()
    })
    bus.$on("refreshHomeCenterCardPer30Sec", this.getBreakNum)
  },
  beforeDestroy() {
    bus.$off("refreshHomeCenterCardPer30Sec", this.getBreakNum)
  },
  methods: {
    ...mapMutations("fireStore", ["setAlarmStatics"]),
    ...mapMutations("login", ["cancelRequest"]),
    handleStoreTypeClick(type) {
      this.selectedStoreType = type
      this.$emit("changeStoreType", type)
    },
    getRoomId(item){
      this.selectType = item.id
      this.domainType = item.domainType
      this.getBreakNum()
      this.$emit("changeRoomType", item.domainType)
    },
    getBreakNum(){
      if (this.getStationCode){
        let param = {
          projectId: this.getStationCode,
          roomType: this.domainType
        }
        this.cancelRequest(api.breakerInfo.url)
        http(api.breakerInfo, param).then(res=>{
          this.resData = res || {}
          const {totalCount: roomCount, abnormalCount: alarmRoomCount} = this.resData
          this.setAlarmStatics({...this.alarmStatics, roomCount, alarmRoomCount})
        })
      }
    },
    handleCollapse() {
      this.collapse = !this.collapse
    }
  }
}
</script>
<style lang="less" scoped>
  .storeStatusSummary{
    background: linear-gradient(rgba(65, 79, 96, 0.41) 0%, rgba(32, 38, 49,0.41) 100%);
      border: 1px solid rgba(32, 38, 49, 0.3);
      border-radius: 4px;
      color: #fff;
      padding: 12px;
      padding-left: 24px;
      transition: width .3s linear;
      &.fold {
        width: 1px !important;
        padding: 0;
    
        &>div:not(.collapse-button) {
          display: none;
        }
      }
    
      .collapse-button {
        width: 16px;
        object-fit: contain;
        position: absolute;
        left: -16px;
        top: 0;
        bottom: 0;
        margin: auto;
        cursor: pointer;
      }
      .roomTypes{
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        border-radius: 4px;
        display: flex;
        padding: 8px;
        font-size: 16px;
        .roomType{
          margin-right: 10px;
          text-align: center;
          display: flex;
          align-items: center;
          cursor: pointer;
          .imgs{
            width: 16px;
            height: 16px;
            margin-right: 4px;
          }
          &:hover{
            color: #00D8C3;
          }
        }
        .act{
          color: #00D8C3;
        }
      }
      .breakStatus{
        display: flex;
        margin-top: 10px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        .store-row {
            width: 100%;
            display: flex;
            justify-content: space-between;
            padding: 8px;
            .store {
              width: 33%;
              display: flex;
              align-items: center;
              font-size: 16px;
              color: #FFFFFF;
              justify-content: center;
              letter-spacing: 1px;
              border-radius: 4px;
              padding: 0 16px;
              user-select: none;
              height: 32px;
              line-height: 32px;
        
              &:not(.offline) {
                cursor: pointer;
              }
        
              &:not(.offline).active {
                background: rgba(47, 248, 250, 0.1);
                color: rgba(47, 248, 250, 1);
              }
        
              &:not(.offline).abnormal {
                color: rgba(245, 63, 63, 15);
        
                &.active {
                  background: rgba(245, 63, 63, 0.15);
                }
        
                &:hover {
                  background: rgba(245, 63, 63, 0.15);
                }
              }
        
              &:not(.offline):hover {
                background: rgba(47, 248, 250, 0.15);
              }
        
              img {
                width: 22px;
                object-fit: contain;
                margin-right: 5px;
              }
        
              .spot {
                flex-shrink: 0;
                width: 10px;
                height: 10px;
                border-radius: 50%;
                margin-right: 5px;
                background: #C9CDD4;
              }
            }
          }
          .abnormal{
            color: rgba(245, 63, 63, 15);
            
              &.active {
                background: rgba(245, 63, 63, 0.15);
              }
            
              &:hover {
                background: rgba(245, 63, 63, 0.15);
              }
          }
        .breakCont{
          width: 80px;
          margin-right: 10px;
          color: #829199;
          font-size: 16px;
          border-right: 2px solid #303440;
          display: flex;
          align-items: center;
          span{
            color: #fff;
            margin-left: 4px;
            font-size: 20px;
            font-weight: bold;
          }
        }
        .breakNum{
          width: 120px;
          color: #829199;
          font-size: 16px;
          display: flex;
          align-items: center;
          span {
            color: #fff;
            margin-left: 8px;
            font-size: 20px;
            font-weight: bold;
          }
        }  
        .circle{
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 10px;
          margin-right: 9px;
        }
        .circle1{
          background: #00D8C3;
        }
        .circle2{
          background: #F53F3F;
        }
        .circle3 {
          background: #2FE82F;
        }
        .circle4 {
          background: #86909C;
        }
      }
  }
  .collapse-right {
    .collapse-button {
      left: 0;
      transform: scaleX(-1);
    }
    &.fold {
      .collapse-button {
        left: -16px;
        transform: scaleX(1);
      }
    }
  }
</style>
