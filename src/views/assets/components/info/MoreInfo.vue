<template>
  <div class="more-info-wrapper">
    <el-tabs v-model="currentTab" class="">
      <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="getTabLabel(tab)" :name="tab.key">
      </el-tab-pane>
    </el-tabs>
    <div class="botcontent">
        <!-- :baseData="baseData" -->
      <statistics-info 
        :extendList="basicInfo.extendList"
        :areaNodeList="basicInfo.areaNodeList"
        :breakerNodeList="basicInfo.breakerNodeList"
        v-if="currentTab === 'statistics'&&hasData"/>
      <installation-info  v-if="currentTab === 'installationInfo'" :installation-info="tabData"/>
      <other-info v-if="currentTab=='otherInfo'"  :other-info="tabData"></other-info>
      <assets-doc-table v-if="currentTab === 'assetDoc'" :docs="tabData"/>
      <fault-table v-if="currentTab=='faultDoc'||currentTab=='warnDoc'" 
        :fromType="currentTab=='warnDoc'?0:1"></fault-table>
      <operation-table v-if="currentTab=='operationDoc'"></operation-table>
    </div>
  </div>
</template>

<script>
import {TabPane, Tabs} from "element-ui"
import {get, filter} from "lodash"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE, AREA_TYPE_LIST} from "../../../../utils/constants"
import AssetsDocTable from "./assetsDocTable"
import InstallationInfo from "./installationInfo"
import StatisticsInfo from "./statisticsInfo"
import faultTable from "./faultTable.vue"
import operationTable from "./operationTable.vue"
import OtherInfo from "./otherInfo.vue"

export default {
  name: "MoreInfo",
  props: {
    basicInfo: {
      type: Object
    },
    basicList: {
      type: Array
    }
  },
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    StatisticsInfo,
    InstallationInfo,
    AssetsDocTable,
    faultTable,
    operationTable,
    OtherInfo
  },
  data() {
    return {
      currentTab: "statistics",
      tabs: [],
      type: "0",
      baseData: this.basicInfo,
      docTab: {key: "assetDoc", label: "资产文档", data: []},
      faultTab: {key: "faultDoc", label: "故障信息", data: []},
      warnTab: {key: "warnDoc", label: "告警信息", data: []},
      operationTab: {key: "operationDoc", label: "运维信息", data: []}
    }
  },
  methods: {
    getTabLabel(tab) {
      return tab.label// tab.key === "assetDoc" ? `${tab.label} (${tab.data.length})` : tab.label
    },
    areaGetList(num){
      this.tabs[num].data = this.basicInfo?.statisticsList
    },
    getItemIcon(name){
      return filter(this.basicInfo.paramList, (ite)=>ite.paramKey == name)[0]?.paramValue || ""
    }
  },
  computed: {
    hasData(){
      return this.basicInfo.extendList?.length || this.basicInfo.areaNodeList?.length || this.basicInfo.breakerNodeList?.length
    },
    statisticsTab() {
      return {key: "statistics", label: "统计信息", data: this.basicList}
    },
    installationTab() {
      const installCompany = this.isArea ? this.getItemIcon("installCompany") :
        this.basicInfo?.installationList[0]?.paramValue
      const installDate = this.isArea ? this.getItemIcon("installDate") :
        this.basicInfo?.installationList[1]?.paramValue
      return {
        key: "installationInfo",
        label: "安装信息",
        data: [
          {key: "installCompany", label: "安装公司", value: installCompany},
          {key: "installDate", label: "安装时间", value: installDate}
        ]
      }
    },
    othersTab() {
      return {
        key: "otherInfo",
        label: "其他",
        data: this.basicInfo.otherList
      }
    },
    tabData(){
      return filter(this.tabs, (item)=>item.key == this.currentTab)[0]?.data
    },
    isArea(){
      return AREA_TYPE_LIST.includes(this.basicInfo.type)
    }
  },
  watch: {
    basicInfo(val) {
      this.type = val.domainType
      switch (this.type) {
        case DOMAIN_CATEGORY.FLOOR.type: // 楼层
        case DOMAIN_CATEGORY.ROOM.type: // 房间
        case EQUIPMENT_TYPE.LOOP.type: // 回路
        case DOMAIN_CATEGORY.PROJECT.type: // 项目
        case DOMAIN_CATEGORY.BUILDING.type: // 建筑
          this.tabs = [this.statisticsTab]
          this.areaGetList(0)
          break
        // case EQUIPMENT_TYPE.TRANSFORMER.type: // 变压器
        // case EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type: // 配电柜
        //   this.tabs = [this.statisticsTab, this.installationTab, this.docTab]
        //   this.domainAttachmentGetList(2)
        //   break
        case DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type: // 配电室
          this.tabs = [this.statisticsTab, this.installationTab]
          this.areaGetList(0)
          break
        default:
          this.tabs = [this.docTab, this.faultTab, this.warnTab, this.operationTab, this.othersTab]
          break
      }
      this.currentTab = get(this.tabs, "[0].key")
    }
  }
}
</script>

<style lang="less" scoped>
.more-info-wrapper {
  padding: 10px 20px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;

  /deep/ .el-tabs__header {
    border-bottom: 0;
  }

  .botcontent{
    flex: 1;
    overflow: hidden;
    height: 100%;
  }
}


/deep/ .el-tabs {
    .el-tabs__item {
      font-size: 16px !important;

      &.is-active {
        color: var(--fontColorTitle) !important;
      }
    }
    &__content{
      padding-top: 20px;
    }
  }

  /deep/ .el-tabs__header {
    margin-bottom: 0;

    .el-tabs__item {
      height: 40px;
      line-height: 40px;
      color: #778ca2;
    }

    .el-tabs__nav-wrap::after {
      display: none;
    }
  }
</style>
