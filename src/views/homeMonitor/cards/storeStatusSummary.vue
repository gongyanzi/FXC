<template>
  <div class="storeStatusSummary collapse-right" :class="[collapse ? 'fold' : 'expand']">
    <img :src="require('@/assets/dark/center/collapse-expand.png')" class="collapse-button" @click="handleCollapse" />
    <div class="roomTypes_right">
    <div class="roomTypes">
      <div v-for="(item, index) in roomList" :key="index">
        <el-tooltip v-tipsDisplay placement="top" :content="item?.name + ' (' + item?.count + ')'"> 
          <div class="roomType"  @click="getRoomId(item)" :class="selectType == item.roomType?'act':''">
            {{ item?.name }} ({{ item?.count}})
          </div>
        </el-tooltip>
      </div>
    </div>
    <div class="breakStatus">
      <div class="store-row">
        <div v-for="(storeRow, i) in stores" :key="i">
          <el-tooltip v-tipsDisplay placement="bottom" :content="storeRow?.name + ' (' + storeRow?.count + ')'"> 
            <div class="store" @click="handleStoreTypeClick(storeRow.type)"
              :class="[selectedStoreType === storeRow.type && 'active']">
                <span class="spot" v-if="storeRow.type === 'offline'"></span>
                {{ storeRow.name }}({{ storeRow.count || 0 }})
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
export default {
  data(){
    return {
      collapse: false,
      roomList: [],
      resData: {},
      selectType: "-1",
      selectedStoreType: "-1"
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("fireStore", ["alarmStatics"]),
    stores() {
      const {equipmentCount, normal, abnormal} = this.resData || {}
      return [
        {name: "全部", count: equipmentCount, type: "-1"},
        {name: "正常", count: normal, type: "0"},
        {name: "异常", count: abnormal, type: "1"}
      ]
    }
  },
  mounted(){
    this.getRoomList()
  },
  methods: {
    ...mapMutations("fireStore", ["setAlarmStatics"]),
    ...mapMutations("login", ["cancelRequest"]),
    handleCollapse() {
      this.collapse = !this.collapse
    },
    handleStoreTypeClick(type) {
      this.selectedStoreType = type
      this.$emit("changeStoreType", type)
    },
    getRoomId(item){
      this.selectType = item.roomType
      this.getRoomList()
      this.$emit("changeRoomType", item.roomType)
    },
    getRoomList(){
      http(api.roomTypeCount, {projectId: this.getStationCode, roomType: this.selectType})
        .then(res=>{
          res.list.unshift({
            name: "全部",
            roomType: "-1",
            count: res.roomCount
          })
          this.resData = res
          this.roomList = res.list.slice(0, 6) || []
          const {roomCount, abnormal: alarmRoomCount, normal: unhandledAlarmCount} = res
          this.setAlarmStatics({...this.alarmStatics, roomCount, alarmRoomCount, unhandledAlarmCount})
        })
    }
  }
}
</script>
<style lang="less" scoped>
.storeStatusSummary{
  background: var(--cardLayoutBg);
  border: 1px solid var(--border);
  border-radius: 16px;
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
  .roomTypes_right{
    padding: 10px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
  }
  .roomTypes{
    width: 100%;
    border-radius: 4px;
    display: flex;
    font-size: 16px;

    .roomType{
      cursor: pointer;
      width: 80px;
      height: 40px;
      text-align: center;
      line-height: 40px;
      border-radius: 8px;
      background: var(--backgroundTransparent10);
      border: 1px solid var(--border);
      color: var(--fontColorTitle);
      margin-right: 10px;
      padding: 0 5px;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;

      &:hover {
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColor);
        color: var(--themeColor);
      }
    }
    .act{
      background: var(--themeColorAlpha10Per);
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
    }
  }
  .breakStatus{
    display: flex;
    flex-direction: column;
    .store-row {
      width: 100%;
      display: flex;

      .store {
        width: 80px;
        height: 40px;
        line-height: 40px;
        text-align: center;
        font-size: 16px;
        letter-spacing: 1px;
        user-select: none;
        border-radius: 8px;
        background: var(--backgroundTransparent10);
        border: 1px solid var(--border);
        color: var(--fontColorTitle);
        margin-right: 10px;
        padding: 0 5px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
  
        &:not(.offline) {
          cursor: pointer;
        }
  
        &:not(.offline).active {
          background: var(--themeColorAlpha10Per);
          border: 1px solid var(--themeColor);
          color: var(--themeColor);
        }
  
        &:not(.offline):hover {
          background: var(--themeColorAlpha10Per);
          border: 1px solid var(--themeColor);
          color: var(--themeColor);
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
