<template>
  <div class="basic-info-panel">
    <div class="basic-info-panel-left border-radius-8">
      <div class="asset-pic-wrapper content-bg">
        <div class="top-state-bar">
          <div>
            <span :class="['state','state-'+basicInfo.isOnLine]" v-if="basicInfo.isRunState">
              <!-- <span class="marker">•</span> -->
              <svg-icon icon-class="online-state" :class-name="getStateIcon(basicInfo.isOnLine)"></svg-icon>
              {{basicInfo.isOnLine==0?'离线':basicInfo.isOnLine==1?'在线':basicInfo.isOnLine==2?'未投入':'--'}}</span>
          </div>
          <span @click="handleShowHealthy" v-if="hasHealthy">
            <svg-icon icon-class="healthy-icon" class-name="bar-icon"></svg-icon>
          </span>
          <health-list v-if="showHealthy" :healthy-info="healthyList" class="healthy-wrapper"></health-list>
        </div>
        <template v-if="isArea">
          <img v-if="basicInfo.domainType == 'D01'" :src="$imageUrls + getItemIcon('projectPic')" @error="handleDomainPicError" class="asset-pic"/>
          <img v-else :src="$imageUrls + getItemIcon('pic')" class="asset-pic"
             @error="handleDomainPicError"/>
        </template>
        <img v-else-if="basicInfo.domainType == '06'" :src="$loadImg('/icon/returnSetImg.png')" class="asset-pic"/>
        <img v-else :src="$imageUrls + basicInfo.pic" class="asset-pic"
             @error="handleDomainPicError"/>
        <!-- <span v-if="!basicInfo.domainPic && !!basicInfo.pic && basicInfo.domainType != '06'"
              class="no-img-des">暂无图片</span> -->
        <div class="bot-area-bar" v-if="hasLocation||!isArea">
          <div  :class="{ topBorder: basicInfo.domainPic }"
              class="asset-location border-radius-8">
            <svg-icon icon-class="assets-address" class-name="path-icon"/>
            <iw-tooltip :content="$formatUiValue(isArea? areaAddress:basicInfo.address)" placement="bottom">
              <span class="address">{{$formatUiValue(isArea? areaAddress:basicInfo.address) }}</span>
            </iw-tooltip>
          </div>
          <svg-icon icon-class="assets-qrcode" class-name="qrcode-icon"></svg-icon>
        </div>
      </div>
    </div>

    <div v-for="(card, index) in cards" :key="index" class="basic-info-card border-radius-8 content-bg">
      <img :src="$loadImg(card.background)" class="card-bg"/>
      <div class="card-title">
        <svg-icon :icon-class="card.icon" class-name="title-pic"></svg-icon>
        <span class="title-text">{{ card.title }}</span>
      </div>
      <ul class="card-items scrollWarrp">
        <template v-if="isArea">
          <div v-if="isProjectExpand(card)">
            <div v-for="ite in basicInfo.extendList" :key="ite.systemName+'pro'">
              <p class="spec-title">
                <svg-icon :icon-class="getExpendIcon(ite)" class-name="spec-title-icon"></svg-icon>
                {{ite.systemName}}
              </p>
              <li v-for="it in ite.paramList" :key="it.paramKey">
                <div class="item-content">
                <span class="item-label"><span class="marker">•</span>{{getTitleName(it.paramKey,'name')}}</span>
                <iw-tooltip :content="$formatUiValue(String(it.paramValue))" placement="bottom">
                  <span class="item-value item-spec">{{ $formatUiValue(it.paramValue) }}
                    {{getTitleName(it.paramKey,'unit')}}
                  </span>
                </iw-tooltip>
              </div>
              </li>
            </div>
          </div>
          <template v-else>
            <li v-for="(item, index) in card.items" :key="index">
              <div class="item-content">
                <span class="item-label"><span class="marker">•</span>{{ formatItemLabel(item) }}</span>
                <iw-tooltip :content="$formatUiValue(String(item.paramValue))" placement="bottom">
                  <span class="item-value">{{ item.paramValue }}</span>
                </iw-tooltip>
              </div>
            </li>
          </template>
        </template>
        <template v-else>
          <template v-if="isInstall(card)">
            <li v-for="(item, index) in card.items" :key="index">
              <div class="item-content">
                <span class="item-label"><span class="marker">•</span>{{ formatItemLabel(item) }}</span>
                <iw-tooltip :content="$formatUiValue(String(item.paramValue))" placement="bottom">
                  <span class="item-value">{{ item.paramValue }}</span>
                </iw-tooltip>
              </div>
            </li>
          </template>
          <template v-else>
            <li v-for="(item, index) in getItems(card)" :key="index+'spec'">
              <div class="item-content">
                <span class="item-label"><span class="marker">•</span>{{ item.paramKey }} {{item.paramUnit?" ("+item.paramUnit+")":""}}</span>
                <iw-tooltip :content="$formatUiValue(String(item.paramValue))" placement="bottom">
                  <span class="item-value">{{ $formatUiValue(item.paramValue) }}</span>
                </iw-tooltip>
              </div>
            </li>
          </template>
        </template>
      </ul>
    </div>
  </div>
</template>

<script>
const titleMap = {
  "eleInstalledCapacity": {name: "装机容量", unit: "kVA"},
  "contractualLimit": {name: "契约限额", unit: "kV"},
  "projectVoltageLevel": {name: "电压等级", unit: "kV"},
  "commissDate": {name: "投运日期", unit: ""}, //"投运日期",
  "systemIntegrator": {name: "电站系统集成商", unit: ""}, //"电站系统集成商",
  "installedCapacity": {name: "装机容量", unit: "kWp"}, //"装机容量",
  "gridConnectVoltage": {name: "并网电压值", unit: "V"}, //"并网电压值",
  "gridConnectType": {name: "并网类型", unit: ""}, //"并网类型",
  "photovoltaicModules": {name: "光伏组件", unit: "个"}, //"光伏组件",
  "gridConnectCabinet": {name: "并网柜", unit: "台"}, //"并网柜",
  "chargeInstalledCapacity": {name: "装机容量", unit: "kWp"}, //"装机容量",
  "chargeDateOfCommissioning": {name: "投运日期", unit: ""}, //"投运日期",
  "chargePicture": {name: "图片", unit: "kW"}, //"图片",
  "chargeEnergySource": {name: "充电能源", unit: ""}, //"充电能源"
  "systemBusImage": {name: "系统总线图", unit: ""}, //"系统总线图",
  "systemMediumImage": {name: "契约限额", unit: ""}, //"中压系统图",
  "systemLowImage": {name: "契约限额", unit: ""}, //"低压系统图",
  "electricPic": {name: "契约限额", unit: ""}, //"项目图片",
  "phcType": {name: "光伏类型", unit: ""}, //"光伏类型",
  "phcPic": {name: "契约限额", unit: ""}, //"图片",
  "storagePicture": {name: "图片", unit: ""}, //"图片",
  "storageCommissDate": {name: "投运日期", unit: ""}, //"储能组件",
  "storageInstalledCapacity": {name: "装机容量", unit: "kWp"}, //"储能组件",
  "storageTransformerNum": {name: "变压器数量", unit: "个"}, //"变压器数量",
  "storageBatteryStackNum": {name: "电池堆数量", unit: "台"}, //"电池堆数量",
  "storageInstalledPower": {name: "装机功率", unit: "kW"} //"装机容量",
}
import {filter, isEmpty, replace, isNull} from "lodash"
import {ASSET_INFO_FIELDS_MAP, SKX_FIELDS} from "../../utils/assetInfo"
import {AREA_TYPE_LIST, DOMAIN_CATEGORY} from "../../../../utils/constants"
import healthList from "./healthList.vue"
import IwTooltip from "../../../../components/iw/iwTooltip.vue"
const EXPEND_ICON = {
  "phc": "expland-phc",
  "electric": "expland-electric",
  "charging": "expland-charging",
  "water": "expland-sxt",
  "1001": "expland-cnxt",
  "1002": "expland-dtxt",
  "1003": "expland-KT",
  "1004": "expland-ZM",
  "1005": "expland-grxt",
  "1006": "expland-gsxt",
  "1007": "expland-gqxt",
  "1008": "expland-hjjcxt",
  "1009": "expland-xnxt",
  "21351651230": "expland-fdxt"
}
export default {
  name: "basicInfo",
  inject: ["domain"],
  props: {
    basicInfo: {
      type: Object
    }
  },
  components: {
    healthList,
    IwTooltip
  },
  data() {
    return {
      assetTitleLineBreak: false,
      cards: [],
      assetPicWidth: 0,
      showHealthy: false
    }
  },
  mounted() {
    this.assetPicWidth = document.getElementsByClassName("assets-manage-wrapper")[0].offsetWidth
  },
  methods: {
    getExpendIcon(item){
      const key = item.systemKey
      return EXPEND_ICON[key] || "expland-default"
    },
    getTitleName(type, key){
      return titleMap?.[type] ? titleMap[type][key] : ""
    },
    getStateIcon(state){
      return "state-icon " + "state-" + state
    },
    handleShowHealthy(){
      this.showHealthy = !this.showHealthy
    },
    handleDomainPicError(e) {
      const pic = replace(e.target.src, this.$imageUrls, "")
      if (pic === this.basicInfo.domainPic && this.basicInfo.pic) {
        e.target.src = this.$imageUrls + this.basicInfo.pic
      } else {
        e.target.src = this.$loadImg("/new/no-img.svg")
        e.target.onerror = null
      }
    },
    formatItemLabel(item) {
      return item.refName + (item.refUnit ? `（${item.refUnit}）` : "")
    },
    getItems(item){
      let needData = []
      switch (item.dynamicListKey) {
        case "basicParamList":
          needData = this.basicInfo.breakerList
          break
        case "productFeaturesList":
          needData = this.basicInfo.prodouctList
          break
        case "otherParamList":
          needData = this.basicInfo.otherList
          break
        default:
          break
      }
      return needData
    },
    getItemIcon(name){
      return filter(this.basicInfo.paramList, (ite)=>ite.paramKey == name)[0]?.paramValue || ""
    }
  },
  computed: {
    hasLocation() {
      return  this.basicInfo.domainType == "D01" || this.basicInfo.domainType == "D02"
    },
    isArea(){
      return AREA_TYPE_LIST.includes(this.domain.type)
    },
    isProject(){
      return this.domain.type == DOMAIN_CATEGORY.PROJECT.type 
    },
    isProjectExpand(){
      return (res)=>{
        return this.domain.type == DOMAIN_CATEGORY.PROJECT.type && res.title == "扩展信息"
      }
    },
    isInstall(){
      return (res)=>{
        return res.title == "安装信息"
      }
    },
    hasHealthy(){
      return  this.healthyList.length > 0
    },
    healthyList(){
      return filter(this.basicInfo?.healthStatusList, (item)=>!isNull(item.paramValue))
    },
    areaAddress(){
      const addFirst = this.getItemIcon("regin") + this.getItemIcon("address")
      return this.isProject ? addFirst : this.getItemIcon("buildAddress")
    }
  },
  watch: {
    basicInfo() {
      this.showHealthy = false
      this.assetTitleLineBreak = false
      this.cards = (ASSET_INFO_FIELDS_MAP[this.basicInfo.domainType] || SKX_FIELDS)
        .map(card => {
          const funcCard = card.dynamicListKey == "productFeaturesList"
          const staticItems = funcCard ? this.basicInfo.prodouctList : card.items.map(item => ({
            label: item.label,
            key: item.key,
            refName: item.label,
            paramValue: filter(this.basicInfo.paramList, (ite)=>ite.paramKey == item.key)[0]?.paramValue || "--"
          }))
          // 卡片子项 = 固定项 + 设备管理->配置参数动态项
          //const items = concat(staticItems, this.basicInfo[card.dynamicListKey] || [])
          return {...card, items: staticItems}
        }).filter(card => !isEmpty(card.items))
      console.log(this.cards)
    }
  }
}
</script>

<style lang="less" scoped>
.basic-info-panel {
  display: flex;
  flex-direction: row;
  &-left {
    width: 360px;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border);
    overflow: hidden;
  }
}


.asset-pic-wrapper {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  max-height: 380px;
  overflow: hidden;
  .noPadding{
    padding: 0;
  }

  .asset-pic {
    width: 360px;
    max-height: 266px;
    object-fit: contain;
    margin-bottom: 10px;
  }

  .no-img-des {
    position: absolute;
    color: #A9AAAF;
    left: 0;
    right: 0;
    bottom: 30px;
    text-align: center;
  }

  .code-wrapper {
    height: 22px;
    line-height: 22px;
    top: 10px;
    left: 20px;
    right: 20px;
    position: absolute;
    overflow: hidden;
    display: flex;
  }

  .asset-code {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per);
    padding: 0 5px;
    border-radius: 5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.bot-area-bar{
  width: 100%;
  padding: 0 16px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  .qrcode-icon{
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }
}

.asset-location {
  flex: 1;
  background: var(--background1stLvContainer);
  width: 80%;
  padding: 9px 14px 14px;
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 400;
  color: var(--fontColorRegular);
  line-height: 16px;

  .path-icon {
    vertical-align: text-bottom;
    width: 16px;
    height: 16px;
    margin-top: 2px;
    color: var(--themeColor);
    margin-right: 5px;
    flex-shrink: 0;
  }
  .address{
    width: 80%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.basic-info-card {
  max-height: 380px;
  flex: 1;
  margin-left: 16px;
  padding: 2px 24px 24px;
  position: relative;
  border: 1px solid var(--border);
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .card-bg {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 0;
  }
}

.card-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  border-bottom: 1px solid var(--border);
  position: relative;
  padding: 20px 0;

  .title-pic {
    width: 20px;
    height: 20px;
  }

  .title-text {
    font-size: 18px;
    font-weight: bold;
    margin-left: 5px;
  }
}

.card-items {
  list-style: none;
  position: relative;
  overflow-y: auto;
  flex: 1;

  .item-content {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    margin-top: 16px;

    .marker {
      color: var(--themeColor);
      margin-right: 10px;
      font-size: 18px;
      display: none;
    }

    .item-label {
      color: var(--fontColorSecondary);
      font-size: 14px;
      flex-shrink: 0;
      margin-left: 5px;
    }

    .item-value {
      flex: 1;
      font-size: 15px;
      font-weight: bold;
      text-align: right;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
      padding-left: 40px;
      // padding-left: 40%;
      max-width: 50%;
      &.item-spec{
        padding-right: 5px;
      }
    }

  }
}
.top-state-bar{
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  position: relative;
  .healthy-wrapper{
    position: absolute;
    bottom: -65px;
    right: 0;
  }
  .marker{
    color: var(--themeColor);
      margin-right: 10px;
      font-size: 18px;
  }
  .bar-icon{
    width: 24px;
    height: 24px;
    cursor: pointer;
  }
  .state{
    display: flex;
    align-items: center;
    &-icon{
      width: 14px;
      height: 14px;
      &.state-0{
        color: var(--fontColorSecondary);
      }
      &.state-1{
        color: var(--decideButton);
      }
      &.state-2{
        color: var(--fontColorTitle);
      }
    }
    &.state-0{
      color: var(--fontColorSecondary);
    }
    &.state-1{
      color: var(--decideButton);
    }
    &.state-2{
      color: var(--fontColorTitle);
    }
  }
}

.spec-title{
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: bold;
  color: var(--fontTitleColor);
  line-height: 16px;
  margin-top: 16px;
  &-icon{
    width: 16px;
    height: 16px;
    margin-right: 5px;
  }
}
// /deep/.iw-tooltip {
//   max-width: 85% !important;
// }
</style>
