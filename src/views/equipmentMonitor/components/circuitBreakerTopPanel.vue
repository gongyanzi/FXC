<template>
  <div class="circuitBreakerTopPanel" v-loading="loading">
    <div class="circuitBreakerTopPanel_left">
      <div :class="basicObj.offlineType == '0'? 'offBtn' : 'onBtn'">
        <p class="point"></p>
        <p class="onOffBtn_text">{{ basicObj.offlineType == "0"? "离线" : "在线" }}</p>
      </div>
      <!-- <img :src=imageSrc alt="" class="circuit_img"> -->
      <el-image
        :src="imageSrc"
        :preview-src-list="[imageSrc]"
        fit="contain"
        class="circuit_img"
        :lazy="true"
      >
        <div slot="error" class="image-slot">
          <span class="nopic">暂无图片</span>
        </div>
        <div slot="placeholder" class="image-placeholder">
          <i class="el-icon-loading"></i>
        </div>
      </el-image>
      <span class="nopic" v-if="!basicObj?.pic">暂无图片</span>
      <div v-if="basicObj.bottom" :class="basicObj.lockStatus == '0'? 'lockBtn' : 'unlockBtn'">
        {{ basicObj.lockStatus == "0"? "分闸" : "合闸" }}</div>
    </div>
    <div class="circuitBreakerTopPanel_right">
      <div class="topPanel_right_title">
        <el-tooltip v-tipsDisplay placement="bottom">
          <div style="max-width:480px" v-html="basicObj.breakerName" slot="content"/>
            <p class="title_text">{{ basicObj.breakerName}}</p>
        </el-tooltip>
        <p class="subtitle_text">设备类型：{{ basicObj.breakerLargeGroupName }}</p>
        <p class="line"></p>
        <p class="subtitle_text">设备型号： {{ basicObj.breakerLargeTypeName }}</p>
        <div v-if="realTimeList?.length > 0 && realTimeList[0]?.createTime !== '--'" class="data_update">
          数据更新时间：{{ realTimeList[0]?.createTime }}</div>
      </div>
      <div class="topPanel_right_line"></div>
      <realTimeData v-if="realTimeList?.length > 0" :realTimeList="realTimeList"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Tooltip, Image} from "element-ui"
import realTimeData from "../common/realTimeData.vue"
export default {
  name: "circuitBreakerTopPanel",
  props: {
    treeNodeData: Object
  },
  components: {
    elTooltip: Tooltip,
    elImage: Image,
    realTimeData
  },
  data() {
    return {
      loading: false,
      basicObj: {},
      realTimeList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    // imageSrc() {
    //   return require("@/assets/white/equipDefaultImg/" + this.treeNodeData.breakerLargeType + ".png")
    // }
    imageSrc() {
      return this.basicObj.pic ?  this.$imageUrls + this.basicObj.pic : this.$loadImg("/new/no-img.svg")
    }
  },
  watch: {
    treeNodeData: {
      handler() {
        this.fetchAllData()
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    async fetchAllData() {
      this.loading = true
      this.basicObj = {}
      this.realTimeList = []
      try {
        const [basicRes, realTimeRes] = await Promise.all([
          this.fetchBasicDetail(),
          this.fetchRealTimeData()
        ])
        this.loading = false
        this.basicObj = basicRes || {}
        this.realTimeList = realTimeRes || []
      } catch (error) {
        this.loading = false
        this.basicObj = {}
        this.realTimeList = []
      } finally {
        this.loading = false
      }
    },
    fetchBasicDetail() {
      const params = {breakerCode: this.treeNodeData.breakerCode}
      return http(api.equipmentBasicDetail, params)
    },
    fetchRealTimeData() {
      const params = {breakerCode: this.treeNodeData.breakerCode}
      return http(api.equipmentRealTimeData, params)
    }
  }
}
</script>

<style scoped lang="less">
.circuitBreakerTopPanel {
  width: 100%;
  height: 100%;
  padding: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .circuitBreakerTopPanel_left{
    position: relative;
    width: 264px;
    height: 100%;
    box-shadow: 0px 8px 20px 0px rgba(0,0,0,0.06);
    border-radius: 8px;
    margin-right: 24px;
    padding: 16px;
    .onBtn,.offBtn{
      position: absolute;
      width: 56px;
      height: 24px;
      line-height: 24px;
      background: var(--themeColorAlpha10Per);
      border-radius: 12px;
      border: 1px solid var(--themeColor);
      display: flex;
      align-items: center;
      padding: 0 8px;
      z-index: 1;
      .point{
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--themeColor);
      }
      .onOffBtn_text{
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: var(--themeColor);
        margin-left: 2px;
      }
    }
    .offBtn{
      background: rgba(130,140,153,0.1);
      border: 1px solid rgba(130,140,153,1);
      .point{
        background: rgba(130,140,153,1);
      }
      .onOffBtn_text{
        color: rgba(130,140,153,1);
      }
    }
    // .circuit_img{
    //   width: 100%;
    //   height: 70%;
    //   position: absolute;
    //   left: 50%;
    //   top: 50%;
    //   transform: translate(-50%, -50%);
    //   object-fit: contain;
    // }
    .nopic{
      position: absolute;
      left: 50%;
      top: 78%;
      transform: translate(-50%, 0);
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      font-size: 14px;
      color: var(--fontColorSecondary);
    }
    .lockBtn,.unlockBtn{
      width: 56px;
      height: 24px;
      text-align: center;
      line-height: 24px;
      background: var(--themeColorAlpha10Per);
      border-radius: 12px;
      border: 1px solid var(--themeColor);
      color: var(--themeColor);
      position: absolute;
      left: 50%;
      top: 87%;
      transform: translate(-50%, 0);
    }
    .unlockBtn{
      background: rgba(255,51,68,0.1);
      border: 1px solid rgba(255,51,68,1);
      color: rgba(255,51,68,1);
    }
  }
  .circuitBreakerTopPanel_right{
    flex: 1;
    height: 100%;
    .topPanel_right_title{
      display: flex;
      align-items: center;
      .title_text{
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 24px;
        color: var(--fontColorTitle);
        margin-right: 24px;
        cursor: pointer;
        max-width: 250px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
      .line{
        width: 1px;
        height: 16px;
        background: var(--border);
        margin: 0 16px;
      }
      .subtitle_text{
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 16px;
        color: var(--fontColorSecondary);
      }
      .data_update{
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 16px;
        color: var(--fontColorSecondary);
        margin-left: auto;
      }
    }
    .topPanel_right_line{
      width: 100%;
      height: 1px;
      background: var(--border);
      margin: 24px 0;
    }
    .nodata{
      text-align: center;
      height: calc(100% - 80px);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
// 添加 el-image 相关样式
.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  
  .el-icon-loading {
    font-size: 24px;
    margin-bottom: 8px;
    color: var(--themeColor);
  }
  
  span {
    font-size: 14px;
  }
}

.image-slot {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 修复 el-image 组件样式
.circuit_img {
  width: 100%;
  height: 70%;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  
  ::v-deep .el-image {
    width: 100%;
    height: 100%;
    
    .el-image__inner {
      object-fit: contain;
    }
    
    .el-image__error,
    .el-image__placeholder {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

