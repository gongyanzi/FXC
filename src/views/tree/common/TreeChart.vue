<template>
  <div class="tree">
    <table v-if="treeData.domainName">
      <tr>
        <td :colspan="DomainTreeVoList" :class="{extend: childrenLength>1  && treeData.extend, 
          extend2: childrenLength === 1 && treeData.extend,extend3: childrenLength>1&&treeData.domainType=='PDG'}">
          <div :class="{ node: true, hasMate: treeData.mate }">
            <div class="person" :class="Array.isArray(treeData.class) ? treeData.class : []">
              <div class="nametit" :class="nameTitClass">
                <div class="namebox">
                  <div class="nameTitle">
                    <div v-if="titIcon07Show">
                      <svg-icon icon-class="titIconD07" class-name="del-icon"></svg-icon>
                    </div>
                    <div v-else-if="treeData.domainType == 'BYQ'">
                      <svg-icon icon-class="titIconD06" class-name="del-icon"></svg-icon>
                    </div>
                    <div v-else>
                      <svg-icon :icon-class="'titIcon' + treeData.domainType" class-name="del-icon"></svg-icon>
                    </div>
                    <span v-on:click="doubleclick(treeData)" class="namedomain gray2">
                      {{ treeData.domainName }}
                      <span :class="treeData.lineFlag === '0' ? 'mainline' : 'mainline2'" v-if="treeData.lineFlag">
                        {{ treeData.lineFlag === '0' ? '主进线' : '备进线' }}
                      </span>
                    </span>
                  </div>
                  <div class="sensors" v-if="treeData.sensorList && treeData.sensorList.length > 0">
                    <div v-for="(z, o) in treeData.sensorList" class="flexIcon" :key="o">
                      <span class="outDiv" v-if="z.domainStatus == 2 || z.domainStatus == 3">
                        <svg-icon :icon-class="'treeIconF' + z.domainStatus" class-name="blingbling"></svg-icon>
                      </span>
                      <span slot="reference" class="flexIconName"
                        :class="z.breakerstate.linkFlag == '1' ? 'green' : 'gray'">
                        {{ z.domainName }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-loading="treeData.loading" class="extend_handle" v-if="treeData.isShow"
            @click="toggleExtend(treeData)">
          </div>
        </td>
      </tr>
      <tr v-if="treeData.extend">
        <template v-if="isCabinet">
          <td colspan="2" class="childLevel listcenter">
            <equipment-box v-for="(childDom, i) in children" :domain="childDom" :key="i" />
          </td>
        </template>
        <template v-else>
          <td v-for="(cateDomainTreeVoList, index) in children" :key="index" colspan="2" class="childLevel">
            <TreeChart v-if="isLargeBox(cateDomainTreeVoList.domainType)" :json="cateDomainTreeVoList"
              @click-node="$emit('click-node', $event)" />
            <equipment-box v-else :domain="cateDomainTreeVoList" />
          </td>
        </template>
      </tr>
    </table>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {forEach} from "lodash"
import {mapGetters} from "vuex"
import SvgIcon from "../../../components/svg/svgIcon.vue"
import {
  isBuilding,
  isCabinet,
  isDistributionRoom,
  isFloor,
  isLoop,
  isProject,
  isRoom,
  isSensor,
  isTransformer,
  isDownTown
} from "utils/breakers"
import {SUPPORT_MONITOR_DOMAINS, SUPPORT_OPEN_CLOSE_DOMAINS, UNSUPPORT_CABINET} from "utils/constants"
import EquipmentBox from "view/tree/common/equipmentBox.vue"

export default {
  inject: ["fatherMethod"],
  name: "TreeChart",
  props: ["json"],
  components: {
    SvgIcon,
    EquipmentBox
  },
  data() {
    return {
      treeData: {},
      measureData: [],
      sensorType: "",
      styleHEIGHT: "180px",
      children: [],
      sensors: [],
      extendClass: "extend"
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    nameTitClass() {
      const {domainType, lineFlag} = this.treeData || {}
      return {stationName: isProject(domainType), buildName: isBuilding(domainType), mainlineContent: lineFlag,
        "width-320": this.isCabinet || isTransformer(domainType)}
    },
    isCabinet() {
      return isCabinet(this.treeData.domainType)
    },
    DomainTreeVoList() {
      return this.treeData.cateDomainTreeVoList.length * 2 ?? 1
    },
    titIcon07Show() {
      const domainType = this.treeData?.domainType
      return !isProject(domainType) && !isBuilding(domainType) && !isFloor(domainType) &&
          !isRoom(domainType) && !isDistributionRoom(domainType) && !isTransformer(domainType)
    },
    childrenLength() {
      return this.children?.length
    }
  },
  watch: {
    "treeData.cateDomainTreeVoList"() {
      this.children = []
      this.sensors = []
      this.treeData.cateDomainTreeVoList?.forEach(domain => {
        if (domain?.arr?.length) {
          const sensors = domain.arr.filter(subDomain => isSensor(subDomain?.domainType))
          this.sensors.push(...sensors)
          if (this.isCabinet || isTransformer(this.treeData.domainType)) {
            this.children.push(...domain.arr)
          } else if (sensors.length < domain.arr.length) {
            this.children.push(domain)
          }
        } else {
          isSensor(domain) ? this.sensors.push(domain) : this.children.push(domain)
        }
      })
    },
    json: {
      handler: function (Props) {
        let extendKey = function (jsonData) {
          if (jsonData.domainType === "D01") {
            jsonData.extend =
                jsonData.extend === void 0 ? true : !!jsonData.extend
          } else {
            jsonData.extend =
                jsonData.extend === void 0 ? false : !!jsonData.extend
          }
          // jsonData.extend = jsonData.extend === void 0 ? true  : !!jsonData.extend
          if (Array.isArray(jsonData.cateDomainTreeVoList)) {
            jsonData.cateDomainTreeVoList.forEach((c) => {
              extendKey(c)
            })
          }
          return jsonData
        }
        if (Props) {
          this.treeData = extendKey(Props)
        }
      },
      immediate: true
    }
  },
  methods: {
    isLargeBox(domainType) {
      return isProject(domainType) || isBuilding(domainType) || isFloor(domainType) || isRoom(domainType)
        || isDistributionRoom(domainType) || isTransformer(domainType) || isCabinet(domainType) || isDownTown(domainType)
    },
    getEquipmentStateIcon(domain) {
      return domain.breakerState.faultFlag == "1"
        ? "treeIconF3"
        : domain.breakerState.warningFlag == "1"
          ? "treeIconF2"
          : ""
    },
    isLoop(domain) {
      return isLoop(domain.domainType)
    },
    isSupportOpenAndClose(domain) {
      return SUPPORT_OPEN_CLOSE_DOMAINS.includes(domain.domainType)
    },
    toggleExtend: function (treeData) {
      treeData.extend = !treeData.extend
      this.$forceUpdate()
      if(treeData.extend){
        if (!treeData?.cateDomainTreeVoList?.length){
          this.expendChild(treeData)
        }
        
      }else{
        treeData.loading = false
      }
      
    },
    // 子级
    expendChild(treeData){
      let params = {
        projectId: this.getStationCode,
        domainCode: treeData.domainCode,
        queryLeft: false
      }
      treeData.loading = true
      http(api.twoDimensionalLeftTopologyTreeLazy, params).then(res => {
        treeData.cateDomainTreeVoList = res
        res.forEach(item=>{
          if (item.domainType == "HL"){
            this.expendChild(item)
          }
        })
        treeData.loading = false
        if (!res.length) {
          treeData.isShow = false
        } else {
          treeData.isShow = true
        }
        res.forEach(item=>{
          item.isShow = true
          item.loading = false
        })
        if (treeData.domainType == "PDG" || treeData.domainType == "BYQ") {
          this.fillter2(treeData.cateDomainTreeVoList, this.treeData)
        } else {
          this.fillter(treeData.cateDomainTreeVoList)
        }
      }).finally(() => {
        treeData.loading = false
      })
    },
    fillter(list) {
      forEach(list, (v) => {
        // 如果是配电柜且有子级
        if ((isCabinet(v.domainType) || isTransformer(v.domainType)) && v?.cateDomainTreeVoList?.length) {
          this.fillter2(v?.cateDomainTreeVoList, v)
        } else if (v?.cateDomainTreeVoList && v?.cateDomainTreeVoList?.length) {
          this.fillter(v?.cateDomainTreeVoList)
        }
      })
    },
    fillter2(list, res) {
      this.$set(res, "cateDomainTreeVoList2", [])
      res.cateDomainTreeVoList = []
      let arr = []
      res?.cateDomainTreeVoList.push({
        new: 1,
        arr: arr
      })
      forEach(list, (v) => {
        if (v.domainType == "BYQ" || v.domainType == "PDG") {
          res?.cateDomainTreeVoList.push(v)
          this.fillter(v?.cateDomainTreeVoList)
        } else {
          arr.push(v)
        }
      })
      this.$nextTick(() => {
        if (arr.length == 0) {
          res?.cateDomainTreeVoList.shift()
        }
      })
    },
    doubleclick(domain) {
      if (this.isSupportRealtimeMonitor(domain)) {
        this.$router.push({
          path: "/monitor/ele/monitoring",
          query: {domainCode: domain.domainCode}
        })
      }
    },
    isSupportRealtimeMonitor(domain) {
      if( UNSUPPORT_CABINET.includes(domain.breakerLargeType) ){
        return false
      }else{
        return SUPPORT_MONITOR_DOMAINS.includes(domain.domainType)
      }
    }
  }
}
</script>

<style scoped>
table {
  border-collapse: separate !important;
  border-spacing: 0 !important;
  width: 100%;
  overflow: auto;
}

td {
  position: relative;
  vertical-align: top;
  padding: 0 0 50px 0;
  text-align: center;
  min-width: 290px;
}

.extend_handle {
  position: absolute;
  left: 50%;
  bottom: 45px;
  width: 20px;
  height: 20px;
  margin-left: 6px;
  z-index: 1000;
  /* padding: 10px; */
  transform: translate3d(-15px, 0, 0);
  cursor: pointer;
}

.extend_handle:before {
  content: '';
  background: url('../../../assets/white/center/icon_zk.png');
  background-size: 100% 100%;
  display: block;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
}

.extend .extend_handle:before,
.extend2 .extend_handle:before {
  background: url('../../../assets/white/center/icon_sq.png');
  background-size: 100% 100%;
}

.extend::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 26px;
  height: 20px;
  border-left: 4px solid var(--border);
  transform: translate3d(-1px, 0, 0);
}

.extend2::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0px;
  height: 45px;
  border-left: 4px solid var(--border);
  transform: translate3d(-1px, 0, 0);
}

.extend3::after {
  height: 45px;
  bottom: 0px;
}

.childLevel::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 100%;
  height: 30px;
  border-left: 4px solid var(--border);
  transform: translate3d(-1px, 0, 0);
}

.childLevel::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -30px;
  border-top: 4px solid var(--border);
}

.childLevel:first-child:before,
.childLevel:last-child:before {
  display: none;
}

.childLevel:first-child:after {
  left: 50%;
  height: 30px;
  border: 4px solid;
  border-color: var(--border) transparent transparent var(--border);
  border-radius: 6px 0 0 0;
  transform: translate3d(10px, 0, 0);
}

.childLevel:last-child:after {
  right: 51%;
  height: 30px;
  border-top: 4px solid;
  border-right: 4px solid;
  border-color: var(--border);
  border-radius: 0 6px 0 0;
  /* transform: translate3d(5px, 5px, 5px); */
}

.childLevel:first-child.childLevel:last-child::after {
  left: auto;
  border-radius: 0;
  border-color: transparent transparent transparent transparent;
  /* transform: translate3d(7px, 0, 0); */
}

.node {
  position: relative;
  display: inline-block;
  margin: 0 1em;
  box-sizing: border-box;
  text-align: center;
}

.node .person {
  position: relative;
  display: inline-block;
  z-index: 2;
  overflow: hidden;
}

.node.hasMate::after {
  content: '';
  position: absolute;
  left: 2em;
  right: 2em;
  top: 2em;
  border-top: 4px solid var(--topologyBorder);
  z-index: 1;
}
</style>
<style lang="less" scoped>
.flexsX {
  align-items: center;
  width: 100%;
  min-height: 100%;
  border-radius: 4px;
  background: #fff;
  z-index: 10;
  margin-bottom: 16px;
  padding: 21px 10px 21px 5px;
  position: relative;
  text-align: left;
  border: 3px solid var(--border);
  color: var(--fontColorRegular);
  overflow: hidden;

  .ranges {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .domainName {
    margin-left: 0 !important;

    &.HL {
      margin-left: 16px !important;
      margin-bottom: 16px !important;
      color: var(--fontColorTitle);
    }
  }
}

.nametit {
  min-width: 250px;
  min-height: 64px;
  background-size: 100% 100%;
  cursor: pointer;
  font-weight: bold;
  font-size: 16px;
  border-radius: 3px;
  background: #fff;
  border: 3px solid var(--border);
  color: var(--fontColorRegular);
  padding: 0 19px;
  display: flex;
  align-items: center;

  &.mainlineContent {
    padding: 0 16px;
  }

  &.width-320 {
    width: 320px;
  }
}

.dark-theme {
  .nametit {
    background: #282c38;
  }

  .flexsX {
    background: #282c38;
  }

  .extend_handle:before {
    content: '+';
    background: var(--background1stLvContainer);
    border: 2px solid var(--border);
    line-height: 14px;
    border-radius: 50%;
    font-weight: bold;
  }

  .extend .extend_handle:before,
  .extend2 .extend_handle:before {
    content: '-';
    background-size: 100% 100%;
  }
}

.tree {
  width: 100%;
  overflow: auto;
}

.open {
  color: var(--decideButton);
  border: 1px solid var(--decideButton);
}

.gray {
  color: var(--fontColorDisabled) !important;
}

.listcenter {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.equipmentName {
  font-weight: normal;
  cursor: pointer;
  font-size: 14px;
  line-height: 24px;
}

.domainName {
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 16px;
  margin-left: 16px;

  .tit-icon {
    width: 16px;
    height: 16px;
    margin-right: 8px;
    margin-left: 14px;
  }

  span {
    display: inline-block;
    width: calc(100% - 20px);
  }
}

.sensors {
  width: 100%;
  line-height: 20px;
  font-weight: normal !important;
  cursor: pointer;
  font-size: 1rem !important;
  margin-left: 60px;
  padding-bottom: 10px;

  > div {
    font-weight: normal;
  }
}

.sensors2 {
  color: #999;
  font-weight: normal;
  font-size: 1rem;
  cursor: pointer;

  > div {
    font-weight: normal;
  }
}

.flexIcon {
  display: flex;
  width: 100%;

  span {
    display: inline-block;
  }

  .flexIconName {
    margin-right: 2px;
    font-size: 14px;
  }

  .domainNames {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .outDiv {
    width: 16px !important;
    float: left;
  }

  .breakerAbsent {
    margin-left: 20px;
  }
}

.mainline {
  font-size: 1rem;
  background: var(--decideButtonAlpha10Per);
  color: var(--decideButton);
  font-weight: normal;
  padding: 2px 4px;
  border-radius: 2px;
  margin-left: 4px;
  display: inline-block;
}

.mainline2 {
  font-size: 1rem;
  background: RGBA(245, 167, 73, 0.2);
  color: RGBA(245, 167, 73, 1);
  font-weight: normal;
  padding: 2px 4px;
  border-radius: 2px;
  margin-left: 4px;
  display: inline-block;
  min-width: 32px;
  line-height: 16px;
}

.namebox {
  text-align: left;
  padding: 4px 0;
  display: flex;
  flex-direction: column; //从左到右排列
}

.imgs {
  width: 56px;
  display: inline-block;
  vertical-align: middle;
}

.porporNAME {
  font-weight: normal;
  color: #606266;
  font-size: 1.2rem;
}

.outDiv {
  display: inline-block;
  // justify-content: center;
  // align-items: center;
  position: relative;
  width: 20px;
  height: 20px;
  vertical-align: top;

  .blingbling {
    -webkit-animation: scaleout 1.5s infinite ease-in-out;
    animation: scaleout 1.5s infinite ease-in-out;
    width: 14px;
    height: 14px;
  }

  @-webkit-keyframes scaleout {
    0% {
      -webkit-transform: scale(1);
    }

    100% {
      -webkit-transform: scale(1.1);
      opacity: 0;
    }
  }

  @keyframes scaleout {
    0% {
      transform: scale(1);
      -webkit-transform: scale(1);
    }

    100% {
      transform: scale(1.1);
      -webkit-transform: scale(1.1);
      opacity: 0;
    }
  }
}

.openclose {
  font-weight: normal;
  padding: 5px 9px;
  border-radius: 4px;
  font-size: 12px;
  color: #fe545b;
  line-height: 12px;
  display: flex !important;
  align-items: center;
  margin-left: 10px;

  .openClose-icon {
    width: 12px;
    height: 12px;
    margin-right: 4px;
  }
}

.open {
  color: var(--decideButton);
  border: 1px solid var(--decideButton);
}

.green {
  color: var(--earlyWarnColor);
}

.close {
  border: 1px solid var(--error);
  color: var(--error);
}

.bule {
  color: rgba(55, 134, 255, 1);
}

.postionLoash {
  display: inline-block;
  width: 39px;
  height: 18px;
  line-height: 18px;
  box-sizing: content-box;
  text-align: center;
  border-radius: 4px;
  border: 3px solid var(--topologyBorder);
  font-size: 14px;
  color: var(--fontColorSecondary);
  margin-left: 4px;
}

.stationName {
  height: 72px;
  background: linear-gradient(270deg,
  var(--themeColorAlpha10Per) 0%,
  rgba(0, 0, 0, 0) 100%);
  border: 3px solid var(--themeColor);
  color: var(--themeColor);
  // text-align: center;
  font-size: 22px;

  > .namebox {
    flex: 1;
    text-align: center;
  }
}

.buildName {
  color: var(--fontColorRegular);
  font-size: 16px;
  position: relative;
}

.stationName {
  .namedomain {
    //margin-top: 13px !important;
  }

  .nameTitle::after {
    width: 0;
  }
}

.nameTitle {
  // border: 1px solid;
  display: flex;
  vertical-align: middle;
  // justify-content: space-between;

  .del-icon {
    width: 56px;
    height: 56px;
    vertical-align: middle;
    margin-right: 30px;
  }

  .namedomain {
    margin-top: 5px;
    padding-bottom: 5px;
    display: flex;
    align-items: center;
  }
}

.nameTitle::after {
  content: '';
  width: 2px;
  height: 32px;
  background: var(--topologyBorder);
  position: absolute;
  top: 18px;
  left: 90px;
}

.space-between-name {
  justify-content: space-between;
  margin-top: 16px;

  &:first-of-type:last-of-type {
    margin-top: 0;
  }

  .flexIconName {
    word-break: break-all;
  }

  .name-wrapper {
    width: 100%;
    display: flex;
    align-items: center;
    overflow: hidden;
    justify-content: space-between;

    .lefts {
      display: flex;
      overflow: hidden;
    }

    .outDiv {
      float: unset;
      position: unset;
      flex-shrink: 0;
    }
  }

  .openclose {
    height: fit-content;
    flex-shrink: 0;
  }
}
::v-deep .el-loading-spinner .circular {
  margin-top: 10px;
  height: 20px;
  width: 20px;
  -webkit-animation: loading-rotate 2s linear infinite;
  animation: loading-rotate 2s linear infinite;
}
</style>

