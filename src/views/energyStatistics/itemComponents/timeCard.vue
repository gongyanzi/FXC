<template>
  <div :class="['time-card',rightData&&(rightData.length==2||rightData.length==3)&&'flex-start']">
    <div class="time-card-item" v-for="(item,index) in rightData" :key="index">
      <div class="top-title">
        <span :class="['left-icon',`${item.type}`]">{{showName(item.type).slice(0,1)}}</span>
        <span>{{showName(item.type)}}</span>
      </div>
      <p class="value">
        {{$formatUiValue(item.value)}} <span class="unit">{{item.unit}}</span>
      </p>
      <p class="proportion">占比：{{item.ratio}}%</p>
    </div>
  </div>
</template>

<script>
import {COLOR_MAP} from "../js/colorMap"
export default {
  props: {
    rightData: {
      type: Array
    }
  },
  computed: {
    showName(){
      return (type)=>{
        return COLOR_MAP[type].name
      }
    }
  }
}
</script>

<style lang="less" scoped>
.time-card{
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  &.flex-start{
      justify-content: flex-start;
    }
  &-item{
    height: 136px;
    padding: 16px 20px 24px;
    background: var(--backgroundWhole);
    border-radius: 4px;
    flex: 1;
    max-width: 200px;
    &+.time-card-item{
      margin-left: 17px;
    }
    .top-title{
      font-size: 14px;
      font-weight: 600;
      color: var(--fontColorTitle);
      line-height: 14px;
      margin-bottom: 14px;
      margin-top: 5px;
      .left-icon{ 
        margin-right: 8px;
        background: #F2303F;
        padding: 2px 4px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: normal;
        color: var(--background1stLvContainer);
        &.peak{
          background: #F2A230;
        }
        &.flat{
          background: #00AAFF;
        }
        &.valley{
          background: #00D8C3;
        }
        &.deep{
          background: #A1AAB3;
        }
        &.whole{
          background: #B3DAFF;
        }
      }
    }
  
    .value{
      font-size: 2rem;
      font-weight: bold;
      color: var(--fontColorTitle);
      line-height: 3rem;
      margin-bottom: 16px;
      white-space: nowrap;
      .unit{
        font-size: 14px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        color: var(--fontColorTitle);
        line-height: 14px;
      }
    }
  
    .proportion{
      font-size: 14px;
      font-weight: 400;
      color: var(--fontColorRegular);
      line-height: 14px;
      white-space: nowrap;
    }
  }
}

</style>
