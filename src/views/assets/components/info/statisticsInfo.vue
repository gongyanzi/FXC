<template>
  <div class="statistics-info">
    <div class="statistics-info-wrapper scrollWarrp" v-if="hasData">
      <div class="statistics-info-box" v-if="extendList.length">
        <p class="title">
          <svg-icon icon-class="assets-nyxt" class-name="title-icon"></svg-icon>  
          能源系统
        </p>
        <div class="statistic-card-box">
          <div v-for="(item, index) in extendList" :key="index+item.systemKey" class="statistic-card">
            <svg-icon :icon-class="getSystemIcon(item)" class-name="img-icon"></svg-icon>
            <div class="item-content">
              <iw-tooltip  :content="item.systemName" placement="bottom">
                <p class="label spec-label">{{ item.systemName }}</p>
              </iw-tooltip>
            </div>
          </div>
        </div>
      </div>
      <div class="statistics-info-box"  v-if="areaNodeList.length">
        <p class="title">
          <svg-icon icon-class="assets-jcfw" class-name="title-icon"></svg-icon>  
          监测范围
        </p>
        <div class="statistic-card-box">
          <div v-for="(item, index) in areaNodeList" :key="index+item.systemKey" class="statistic-card">
            <svg-icon :icon-class="getStatisticsIcon(item)" class-name="img-icon"></svg-icon>
            <div class="item-content">
              <p class="count">{{ item.number }}<span class="unit">{{getAreaUnit(item.domainType)  }}</span></p>
              <p class="label">{{ item.domainTypeName }}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="statistics-info-box"  v-if="breakerNodeList.length">
        <p class="title">
          <svg-icon icon-class="assets-sbxx" class-name="title-icon"></svg-icon> 
          设备信息
        </p>
        <div class="statistic-card-box">
          <div v-for="(item, index) in breakerNodeList" :key="index" class="statistic-card">
            <svg-icon :icon-class="getStatisticsIcon(item)" class-name="img-icon"></svg-icon>
            <div class="item-content">
              <p class="count">{{ item.number }}<span class="unit">{{ item.domainType === 'D04'
                ||item.domainType=='HL'||item.domainType=='SENSOR'||item.domainType=='CDZ'
                 ? '个' : '台' }}</span></p>
              <p class="label">{{ item.domainTypeName }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="no-data-text">暂无数据</div>
  </div>
</template>

<script>
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "../../../../utils/constants"
const DOMAIN_ICON = {
  "AREA": "statistics-D05",
  [DOMAIN_CATEGORY.PROJECT.type]: "statistics-D02",
  [DOMAIN_CATEGORY.BUILDING.type]: "statistics-D02",
  [DOMAIN_CATEGORY.ROOM.type]: "statistics-D04",
  [DOMAIN_CATEGORY.FLOOR.type]: "statistics-D03",
  [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: "statistics-D04",
  [EQUIPMENT_TYPE.LOOP.type]: "statistics-D04",
  [EQUIPMENT_TYPE.TRANSFORMER.type]: "statistics-BYQ",
  [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: "statistics-PDG",
  [EQUIPMENT_TYPE.SENSOR.type]: "statistics-SENSOR",
  [EQUIPMENT_TYPE.ZYDLQ.type]: "statistics-ZYDLQ",
  [EQUIPMENT_TYPE.NDM.type]: "statistics-NDM",
  [EQUIPMENT_TYPE.NDB.type]: "statistics-NDB",
  [EQUIPMENT_TYPE.NDW.type]: "statistics-NDW",
  [EQUIPMENT_TYPE.DB.type]: "statistics-DB",
  [EQUIPMENT_TYPE.ZM.type]: "statistics-ZM",
  [EQUIPMENT_TYPE.KT.type]: "statistics-KT",
  [EQUIPMENT_TYPE.NDQ.type]: "statistics-NDQ",
  [EQUIPMENT_TYPE.GS.type]: "statistics-NBQ",
  [EQUIPMENT_TYPE.ZHJDBHQ.type]: "statistics-ZHJDBHQ",
  [EQUIPMENT_TYPE.XSX.type]: "statistics-XSX",
  [EQUIPMENT_TYPE.CDZ.type]: "statistics-charging",
  [EQUIPMENT_TYPE.WJLLJ.type]: "statistics-WJLLJ",
  [EQUIPMENT_TYPE.DCLLJ.type]: "statistics-DCLLJ",
  "phc": "statistics-PHC",
  "electric": "statistics-electric",
  "charging": "statistics-charging",
  "water": "statistics-sxt",
  "1001": "statistics-cnxt",
  "1002": "statistics-dtxt",
  "1003": "statistics-KT",
  "1004": "statistics-ZM",
  "1005": "statistics-grxt",
  "1006": "statistics-gsxt",
  "1007": "statistics-gqxt",
  "1008": "statistics-hjjcxt",
  "1009": "statistics-xnxt",
  "21351651230": "statistics-fdxt"
}
import IwTooltip from "../../../../components/iw/iwTooltip.vue"
export default {
  components: {IwTooltip},
  name: "statisticsInfo",
  inject: ["domain"],
  props: {
    extendList: {
      type: Array
    },
    areaNodeList: {
      type: Array
    },
    breakerNodeList: {
      type: Array
    }
  },
  data() {
    return {
      basicInfo: {
        extendList: [],
        areaNodeList: [],
        breakerNodeList: []
      }
    }
  },
  computed: {
    hasData(){
      return this.extendList.length > 0 || 
        this.areaNodeList.length > 0 || this.breakerNodeList.length > 0
    },
    hasEnergy(){
      return this.extendList.length > 0
    }
  },
  methods: {
    getAreaUnit(type){
      const AreaMap = {
        [DOMAIN_CATEGORY.PROJECT.type]: "个",
        [DOMAIN_CATEGORY.BUILDING.type]: "栋",
        [DOMAIN_CATEGORY.ROOM.type]: "间",
        [DOMAIN_CATEGORY.FLOOR.type]: "层",
        [DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type]: "间"
      }
      return AreaMap[type] || "个"
    },
    getStatisticsIcon(item){
      const key = item.domainType
      return DOMAIN_ICON[key] || "statistics-default"
    },
    getSystemIcon(item){
      const key = item.systemKey
      return DOMAIN_ICON[key] || "statistics-default"
    }
  }
}
</script>

<style lang="less" scoped>
.statistics-info{
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
}
.statistics-info-wrapper {
  display: flex;
  flex-direction: column;
  // flex-wrap: wrap;
  width: calc(100% + 20px);
  // margin-right: -20px;
  height: 100%;
  overflow-y: auto;
}
.statistics-info-box{
  .title{
    display: flex;
    align-items: center;
    font-size: 16px;
    font-family: PingFangSC, PingFang SC;
    font-weight: bold;
    color: var(--fontColorTitle);
    line-height: 16px;
    &-icon{
      width: 16px;
      height: 16px;
      margin-right: 5px;
    }
  }
  &+.statistics-info-box{
    margin-top: 16px;
  }
}
.statistic-card-box{
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  margin-right: -20px;
}

.statistic-card {
  display: flex;
  width: calc((100% - 110px) / 6);
  max-height: 88px;
  flex-direction: row;
  padding: 16px 20px;
  border: 1px solid var(--border);
  border-radius: 6px;
  margin-top: 20px;
  margin-right: 20px;
  align-items: center;
  background: var(--backgroundWhole);
  box-sizing: border-box;
  &:nth-child(6n) {
    margin-right: 0;
  }

  .img-icon {
    flex-shrink: 0;
    width: 40px;
    height: 40px;
  }
}

.item-content {
  margin-left: 20px;
  padding: 5px 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .label {
    color: var(--fontColorSecondary);
    font-size: 14px;
    &.spec-label{
      width: 110px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }

  .count {
    margin-top: 3px;
    font-size: 18px;
    font-weight: bold;
    color: var(--fontColorRegular);
  }

  .unit {
    font-size: 13px;
    margin-left: 5px;
    color: var(--fontColorRegular);
    font-weight: normal;
  }
}

.no-data-text {
  font-size: 16px;
  color: var(--fontColorSecondary);
  width: 100%;
  height: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
