<template>
  <div class="real-time-monitor-wrapper border-bg">
    <iw-tree-collapse class="assets-tree">
      <lazy-tree-search-input auth style="display: block; margin: 16px 16px 0"
                              @select="handleSearchResultSelect"
                              v-show="lazySearch"/>
      <virtual-assets-tree
          ref="assetTree"
          class="loading-target tree"
          :defaultExpandAll="false"
          :tree-props="treeProps"
          @changeAsset="changeAsset"
          :currentNnodeKey="currentNnodeKey"
          :default-expanded-keys="defaultExpandedKeys"
          :lazys="lazy"
          :data="assetStations"
          :key="treeKey"
          :searchinp="!lazySearch"
          @loadNode="handleLoadNode"
          @locateToDomainSuccess="lazy = true"
          v-loading="loadingTree"
      />
    </iw-tree-collapse>
    <div class="real-time-monitor border-bg">
      <template v-if="!domain.type || isDisabledNode({domainType: domain.type})">
        <div class="nomenu">请在左侧树选择支持电力监测的节点</div>
      </template>
      <template v-else-if="activeTabRightNum == 0">
        <breaker-board v-if="noCurrentNode" class="scrollWarrp"/>
        <div class="nomenu" v-else>暂无数据</div>
      </template>
      <template v-else-if="activeTabRightNum==3">
        <cabinetTopPanelNew v-if="isCabinet"></cabinetTopPanelNew>
        <control-log v-else class="ele-content"></control-log>
      </template>
      <template v-else>
        <fault-mag
            v-if="errorWarningObj.isShow &&hasFaultMag"
            :domain="domain"
            :isShowTop="false"
            :activeNum="errorWarningObj.label == '故障' ? '0' : '1'"
        ></fault-mag>
        <div class="nomenu" v-else>暂无权限</div>
      </template>
    </div>
  </div>
</template>

<script>
import api from "api"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import http from "http"
import {assign, find, get, indexOf, isEmpty} from "lodash"
import {mapGetters} from "vuex"
import {isCabinet} from "../../../../utils/breakers"
import {EQUIPMENT_TYPE, SUPPORT_MONITOR_DOMAINS, SYSTEM_ID} from "../../../../utils/constants"
import BreakerBoard from "./BreakerBoard"
import faultMag from "../../../alarm/errorWarningRecords.vue"
import controlLog from "./breakerLog.vue"
import cabinetTopPanelNew from "./cabinetTopPanelNew.vue"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"
import VirtualAssetsTree from "view/common/tree/commonEquipmet/virtualAssetsTree.vue"

export default {
  name: "realTimeModel",
  components: {
    BreakerBoard,
    IwTreeCollapse,
    faultMag,
    controlLog,
    cabinetTopPanelNew,
    LazyTreeSearchInput,
    VirtualAssetsTree
  },
  provide() {
    return {
      domain: this.domain,
      updateIsOnline: (isOnline) => (this.domain.isOnline = isOnline)
    }
  },
  props: {
    activeTabRightNum: {
      type: Number,
      default: 0
    },
    activeTab: {
      type: String,
      default: "0"
    },
    errorWarningObj: {
      type: Object
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    noCurrentNode() {
      return this.domain.code == "" ? false : true
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    lazySearch() {
      return this.activeTab == "0"
    }
  },
  data() {
    return {
      tabIndex: "first",
      domain: {
        code: "",
        type: "",
        name: "",
        breakerCode: "",
        protectorBreakerCode: "",
        protectorDomainCode: "",
        largeType: "",
        voltageType: "",
        isOnline: false
      },
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: this.isDisabledNode
      },
      loadingInstance: undefined,
      currentNnodeKey: "",
      selectedMenu: "",
      hasFaultMag: false,
      defaultExpandedKeys: [],
      lazy: false,
      assetStations: [],
      treeKey: "",
      loadingTree: false,
      menus: []
    }
  },
  mounted() {
    this.handleTreeDataInit()
    this.menus = this.getMenusByEntrance(this.getEntrance)
    this.hasFaultMag = this.handleSelect("/faultMag")
  },
  beforeDestroy() {
    this.loadingInstance?.close()
  },
  watch: {
    activeTab() {
      this.currentNnodeKey = ""
      this.handleActiveTabChange()
    }
  },
  methods: {
    handleTreeDataInit() {
      if (this.$route.query?.domainCode) {
        this.handleSearchResultSelect({domainCode: this.$route.query.domainCode})
      } else {
        this.lazy = true
        this.treeKey++
      }
    },
    handleActiveTabChange() {
      this.loadingTree = true
      if (this.activeTab == "0") {
        this.handleChangeToAllTab()
      } else {
        this.handleChangeToTypeTab()
      }
    },
    handleChangeToTypeTab() {
      this.lazy = false
      let data = []
      http(api.getMonitorSpecifyNodeList, {
        projectId: this.getStationCode,
        systemId: SYSTEM_ID.electricity,
        domainType: this.activeTab
      })
        .then(res => data = res || [])
        .catch(() => (this.assetStations = []))
        .finally(() => {
          this.treeKey = this.activeTab
          this.loadingTree = false
          this.$nextTick(() => {
            if (this.$refs.assetTree) {
              this.$refs.assetTree.datas = data
              if (data[0]?.cateDomainTreeVoList?.[0]) {
                this.defaultExpandedKeys = [data[0].domainCode]
                this.$nextTick(() => {
                  this.$refs.assetTree.changeAsset(data[0].cateDomainTreeVoList[0])
                })
              }
            }
          })
        })
    },
    handleChangeToAllTab() {
      if (this.domain.code) {
        this.handleSearchResultSelect({domainCode: this.domain.code})
        this.treeKey = this.activeTab
      } else {
        this.lazy = true
        this.treeKey = this.activeTab
        this.loadingTree = false
      }
    },
    handleSearchResultSelect(domain) {
      this.lazy = false
      this.loadingTree = true
      this.$nextTick(() => {
        http(api.locateTreeToDomain, {domainCode: domain?.domainCode, projectId: this.getStationCode, auth: true})
          .then(res => {
            this.$refs.assetTree?.locateToDomain(res, domain?.domainCode)
          }).catch(() => {
            this.lazy = true
            this.treeKey++
            this.$router.replace({path: "/monitor/ele/monitoring"})
          }).finally(() => this.loadingTree = false)
      })
    },
    handleLoadNode(node, resolve) {
      if (node?.data?.cateDomainTreeVoList?.length) {
        resolve(node.data.cateDomainTreeVoList)
      } else {
        const domainCode = node?.level === 0 ? -1 : node?.data?.domainCode
        http(api.queryMonitorLazyTree, {projectId: this.getStationCode, domainCode})
          .then(res => {
            return resolve(res || [])
          })
          .catch(() => resolve([]))
      }
    },
    getMenusByEntrance(entrance) {
      if (entrance == "consloe") {
        return this.getAccountNameCn.roleMenuVoMap.groupMenuLeft || []
      } else {
        return [
          ...(this.getAccountNameCn.roleMenuVoMap.sideBarTop || []),
          ...(this.getAccountNameCn.roleMenuVoMap.sideBarBottom || [])
        ]
      }
    },
    handleSelect(e) {
      let path = indexOf(e, "-") === -1 ? e : e.split("-")[0]
      const selectMenu = this.findSelectMenu(path)
      if (selectMenu) {
        this.selectedMenu = selectMenu
        return true
      } else {
        const entrance = this.getEntrance === "consloe" ? "status" : "consloe"
        const menus = this.getMenusByEntrance(entrance)
        const matched = this.findFirstMatchMenu(menus, this.$route.path)
        if (matched) {
          return true
        } else {
          this.selectedMenu = {routeUrl: ""}
          return false
        }
      }
    },
    findSelectMenu(currentPath) {
      return this.findFirstMatchMenu(this.menus, currentPath)
    },
    findFirstMatchMenu(menus, path) {
      return find(menus, (item) => this.isSelectedMenu(item, path)
          || !!find(item?.children, (sub) => this.isSelectedMenu(sub, path))
          || !!find(item?.button, (sub) => this.isSelectedMenu(sub, path)))
    },
    isSelectedMenu(menu, currentUrl) {
      return (
        menu.routeUrl === currentUrl ||
          find(menu.children, ["routeUrl", currentUrl])
      )
    },
    isDisabledNode(nodeData) {
      return !SUPPORT_MONITOR_DOMAINS.includes(nodeData?.domainType)
    },
    changeAsset(asset) {
      const {
        domainCode: code,
        domainName: name,
        breakerCode,
        voltageType,
        domainType: type,
        breakerLargeType: largeType,
        protocol,
        communicationFlag
      } = asset || {}
      if (this.$route.query.domainCode !== code) {
        this.$router.replace({
          path: "/monitor/ele/monitoring",
          query: {domainCode: code}
        })
      }
      const isCabinetNode = isCabinet(type)
      const isOnline = isCabinetNode
      let protectorBreakerCode, protectorDomainCode
      if (isCabinetNode) {
        const protector = this.findIntegratedProtector(asset)
        protectorBreakerCode = get(protector, "electricBreakerCode") // 中压配电柜电气参数从综保读取
        protectorDomainCode = get(protector, "domainCode") // 中压配电柜电气参数从综保读取
      }
      const newDomain = {
        code,
        name,
        breakerCode,
        voltageType,
        type,
        largeType,
        isOnline,
        isCabinet: isCabinetNode,
        protectorBreakerCode,
        protectorDomainCode,
        communicationFlag
      }
      assign(this.domain, newDomain)
      this.$set(this.domain, "protocol", protocol)
      this.$emit("initActiveErrorWarn", {})
      this.$emit("initActiveNum", 0)
      this.$emit("initDomain", this.domain)
      this.$refs.assetTree.setTreeCurrentNode(code)
      if (!this.defaultExpandedKeys.length && asset.parentCode) {
        this.defaultExpandedKeys = [asset.parentCode]
      }
    },
    findIntegratedProtector(asset) {
      if (!isEmpty(asset.children)) {
        let result = find(asset.children, [
          "domainType",
          EQUIPMENT_TYPE.ZHJDBHQ.type
        ])
        if (result) {
          return result
        } else {
          let children = []
          asset.children.forEach((kid) =>
            children.push(...(kid.children || []))
          )
          return this.findIntegratedProtector({children})
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.nomenu {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
}

.real-time-monitor-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

.assets-tree {
  width: 330px;
  box-sizing: border-box;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);

  /deep/ .collapse-button {
    right: -16px;
  }

  .tree {
    overflow: hidden;
  }
}

.monitor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0 20px 0 20px;

  .name-wrapper {
    display: flex;
    align-items: center;
  }

  .asset-name {
    font-size: 20px;
    font-weight: bold;
    margin-right: 20px;
    max-width: 400px;
  }

  /deep/ .el-tabs__header {
    margin-bottom: 0;

    .el-tabs__active-bar {
      display: none !important;
    }

    .el-tabs__item {
      height: 60px;
      line-height: 60px;
      color: var(--fontColorRegular);
      font-size: 14px;

      &.is-disabled {
        color: var(--fontColorDisabled) !important;
        cursor: not-allowed;
      }
    }

    .el-tabs__nav-wrap::after {
      display: none;
    }
  }
}

.real-time-monitor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
  margin: 16px;
  border-radius: 8px;
}

.scrollWarrp {
  overflow: auto;
  width: 100%;
  flex: 1;
}

.nomenu {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  background: var(--background1stLvContainer);
}

.loading-target {
  position: relative;
}

.tabsBox {
  padding: 5px 16px 0 16px;
  border-right: 1px solid var(--border);

  .tab-wrapper {
    width: 100%;

    /deep/ .el-tabs__nav-scroll {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /deep/ .el-tabs__nav {
      width: fit-content;
      display: flex;
      justify-content: center;
    }

    color: var(--fontColorSecondary);
  }

  /deep/ .el-tabs__header {
    margin: 0 !important;
  }

  /deep/ .el-tabs .el-tabs__item {
    padding: 0 !important;
    //width: 150px !important;
    text-align: center;
    line-height: 20px;
    height: 20px;
    margin: 10px 0 15px 0;
    border-right: 1px solid var(--border);
    display: inline-flex;
    align-items: center;
    flex: 1;
    justify-content: center;

    &.is-top:last-child {
      border-right: none;
    }

    &.is-active {
      color: var(--fontColorTitle) !important;
      font-weight: normal !important;
    }
  }

  /deep/ .el-tabs__active-bar {
    height: 2px !important;
  }

  .asset-icon {
    color: var(--fontColorSecondary);
    height: 14px;
    width: 14px;
    margin-right: 5px;
    //vertical-align: baseline;
    &.isactive {
      color: var(--fontColorTitle);
    }
  }
}

.ele-content {
  margin: 0;

  /deep/ .router-con {
  }
}
</style>
