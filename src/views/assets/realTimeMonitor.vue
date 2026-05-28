<template>
  <index-tem :tabRight="tabRight">
    <template slot="topLeft">
      <el-tabs v-model="activeTab">
        <template v-if="showLeftTypes">
          <el-tab-pane :label="item.label" v-for="item in typesTotal" :key="item.label" :name="item.name"></el-tab-pane>
        </template>
        <template v-else>
          <el-tab-pane :label="item.label" v-for="item in types" :key="item.label" :name="item.name"></el-tab-pane>
        </template>
      </el-tabs>
    </template>
    <template slot="topRight">
      <!-- <div class="suspend2" :class="activeTabRight == index ? 'actives' : ''" v-for="(item, index) in tabRight"
           :key="index" @click="toggle(index)">{{ item }}
      </div> -->
      <div class="rightNum" @click="clickTag(item,index,!item.isShow)"
           :class="activeTabRightNum==index?'active':''" v-for="(item,index) in topNumList"
           :key="item.label">
        {{ item.label }}{{ index==1||index==2? '[' + getValue(item.valuePath) + ']':'' }}
      </div>
    </template>
    <template slot="content">
      <real-time-model :activeTabRightNum="activeTabRightNum" :activeTab="activeTab" v-if="activeTabRight == 0"
        @initActiveNum="getActiveNum" @initDomain="getDomain" @initActiveErrorWarn="getInitActiveWarn" :errorWarningObj="activeNumObj">
      </real-time-model>
    </template>
  </index-tem>
</template>

<script>
const SYSTEM_ID = {
  "electricity": "423458024058949"
}
import api from "api"
import {TabPane, Tabs} from "element-ui"
import http from "http"
import {get, slice} from "lodash"
import {mapGetters} from "vuex"
import bus from "../../components/common/bus"
import {
  isBpq,
  isCabinet,
  isCommunicationFlag,
  isDistributionRoom,
  isDJ,
  isEquipment,
  isTransformer
} from "../../utils/breakers"
import {VOLTAGE_TYPES} from "../../utils/constants"
import realTimeModel from "./components/monitor/realTimeModel.vue"
import indexTem from "./indexTem"

export default {
  name: "RealTimeMonitor",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    indexTem,
    realTimeModel
  },
  data() {
    return {
      activeTabRight: 0,
      activeTabRightNum: 0,
      tabRight: [
        "运行监测"
        // "故障预警"
        // "运维记录",
      ],
      activeTab: "0",
      typesTotal: [{label: "全部", name: "0"}],
      types: [
        {label: "全部", name: "0"}
        // {label: "变压器·10", name: "1"},
        // {label: "配电室·4", name: "2"},
        // {label: "中压柜·10", name: "3"}
      ],
      topNumList: [
        {label: "运行监测", valuePath: "running", isShow: false},
        {label: "故障", valuePath: "faultNum", isShow: false},
        {label: "告警", valuePath: "warningNum", isShow: false}
        // {label: "运维", valuePath: "operationNum"}
      ],
      topPanelData: {},
      canShow: false,
      showOperate: false,
      activeNumObj: {},
      domainObj: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    showLeftTypes(){
      const showList = slice(this.topNumList, 1)
      return showList.some(item=>item.isShow)
    },
    isBpq(){
      return isBpq(this.domain.type) || isDJ(this.domain.type)
    }
  },
  mounted() {
    this.getTopTab()
    bus.$on("breakFaultWarnOperationState", this.getStatus)
    bus.$on("faultCountRefresh", this.refreshNum)
  },
  beforeDestroy() {
    bus.$off("breakFaultWarnOperationState")
    bus.$off("faultCountRefresh")
  },
  methods: {
    clickTag(label, index, flag) {
      if(this.activeTabRightNum == index && this.topNumList[index].isShow){
        return 
      }
      this.activeTabRightNum = index
      this.topNumList.forEach((item, ind)=>{
        if(index == ind){
          this.$set(this.topNumList[index], "isShow", flag)
        }else{
          this.$set(this.topNumList[ind], "isShow", !flag ? flag : !flag)
        }
      })
      this.activeNumObj = this.topNumList[index]
    },
    getValue(path) {
      return this.$formatUiValue(get(this.topPanelData, path))
    },
    isMediumVoltageCabinet(domain){
      return isCabinet(domain.type) && (domain.voltageType === VOLTAGE_TYPES.ZY.key || domain.voltageType === VOLTAGE_TYPES.DY.key)
    },
    getDomain(domain){
      this.showOperate = isCommunicationFlag(domain.type)
      this.domainObj = domain
      if(this.showOperate){
        this.$set(this.topNumList, 3,
          {label: "操作记录", valuePath: "operateNum", isShow: false})
      }else if(isCabinet(this.domainObj.type)){
        // this.$set(this.topNumList, 3,
        //   {label: "运行监测New", valuePath: "operateNum", isShow: false})
      } else{
        this.topNumList = [
          {label: "运行监测", valuePath: "running", isShow: false},
          {label: "故障", valuePath: "faultNum", isShow: false},
          {label: "告警", valuePath: "warningNum", isShow: false}
        ]
      }
    },
    refreshNum(domain){
      if(!isTransformer(domain.type)){
        if (isCabinet(domain.type) || isDistributionRoom(domain.type)) {
          if (this.isMediumVoltageCabinet(domain)) {
            this.getMediumVoltageCabinetInfo(domain)
          } else {
            this.loadRoomData(domain)
          }
        }
        if (isEquipment(domain.type)) {
          this.getBreakerFailWarn(domain)
        }
        if(this.isBpq){
          this.getBreakerFailWarn(domain)
        }
      }else{
        this.getBreakerFailWarn(domain)
      }
    },
    loadRoomData(domain) {
      let obj = {domainCode: domain.code, projectId: this.getStationCode}
      http(api.getPDFMonitorBasicInfo, obj).then(res => {
        this.topPanelData = {...res}
      })
    },
    getBreakerFailWarn(domain){
      let obj = {domainCode: domain.code}
      http(api.queryBreakerFailuresWarningTemperatureHumidity, obj).then(res => {
        this.topPanelData = res
      }).catch(() => this.topPanelData = {})
    },
    getMediumVoltageCabinetInfo(domain) {
      if (domain.voltageType == "ZY") {
        let obj = {domainCode: domain.code}
        http(api.getQueryZYGInfo, obj).then(res => {
          this.topPanelData = {
            operationNum: res.oamWorkNum,
            warningNum: res.warningNum,
            faultNum: res.faultNum,
            humidity: res.humidity,
            temperature: res.temperature,
            temperatureShow: res.temperature ? true : false,
            humidityShow: res.humidity ? true : false
          }
        }).finally(() => {
        })
      } else {
        // 低压
        let obj = {domainCode: domain.code}
        http(api.queryDYGInfo, obj).then(res => {
          this.topPanelData = {
            operationNum: res.oamWorkNum,
            warningNum: res.warningNum,
            faultNum: res.faultNum,
            humidity: res.humidity,
            temperature: res.temperature,
            temperatureShow: res.temperature ? true : false,
            humidityShow: res.humidity ? true : false
          }
        }).finally(() => {
        })
      }
    },
    getStatus(res) {
      this.topPanelData = res
    },
    getInitActiveWarn(data){
      this.activeNumObj = data
    },
    getActiveNum(num){
      this.activeTabRightNum = num
      this.topNumList.forEach(item=>item.isShow = false)
    },
    getTopTab() {
      const typeMap = {
        "ZYPDG": {
          name: "中压柜"
        },
        // "DYPDG": {
        //   name: "低压柜"
        //  },
        "D04": {
          name: "配电室"
        },
        "BYQ": {
          name: "变压器"
        }
      }
      http(api.getMonitorSpecifyNodeNum, {
        projectId: this.getStationCode,
        systemId: SYSTEM_ID.electricity
      }).then(res => {
        for (let ite of res) {
          for (let key in ite) {
            if(key != "DYPDG"){
              this.types.push({label: typeMap[key].name + " · " + ite[key], name: key})
            }
            // if(key == "BYQ"){
            //   this.types.splice(1, 0, {label: typeMap[key].name + "·" + ite[key], name: key})
            // }
            // if(key == "PDG"){
            //   this.types.splice(2, 0, {label: typeMap[key].name + "·" + ite[key], name: key})
            // }
            // if(key == "D04"){
            //   this.types.splice(3, 0, {label: typeMap[key].name + "·" + ite[key], name: key})
            // }
          }
        }
      })
    },
    toggle(str) {
      this.activeTabRight = str
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-tabs .el-tabs__item.is-active {
  color: var(--themeColor) !important;
}

/deep/ .el-tabs .el-tabs__item {
  color: #829199 !important;
}

.rightNum {
  padding: 6px 16px;
  line-height: 14px;
  font-size: 14px;
  color: #525F66;
  font-weight: bold;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  border: 1px solid var(--themeColorAlpha10Per);
  border-radius: 8px;
  cursor: pointer;
  &+.rightNum{
    margin-left:  10px;
  }

  &.active {
    border-radius: 8px;
    border: 1px solid var(--themeColorAlpha10Per);
    background: var(--themeColorAlpha10Per);
    color: var(--themeColor);
  }
}
</style>
