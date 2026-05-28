<template>
  <div class="info_window" v-loading="loading">
    <div class="info_window_top">
      <!-- <div class="info_title">
        <span>{{detailData.breakerName}}</span>
        <span @click="goEventListPage">更多<i class="el-icon-arrow-right"></i></span>
      </div> -->
      <i class="el-icon-close" @click="handleClose"></i>
    </div>
    <div class="info_window_bottom"  >
      <div class="arrow_left">
        <i class="el-icon-arrow-left" :class="{ disabled: currentPage <= 1 }" @click="handlePrevPage"/>
      </div>
      <div class="carousel_container" >
        <div class="info_content" v-for="(item, index) in this.currentStore.eventId" :key="item" 
         :class="{ 'active': index === currentIndex }">
          <div class="info_title">
            <el-tooltip v-tipsDisplay placement="bottom"> 
              <div style="max-width:480px" v-html="detailData.breakerName" slot="content"></div>
              <span class="info_value">{{detailData.breakerName|| '--'}}</span>
            </el-tooltip>
            <span class="more" @click="goEventListPage">更多<i class="el-icon-arrow-right"></i></span>
          </div>
          <div class="info_content_item">
            <p>
              <span class="info_content_item_label">区域</span>
              <el-tooltip v-tipsDisplay placement="bottom"> 
                <div style="max-width:480px" v-html="detailData.breakerPath" slot="content"></div>
                <span class="info_content_item_value tipsDisplay">{{detailData.breakerPath}}</span>
              </el-tooltip>
            </p>
            <p>
              <span class="info_content_item_label">发生时间</span>
              <span class="info_content_item_value">{{detailData.createTime}}</span>
            </p>
            <p>
              <span class="info_content_item_label">报警等级</span>
              <span class="info_content_item_value"
              :class="detailData.levelDesc === '高' ? 'red' 
                : detailData.levelDesc === '中' ? 'orgin' 
                : detailData.levelDesc === '低' ? 'blue' : ''">{{detailData.levelDesc}}</span>
            </p>
            <p>
              <span class="info_content_item_label">报警原因</span>
              <el-tooltip v-tipsDisplay :content="content" placement="bottom"> 
                <span class="info_content_item_value tipsDisplay">{{content}}</span>
              </el-tooltip>
            </p>
          </div>
        </div>
      </div>
      <div class="arrow_right">
        <i class="el-icon-arrow-right" :class="{ disabled: currentPage >= totalPage }" @click="handleNextPage" />
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {Tooltip} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import bus from "components/common/bus"
export default {
  name: "infoWindow",
  data() {
    return {
      loading: false,
      currentPage: 1,
      detailData: {},
      currentIndex: 0, // 轮播当前索引
      currentStore: {}
    }
  },
  components: {
    elTooltip: Tooltip
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    totalPage() {
      return this.currentStore.eventId?.length
    },
    content() {
      return this.detailData.alarmReason?.join(",")
    }
    // currentInfo() {
    //   return this.detailData[this.currentPage - 1] || {}
    // }
  },
  watch: {
    currentInfo() {
      bus.$emit("mapInfoWindowDataChange", this.currentInfo)
    },
    currentStore() {
      console.log("currentStore", this.currentStore)
      this.detailData = {}
      this.currentIndex = 0
      this.currentPage = 1
      this.getdata(0)
    }
  },
  mounted() {
    bus.$on("mapInfoWindowDataChange", (data) => {
      this.currentStore = data
      this.getdata(0)
    })
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleClose() {
      bus.$emit("mapInfoWindowClose")
    },
    goEventListPage() {
      this.$router.push("/faultMag")
    },
    getdata(index) { 
      this.loading = true
      this.cancelRequest(api.mapPointDetail?.url)
      http(api.mapPointDetail, {
        projectId: this.getStationCode, 
        eventId: this.currentStore?.eventId?.length > 0 ? this.currentStore?.eventId[index] : 0
      }).then(res => {
        this.loading = false
        this.detailData = res
      })
    },
    handlePrevPage() {
      if (this.currentPage <= 1) {
        return 
      }
      this.currentIndex = (this.currentIndex - 1 + this.currentStore.eventId?.length) 
        % this.currentStore.eventId?.length
      this.currentPage--
      console.log(this.currentIndex)
      
      this.getdata(this.currentIndex)
    },
    handleNextPage() {
      if (this.currentPage >= this.totalPage) {
        return 
      }
      this.currentIndex = (this.currentIndex + 1) % this.currentStore.eventId?.length
      this.currentPage++
      this.getdata(this.currentIndex)
    }
  }
}
</script>

<style lang="less" scoped>
.info_window {
  width: 360px;
  height: 230px;
  background: var(--infowindowBg);
  background: url('../../../assets/dark/homeCenter/infowindowbg.png');
  box-shadow: 0px 8px 20px 0px var(--backgroundotherTransparent80);
  border-radius: 8px;
  border: 1px solid var(--border);
  backdrop-filter: blur(8px);
  position: relative;
  .info_window_top {
    // display: flex;
    // align-items: center;
    // justify-content: space-between;
    // padding: 35px 24px;
    width: 100%;
    height: 40px;
    line-height: 40px;
    text-align: right;
    padding: 0 10px;
    z-index: 1;
    position: absolute;
    color: var(--fontColorSecondary);
    .info_title{
      text-align: left;
      display: flex;
      align-items: baseline;
      span:nth-of-type(1){
        font-family: PingFangSC, PingFang SC;
        font-weight: 600;
        font-size: 20px;
        color: var(--fontColorTitle);
      }
      span:nth-of-type(2){
        cursor: pointer;
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 16px;
        color: var(--fontColorSecondary);
        margin-left: 20px;
      }
    }
    i{
      cursor: pointer;
      font-size: 16px;
      color: var(--fontColorTitle);
      transition: all 0.3s;
    }
  } 
  .info_window_bottom {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    // padding: 0 10px;
    // padding-top: 60px;
   
    .arrow_left,
    .arrow_right {
      width: 40px;
      height: 100%;
      line-height: 222px;
      font-size: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      i{
        cursor: pointer;
        color: var(--fontColorTitle);
        transition: all 0.3s;
      }

      .el-icon-arrow-left.disabled,
      .el-icon-arrow-right.disabled{
        color: var(--fontColorDisabled);
        cursor: not-allowed;
      }
    }
    // 轮播容器样式
    .carousel_container {
      width: calc(100% - 80px);
      height: 100%;
      overflow: hidden;
      position: relative;
      margin-top: 24px;
    }
    .info_content{
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.5s ease-in-out;

      // 激活状态样式
      &.active {
        opacity: 1;
        transform: translateX(0);
        z-index: 10;
      }

      .info_title{
        text-align: left;
        margin: 16px 0 24px 0;
        display: flex;
        align-items: center;
        .info_value{
          display: inline-block;
          font-family: PingFangSC, PingFang SC;
          font-weight: 600;
          font-size: 20px;
          color: var(--fontColorTitle);
          width: 220px;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
        }
        .more{
          cursor: pointer;
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 16px;
          color: var(--fontColorSecondary);
          margin-left: auto;
        }
      }
      .info_content_item{
        p{
          display: flex;
          margin-bottom: 12px;
          .info_content_item_label{
            display: inline-block;
            width: 70px;
            text-align: left;
            font-size: 16px;
            color: var(--fontColorSecondary);
            margin-right: 12px;
          }
          .info_content_item_value{
            font-size: 16px;
            color: var(--fontColorTitle);
          }
          .tipsDisplay{
            text-align: left;
            display: inline-block;
            width: 200px;
            white-space: nowrap;
            text-overflow: ellipsis;
            overflow: hidden;
          }
          .red{
            color: #FF3344;
          }
          .orgin{
            color: #FF9933;
          }
          .blue{
            color: #3399FF;
          }
        }
      }
    }
  }
}
</style>
