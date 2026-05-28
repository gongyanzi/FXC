<template>
  <div class="shopDetail scrollWarrp">
    <div class="drawer__header">
      <div>
        <div class="head_title">
          <el-tooltip v-tipsDisplay placement="bottom">
            <div style="max-width:480px" v-html="shopDetails?.breakerInfo.breakerName" slot="content"/>
            <span>{{ shopDetails?.breakerInfo.breakerName}}</span>
          </el-tooltip>
        </div>
        <div class="head_txt">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="shopDetails?.breakerInfo.cascadeName" slot="content"/>
            <span>区域 {{ shopDetails?.breakerInfo.cascadeName}}</span>
          </el-tooltip>
        </div>
      </div>
      <i class="el-icon-close" @click="$emit('closeDrawer')"></i>
    </div>
    <div class="networkInfo scrollWarrp">
      <div class="title">
        <div class="title_left">
          <div class="title_line"></div>
          设备信息
        </div>
        <div class="title_right" @click="toggleExpand(0)">
          <span>{{ expandedPanel.includes(0) ? '收起' : '展开' }}</span>
          <i :class="[expandedPanel.includes(0) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
        </div>
      </div>
      <transition name="slide">
        <div v-if="expandedPanel.includes(0)" class="info-content">
          <div v-if="shopDetails?.breakerInfo" class="navcont">
            <div class="titNav">
              设备类型<span>{{ shopDetails?.breakerInfo.largeGroup || "--" }}</span>
            </div>
            <div class="titNav">
              设备型号<span>{{ shopDetails?.breakerInfo.largeType || "--" }}</span>
            </div>
            <div class="titNav">
              网关地址<span>{{ shopDetails?.breakerInfo.gateAddress || "--" }}</span>
            </div>
            <div class="titNav">
              通讯地址<span>{{ shopDetails?.breakerInfo.breakerAddress || "--" }}</span>
            </div>
          </div>
          <div class="nodata" v-else>暂无数据</div>
        </div>
      </transition>
    </div>
    <div class="networkInfo">
      <div class="title">
        <div class="title_left">
          <div class="title_line"></div>
          故障跳闸
        </div>
        <div class="title_right" @click="toggleExpand(1)">
          <span>{{ expandedPanel.includes(1) ? '收起' : '展开' }}</span>
          <i :class="[expandedPanel.includes(1) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
        </div>
      </div>
      <transition name="slide">
        <div v-if="expandedPanel.includes(1)" class="info-content">
          <div v-if="shopDetails?.electricFault">
            <div class="navcont">
              <div class="titNav">
                报警级别<p class="level_box" :class="shopDetails?.electricFault?.level === '高' ? 'red' 
                : shopDetails?.electricFault?.level === '中' ? 'orgin' 
                : shopDetails?.electricFault?.level === '低' ? 'blue' : ''">
                  {{ shopDetails?.electricFault?.level || "--" }}
                </p>
              </div>
              <div class="titNav">
                发生时间<span>{{ shopDetails?.electricFault?.time || "--" }}</span>
              </div>
            </div>
            <div class="navcont" v-for="(item, index) in shopDetails?.electricFault.list" :key="index">
              <div class="titNav_reason">
                报警原因<span>{{ item?.reason || "--" }}</span>
              </div>
              <div class="titNav_reason" style="display: flex;">
                报警详情 
                <ul>
                  <li v-for="(ele,i) in item.details" :key="i">
                    <el-tooltip v-tipsDisplay :content="ele" placement="top"> 
                      <span>{{ ele || "--" }}</span>
                    </el-tooltip>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="nodata" v-else>暂无数据</div>
       </div>
      </transition>
    </div>
    <div class="networkInfo">
      <div class="title">
        <div class="title_left">
          <div class="title_line"></div>
          违规用电
        </div>
        <div class="title_right" @click="toggleExpand(2)">
          <span>{{ expandedPanel.includes(2) ? '收起' : '展开' }}</span>
          <i :class="[expandedPanel.includes(2) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
        </div>
      </div>
      <transition name="slide">
        <div v-if="expandedPanel.includes(2)" class="info-content">
          <div v-if="shopDetails?.breachElectric">
            <div class="navcont">
              <div class="titNav">
                报警级别<p class="level_box" :class="shopDetails?.breachElectric?.level === '高' ? 'red' 
                : shopDetails?.breachElectric?.level === '中' ? 'orgin' 
                : shopDetails?.breachElectric?.level === '低' ? 'blue' : ''">
                  {{ shopDetails?.breachElectric?.level || "--" }}
                </p>
              </div>
              <div class="titNav">
                发生时间<span>{{ shopDetails?.breachElectric?.time || "--" }}</span>
              </div>
            </div>
            <div class="navcont" v-for="(item, index) in shopDetails?.breachElectric.list" :key="index">
              <div class="titNav_reason">
                报警原因<span>{{ item?.reason || "--" }}</span>
              </div>
              <div class="titNav_reason" style="display: flex;">
                报警详情 
                <ul>
                  <li v-for="(ele,i) in item.details" :key="i">
                    <el-tooltip v-tipsDisplay :content="ele" placement="top"> 
                      <span>{{ ele || "--" }}</span>
                    </el-tooltip>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="nodata" v-else>暂无数据</div>
        </div>
      </transition>
    </div>
    <div class="networkInfo">
      <div class="title">
        <div class="title_left">
          <div class="title_line"></div>
          电气预警
        </div>
        <div class="title_right" @click="toggleExpand(3)">
          <span>{{expandedPanel.includes(3) ? '收起' : '展开' }}</span>
          <i :class="[expandedPanel.includes(3) ? 'el-icon-arrow-up up' : 'el-icon-arrow-up down']"></i>
        </div>
      </div>
      <transition name="slide">
        <div v-if="expandedPanel.includes(3)" class="info-content">
          <div v-if="shopDetails?.electricOverLimit">
            <div class="navcont">
              <div class="titNav">
                报警级别<p class="level_box" :class="shopDetails?.electricOverLimit?.level === '高' ? 'red' 
                : shopDetails?.electricOverLimit?.level === '中' ? 'orgin' 
                : shopDetails?.electricOverLimit?.level === '低' ? 'blue' : ''">
                  {{ shopDetails?.electricOverLimit?.level || "--" }}
                </p>
              </div>
              <div class="titNav">
                发生时间<span>{{ shopDetails?.electricOverLimit?.time || "--" }}</span>
              </div>
            </div>
            <div class="navcont" v-for="(item, index) in shopDetails?.electricOverLimit.list" :key="index">
              <div class="titNav_reason">
                报警原因<span>{{ item?.reason || "--" }}</span>
              </div>
              <div class="titNav_reason" style="display: flex;">
                报警详情
                <ul>
                  <li v-for="(ele,i) in item.details" :key="i">
                    <el-tooltip v-tipsDisplay :content="ele" placement="top"> 
                      <span>{{ ele || "--" }}</span>
                    </el-tooltip>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="nodata" v-else>暂无数据</div>
        </div>
      </transition>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {Tooltip} from "element-ui"
export default {
  data() {
    return {
      expandedPanel: [0, 1, 2, 3],
      shopDetails: {}
    }
  },
  props: {
    breakInfo: {
      type: Object,
      default: ()=>{}
    }
  },
  components: {
    elTooltip: Tooltip
  },
  mounted(){
    this.getDetail()
  },
  methods: {
    toggleExpand(index) {
      // if (this.expandedPanel === index) {
      //   this.expandedPanel = null
      // } else {
      //   this.expandedPanel = index
      // }
      this.expandedPanel = this.expandedPanel.includes(index)   
        ? this.expandedPanel.filter(item => item !== index) 
        : [...this.expandedPanel, index]
    },
    goToWarningfault(dangerEvent) {
      if(dangerEvent.type == "故障"){
        this.$router.push({path: "/faultMag", query: {activeName: "0", faultIds: [dangerEvent.id]}})
      }else{
        this.$router.push({path: "/faultMag", query: {activeName: "1", warningIds: [dangerEvent.id]}})
      }
    },
    goToWarningRecords(dangerEvent) {
      this.$router.push({path: "/faultMag", query: {activeName: "1", warningIds: [dangerEvent.id]}})
    },
    getDetail(){
      http(api.breakerManageDetails, {breakerCode: this.breakInfo.breakerCode}).then(res => {
        this.shopDetails = res || {}
      })
    }
  }
}
</script>
<style lang="less" scoped>
.shopDetail {
  overflow-y: scroll;
  .drawer__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    padding: 24px;

    .head_title {
      font-size: 20px;
      line-height: 20px;
      font-weight: bold;
      color: var(--fontColorTitle);
      span {
        cursor: pointer;
        margin-right: 32px;
        display: inline-block;
        max-width: 500px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
    }

    .head_txt {
      font-size: 14px;
      line-height: 14px;
      margin-top: 16px;
      color: var(--fontColorRegular);

      span {
        margin-right: 32px;
        display: inline-block;
        max-width: 500px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
    }
    .el-icon-close{
      font-size: 24px; 
      cursor: pointer;
    }
  }
  .head-tit{
    display: flex;
    justify-content: space-between;
    .shopInfo {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    /deep/.el-button{
      padding: 0 !important;
    }
  }
  .title {
    font-size: 20px;
    color: var(--fontColorTitle);
    display: flex;
    align-items: center; 
    justify-content: space-between; 
    .title_left{
      display: flex;
      align-items: center; 
      .title_line{
        width: 4px;
        height: 20px;
        background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
        border-radius: 2px;
        margin-right: 8px;
      }
    }
    .title_right{
      display: flex;
      align-items: center; 
      cursor: pointer;
      .el-icon-arrow-up{
        font-size: 16px;
        margin-left: 2px;
        &.up {
          transform: rotate(0deg);
          transition: transform .3s ease-in-out;
        }

        &.down {
          margin-top: 5px;
          transform: rotate(180deg);
          transition: transform .3s ease-in-out;
        }
      }
    }
  }
  .networkInfo{
    margin: 24px;
    // max-height: 450px;
    // min-height: 140px;
    overflow: auto;
    overflow-x: hidden;
    .navcont{
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      overflow-x: hidden;
      
      .titNav,.titNav_reason{
        width: 50%;
        color: var(--fontColorRegular);
        font-size: 16px;
        line-height: 22px;
        margin-top: 16px;
        span{
          margin: 0 0 0 20px;
          color: var(--fontColorTitle);
        }
      }
      .titNav_reason{
        width: 100%;
        ul{
          margin: 0;
          padding: 0;
          list-style: none;
          li{
            span{
              cursor: pointer;
              display: block;
              width: 620px;
              color: var(--fontColorTitle);
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
              margin-bottom: 10px;
            }
          }
        }
      }
    }
    .nodata{
      line-height: 80px;
      text-align: center;
    }
  }
}
.level_box{
  display: inline-block;
  margin-left: 20px;
  width: 32px;
  height: 32px;
  text-align: center;
  line-height: 32px;
  border-radius: 16px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  font-size: 14px;
  &.red{
    color: #FF3344;
    background: rgba(255,51,68,0.1);
    border: 1px solid rgba(255,51,68,0.2);;
  }
  &.orgin{
    color: #FF9933;
    background: rgba(255,153,51,0.1);
    border: 1px solid rgba(255,153,51,0.2);
  }
  &.blue{
    color: #3399FF;
    background: rgba(51,153,255,0.1);
    border: 1px solid rgba(51,153,255,0.2);
  }
}
// 展开收起动画
.slide-enter-active, .slide-leave-active {
  transition: all 0.4s ease;
  max-height: 500px;
  overflow: hidden;
}
.slide-enter, .slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}
::v-deep .el-icon-arrow-up:before {
  content: "\E6E1";
}
</style>
