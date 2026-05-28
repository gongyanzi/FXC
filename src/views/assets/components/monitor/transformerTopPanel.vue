<template>

  <div class="breaker-top">
    <div class="breaker-top-panel">
      <div class="asset-left-wrapper room" >
        <div class="asset-pic-wrapper content-bg card transformer room" >
          <img :src="pic" class="asset-pic card content-bg asset-pic-nofit"
            @error="handleDomainPicError" />
          <span v-if="!pic" class="no-img-text">暂无图片</span>
          
        </div>
        <div class="asset-des-transformer">
          <transformer-load-rate ref="loadRate" :capacity="transformerData.kva"
            :inspecting-power="transformerData.apparentPower" :primary-voltage="transformerData.primaryVoltage"
            :secondary-voltage="transformerData.secondaryVoltage" :load-rate="transformerData.loadRate" 
            :colorList="transformerData.thresholdList" class="load-rate-panel" />
          </div>
      </div>
      <div class="right-wrapper">
        <div class="right-top">
          <div class="top-title bot-line" >
            <iw-tooltip :content="baseInfo.domainName" placement="top-start">
              <span class="name overflow">{{ baseInfo.domainName }}</span>
            </iw-tooltip>
            <span class="name-des">
              {{ ' 总称：' + baseInfo.breakerLargeTypeName }}
            </span>
            <span class="divider"></span>
            <span>型号： {{ baseInfo.model }}</span>
              <span class="divider"></span>
              <!-- <span>类型：{{ isOil ? "油浸式变压器" : "干式变压器" }}</span> -->
          </div>
        </div>
        <transformer-top-panel-bottom ref="transformerComponent" :isOil="isOil" 
        :temperatureData="temperatureData" :data="transformerRightBotData" />
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {filter,  get,  replace} from "lodash"
import {mapGetters} from "vuex"
import {
  isTransformer
} from "../../../../utils/breakers"
import bus from "../../../../components/common/bus"
import TransformerLoadRate from "./transformerLoadRate"
import TransformerTopPanelBottom from "./transformerTopPanelBottom"
import IwTooltip from "../../../../components/iw/iwTooltip"

const defaultTabContent = {
  diagnosisInfo: [],
  statusInfo: [],
  protectionParameters: [],
  basic: []
}

export default {
  name: "transformerTopPanel",
  inject: ["domain", "updateIsOnline"],
  props: {
    transformerData: {}
  },
  components: {
    TransformerLoadRate,
    TransformerTopPanelBottom,
    IwTooltip
  },
  data() {
    return {
      loading: false,
      transformerRightBotData: {},
      temperatureData: {},
      topPanelData: {},
      activeTab: "statusInfo",
      pdfLoadInfo: {
        averageDailyLoad: null,
        maximumDailyLoad: null,
        loadRatio: null
      },
      tabContent: {...defaultTabContent},
      openClosed: false,
      tabs: [],
      baseInfo: {
        pic: "",
        openPic: "",
        closePic: "",
        utilizationRate: 0
      },
      isOil: true,
      linkOnlineInfo: {},
      showMVLoadRate: false,
      showEnv: false,
      operationInfo: "",
      showPassword: true
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isTransformer() {
      return isTransformer(this.domain.type)
    },
    pic() {
      const {pic, openPic, closePic} = this.baseInfo
      const picName = this.isBreakerOpen ? openPic || pic : closePic || pic
      return picName ? this.$imageUrls + picName : ""
    }
  },
  mounted() {
    bus.$on("refreshRealTime", ()=>{
      this.loadOtherData() 
    })
    this.loadData()
    console.log(this.transformerData)
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    click3D() {
      window.open("http://116.63.171.151:8082/#/")
    },
    refresh() {
    },
    handleDomainPicError(e) {
      const pic = replace(e.target.src, this.$imageUrls, "")
      const breakerPic = get(this.topPanelData, "domainBreaker.pic")
      if (breakerPic && pic !== breakerPic) {
        e.target.src = this.$imageUrls + breakerPic
      } else if (this.isMediumVoltageCabinet) {
        e.target.src = this.$loadImg("/new/cabinet-no-img.svg")
        e.target.onerror = null
      } else {
        e.target.src = this.$loadImg("/new/no-img.svg")
        e.target.onerror = null
      }
    },
    getValue(path) {
      return this.$formatUiValue(get(this.topPanelData, path))
    },
    loadTopPanelData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryOneLineAndLockStatusSingle, obj).then(res => {
        // runningFlag 1 合闸 0 分闸
        this.linkOnlineInfo = res
      }).finally(()=>{
      })
      
    },
    loadTransformerData() {
      this.loadTransformerRightBottomData()
    },
    loadTransformerRightBottomData() {
      http(api.electricalBYQTemperature, {domainCode: this.domain.code}).then(res => {
        this.temperatureData = res || {}
      })
      http(api.electricalBYQAlert, {domainCode: this.domain.code}).then(res => {
        this.transformerRightBotData = res || {}
      })
      http(api.queryBreakerFailuresWarningTemperatureHumidity, {domainCode: this.domain.code}).then(res => {
        this.topPanelData = res
      }).finally(() => {})
    },
    loadOtherData() {
      let obj = {domainCode: this.domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
      this.loadTopPanelData()
      this.loadBaseData()
      this.loadTransformerData()
    },
    loadBaseData() {
      http(api.queryBreakerBasicInfoSingle, {domainCode: this.domain.code}).then(res => {
        this.baseInfo = res
        this.isOil = this.isTransformer ? filter(this.baseInfo?.domainParams, 
          {"paramKey": "byqType"})[0].paramValue == "GS" ? false : true : true
      })
    },
    loadData() {
      this.loadTopPanelData()
      this.loadBaseData()
      this.loadTransformerData()
    },
    fatherClosed() {
      this.openClosed = false
    }
  },
  watch: {
    "domain.code"() {
      this.tabContent = {...defaultTabContent}
      this.tabs = []
      this.activeTab = ""
      this.isBreakerClose = false
      this.isBreakerOpen = false
      this.showMVLoadRate = false
      this.showPassword = true
      this.loadData()
    },
    topPanelData: {
      deep: true,
      handler() {
        bus.$emit("breakFaultWarnOperationState", {...this.topPanelData, code: this.domain.code})
      }
    },
    transformerData: {
      immediate: true,
      handler() {
        if (this.isTransformer) {
          this.$set(this.topPanelData, "warnNum", this.transformerData.warnNum)
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../less/topPanel.less";
/deep/.asset-des-transformer{
  width: 250px!important;
  height: 100%!important;
  position: unset!important;
  .load-rate-panel{
    border: none;
    border-left: 1px solid var(--border);
    border-radius: 0 8px 8px 0;
    flex-direction: column;
    background-color: var(--background2ndLvContainer);
  }
}
</style>
