<template>
  <div class="circuitBreakerBotBoard">
    <el-tabs v-model="activeTabRight" @tab-click="handleClick">
      <el-tab-pane v-for="(item,index) in tabRight" :key="index" :label="item.label" :name="item.name"/>
    </el-tabs>
    <div class="device-control-content">
      <electricParameterLine ref="electricParameterLine" v-if="activeTabRight == 0" @tabClick="tabClick"
        :electricParameterLineData="electricParameterLineData" :electricParameterTab="electricParameterTab"/>
      <energyInfoBar v-if="activeTabRight == 1" :energyInfoBarData="energyInfoBarData" @changeDate="changeDate"/>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Tabs, TabPane} from "element-ui"
import electricParameterLine from "../common/electricParameterLine"
import energyInfoBar from "../common/energyInfoBar"
export default {
  name: "circuitBreakerBotBoard",
  props: {
    treeNodeData: Object
  },
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    electricParameterLine,
    energyInfoBar
  },
  data() {
    return {
      activeTabRight: "0",
      tabRight: [
        {
          label: "电气参数",
          name: "0"
        },
        {
          label: "用能信息",  
          name: "1"
        }
      ],
      electricParameterTab: [],
      electricParameterLineData: {},
      activeLegend: [
        {energyList: "今年", energyBeforeList: "去年", dateType: "1"},
        {energyList: "本月", energyBeforeList: "上月", dateType: "2"},
        {energyList: "今日", energyBeforeList: "昨日", dateType: "3"}
      ],
      energyInfoBarData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    treeNodeData: {
      handler() {
        this.activeTabRight = "0"
        this.electricParameterTab = []
        this.electricParameterLineData = {}
        this.energyInfoBarData = {}
        this.$nextTick(() => {
          this.getEquipmentElectricityParameterTab()
        })
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleClick({name}) {
      this.activeTabRight = name
      if (name == "1") {
        this.getEquipmentEnergyInformationBar(3)
      }else{
        this.getEquipmentElectricityParameterTab()
      }
    },
    getEquipmentElectricityParameterTab() {
      http(api.equipmentElectricityParameterTab, {breakerCode: this.treeNodeData.breakerCode, type: 0}).then((res) => {
        this.electricParameterTab = res
        if (this.electricParameterTab.length > 0) {
          this.$refs.electricParameterLine.currentIndex = 0
          this.getEquipmentElectricityParameterLine(this.electricParameterTab[0])
        } else {
          this.electricParameterLineData = {xlist: [], ylist: {}}
        }
      })
    },
    getEquipmentElectricityParameterLine(tableName) {
      this.electricParameterLineData = {xlist: [], ylist: {}}
      http(api.equipmentElectricityParameterLine, {
        breakerCode: this.treeNodeData.breakerCode,
        tableName
      }).then((res) => {
        this.electricParameterLineData = res
      })
    },
    tabClick(tableName) {
      this.getEquipmentElectricityParameterLine(tableName)
    },
    getEquipmentEnergyInformationBar(dateType) {
      http(api.equipmentEnergyInformationBar, {
        breakerCode: this.treeNodeData.breakerCode,
        dateType
      }).then((res) => {
        this.energyInfoBarData = res
        const targetItem = this.activeLegend.find(item => item.dateType == dateType)
        if (targetItem) {
          this.energyInfoBarData.ylist = [
            {
              name: targetItem.energyList, // 如 "今年"
              data: [...this.energyInfoBarData.energyList] // 拷贝当前数据数组
            },
            {
              name: targetItem.energyBeforeList, // 如 "去年"
              data: [...this.energyInfoBarData.energyBeforeList] // 拷贝历史数据数组
            }
          ]
        } else {
          this.energyInfoBarData = {}
        }
      })
    },
    changeDate(dateType) {
      this.getEquipmentEnergyInformationBar(dateType)
    }
  }
  
}
</script>

<style scoped lang="less">
.circuitBreakerBotBoard {
  width: 100%;
  height: 100%;
  padding: 24px;
  .device-control-content{
    width: 100%;
    height: calc(100% - 40px);
  }
}
</style>
