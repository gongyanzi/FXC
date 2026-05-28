<template>
  <div class="data-collection">
    <search-head  :dataGatherArr="tabs" :showSearchForm="true" class="searchHead" type="dataCollection"
     @getSearchForm="cbSearchForm" @handleQueryTypeChange="handleQueryTypeChange"
     @handleEquipment="handleEquipment" :energyType="energyType"></search-head>
    <energy-collection v-if="activeTab === 'energy'" :domain="domain"
    class="binding-content" :searchValue="searchValue" ref="energyCollection"/>
    <demand-collection v-if="activeTab === 'demand'" ref="demandCollection"
    :domain="domain" class="binding-content" :searchValue="searchDemandValue"/>
  </div>
</template>

<script>
import EnergyCollection from "./energyCollection.vue"
import DemandCollection from "view/setStructure/dataCollection/demandCollection.vue"
import searchHead from "../extendInfo/searchHead.vue"

export default {
  name: "dataCollection",
  props: {
    domain: {}
  },
  components: {
    EnergyCollection,
    DemandCollection,
    searchHead
  },
  data() {
    return {
      energyType: "",
      activeTab: "energy",
      searchValue: {
        select: "",
        input: ""
      },
      searchDemandValue: {
        select: "electric",
        input: ""
      },
      tabs: [
        {dictKey: "energy", dictValue: "总能耗"}
        // {dictKey: "demand", dictValue: "最大需量"}
      ]
    }
  },
  methods: {
    updateTreeNode(nodeKey) {
      this.$parent.updateTreeNode?.(nodeKey)
    },
    cbSearchForm(val){
      if(this.activeTab === "energy"){
        if(JSON.stringify(this.searchValue) !== JSON.stringify(val)){
          this.searchValue = JSON.parse(JSON.stringify(val))
        }
      }else{
        if(JSON.stringify(this.searchDemandValue) !== JSON.stringify(val)){
          this.searchDemandValue = JSON.parse(JSON.stringify(val))
        }
      }
    },
    handleQueryTypeChange(val){
      this.activeTab = val
      if(val === "demand"){
        this.energyType = "electric"
      }else{
        this.energyType = ""
      }
    },
    handleEquipment(){
      if(this.$refs.energyCollection){
        this.$refs.energyCollection.handleEquipment()
      }
      if(this.$refs.demandCollection){
        this.$refs.demandCollection.handleEquipment()
      }
    }
  }
}
</script>

<style scoped lang="less">
.data-collection {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  .searchHead{
    padding: 0 16px;
  }
  .tabs {
    padding-left: 16px;
    /deep/ .el-tabs__item {
      font-size: 16px;
    }

    /deep/ .el-tabs__header {
      margin-top: 0;
    }
  }

  /deep/ .binding-content {
    width: 100%;
    height: 100%;
    overflow: hidden;

    .operation-row {
      justify-content: flex-end;

      input {
        height: 38px;
      }

      .input-with-select {
        margin-right: 16px;
      }
    }
  }
}
</style>
