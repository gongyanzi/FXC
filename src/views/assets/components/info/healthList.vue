<template>
  <div class="healthy-box">
    <p class="title">健康度</p>
    <div class="healthy-list">
      <div class="healthy-item" v-for="item in healthyList" :key="item.paramKey">
        <span class="left-label">{{item.paramKey}}</span>
        <el-progress class="progress el-bg-inner-running" :percentage="item.paramValue"></el-progress>
      </div>
    </div>
  </div>
</template>

<script>
import {Progress} from "element-ui"
import {filter, isNull} from "lodash"
export default{
  name: "healthyList",
  props: {
    healthyInfo: {
      type: Array
    }
  },
  components: {
    elProgress: Progress
  },
  computed: {
    healthyList(){
      return filter(this.healthyInfo, (item)=>!isNull(item.paramValue))
    }
  },
  data() {
    return {
      
    }
  }
}

</script>

<style lang="less" scoped>
.healthy-box{
  display: flex;
  flex-direction: column;
  width: 220px;
  padding:  16px;
  height: fit-content;
  background: var(--background1stLvContainer);
  box-shadow: 0px 4px 8px 0px var(--backgroundTransparent10);
  border-radius: 4px;
  border: 1px solid var(--border);
  .title{
    font-size: 14px;
    font-weight: bold;
    color: var(--fontColorTitle);
    line-height: 14px;
    margin-bottom: 10px;
  }
  .healthy-list{
    .healthy-item{
      display: flex;
      width: 100%;
      .left-label{
        width: 60px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .progress{
        flex: 1;
        /deep/ .el-progress-bar__inner {
          background-image: linear-gradient(to right, rgba(255, 124, 97, 1),rgba(255, 213, 128, 1),var(--themeColor)) !important;
        }
        /deep/ .el-progress-bar__outer {
          background-color: var(--themeColorAlpha20Per) !important;
        }
        /deep/ .el-progress__text {
          font-size: 14px !important;
          position: absolute;
          right: 0;
          color: var(--themeColor)!important;
        }
      }
    }
  }
}

</style>
