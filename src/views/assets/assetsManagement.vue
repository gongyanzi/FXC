<template>
  <div class="assets-manage-wrapper">
    <iw-tree-collapse class="assets-tree">
      <assets-tree
        v-loading="loadingInstance"
        ref="assetTree"
        :data="assetStations"
        class="loading-target tree"
        :defaultExpandAll="false"
        :tree-props="treeProps"
        @changeAsset="changeAsset"
        :currentNnodeKey="currentNnodeKey"
        :default-expanded-keys="defaultExpandKeys"
      />
    </iw-tree-collapse>
    <div class="assets-manage">
      <assets-info v-loading="loadingInstance"></assets-info>
    </div>
  </div>
</template>

<script>
import {
  EQUIPMENT_TYPE
} from "../../utils/constants"
import api from "api"
import http from "http"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import assetsTree from "../common/tree/commonEquipmet/assetsTree.vue"
import assetsInfo from "./assetsInfo.vue"
import {isCabinet} from "../../utils/breakers"
import {mapGetters, mapMutations} from "vuex"
import {assign} from "lodash"
export default{
  components: {assetsTree, IwTreeCollapse, assetsInfo},
  provide() {
    return {
      domain: this.domain,
      updateIsOnline: (isOnline) => (this.domain.isOnline = isOnline)
    }
  },
  data() {
    return {
      domain: {
        code: "123123",
        type: "NDB",
        name: "",
        breakerCode: "",
        protectorBreakerCode: "",
        protectorDomainCode: "",
        largeType: "NDB",
        voltageType: "",
        isOnline: false
      },
      assetStations: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: this.isDisabledNode
      },
      currentNnodeKey: "",
      loadingInstance: false,
      defaultExpandKeys: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted () {
    this.loadAssetStations()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadAssetStations(){
      this.cancelRequest(api.getCoreBreakerList.url)
      this.loadingInstance = true
      http(api.getCoreBreakerList, {
        projectId: this.getStationCode
      })
        .then((res) => {
          this.loadingInstance = false
          this.assetStations = res || []
        })
        .catch(() => (this.assetStations = []))
        .finally(() => {
          this.loadingInstance = false
        })
    },
    isDisabledNode(nodeData) {
      return  nodeData?.domainType == EQUIPMENT_TYPE.LOOP.type ||  nodeData?.isClick != 0 //!SUPPORT_ASSETS_DOMAINS.includes(nodeData?.domainType) &&
    },
    changeAsset(asset) {
      const {
        domainCode: code,
        domainName: name,
        breakerCode,
        voltageType,
        domainType: type,
        breakerLargeType: largeType,
        protocol
      } = asset || {}
      const isCabinetNode = isCabinet(type)
      const isOnline = isCabinetNode
      let protectorBreakerCode, protectorDomainCode
      const newDomain = {
        code,
        name,
        breakerCode,
        voltageType,
        type,
        domainType: type,
        largeType,
        isOnline,
        isCabinet: isCabinetNode,
        protectorBreakerCode,
        protectorDomainCode,
        protocol
      }
      assign(this.domain, newDomain)
      this.$refs.assetTree.setTreeCurrentNode(code)
      if (!this.defaultExpandKeys.length) {
        this.defaultExpandKeys.push(code)
      }
    }
  }
}

</script>

<style lang="less" scoped>
.assets-manage-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  width: 100%;
  overflow: hidden;
  .assets-tree {
    width: 330px;
    box-sizing: border-box;
    height: 100%;
    flex-shrink: 0;
    .loading-target {
      position: relative;
    }

    .tree {
      border-right: 1px solid var(--border);
    }
  }
}
.assets-manage {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
  margin: 16px;
  border-radius: 8px;
}
</style>
