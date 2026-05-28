<template>
  <div class="health-wrapper">
    <assets-tree ref="tree" :data="assetStations" class="assets-tree" hide-status-mark @changeAsset="changeAsset"
                 :tree-props="treeProps"/>
    <div class="health-content scrollWarrp">
      <slot/>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {isMiddlePowerCircuit} from "../../../../utils/breakers"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "../../../../utils/constants"
import AssetsTree from "../../../common/tree/commonEquipmet/assetsTree"

export default {
  name: "assetsInfo",
  components: {
    AssetsTree
  },
  props: {
    changeAsset: Function
  },
  data() {
    return {
      assetStations: [],
      smartCode: window.smartCode,
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: this.isDisabledNode
      }
    }
  },
  mounted() {
    this.loadAssetStations()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    disabledTreeNodes() {
      const types = [...Object.values(EQUIPMENT_TYPE), ...Object.values(DOMAIN_CATEGORY)]
      return types.map(({type}) => type).filter(type => !isMiddlePowerCircuit(type))
    }
  },
  methods: {
    isDisabledNode(nodeData) {
      return this.disabledTreeNodes.includes(nodeData?.domainType)
    },
    loadAssetStations() {
      http(api.getSpecialDomainTree, {stationCode: this.smartCode, domainCode: "-1"}).then(res => {
        this.assetStations = res ? [res] : []
      })
    }
  }
}
</script>

<style lang="less" scoped>
.health-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  background: @background-grey;
}

.assets-tree {
  width: 330px;
  height: 100%;
  margin-left: 10px;
  flex-shrink: 0;
  margin-right: 10px;
}

.health-content {
  width: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  background: @background-grey;
}

/deep/ .tree-label {
  &.isProject,
  &.isBuild {
    font-weight: normal !important;
  }
}
</style>
