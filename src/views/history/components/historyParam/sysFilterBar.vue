<template>
  <div class="filter-bar">
   <!-- <div class="searchTop">
       <div class="item">
        <el-select v-model="breakerGroup" clearable placeholder="请选择设备类别" class="dataType">
          <el-option v-for="item in breakTypeList" :key="item.breakerGroup"
                     :label="item.breakerGroupName" :value="item.breakerGroup">
          </el-option>
        </el-select>
      </div>

    </div> -->
    <lazy-tree-search-input auth class="lazy-search" @select="handleSearchResultSelect" v-show="lazySearch"/>
    <virtual-assets-tree class="searchTree"
                ref="assetTree"
                :class="{'lazy-tree': lazySearch}"
                :tree-props="treeProps"
                :defaultExpandAll="defaultExpandAll"
                :checkStrictly="true"
                :default-check-keys="defaultCheckList"
                @changeAsset="handleAssetChange"
                :lazys="lazy"
                :key="treeKey"
                :searchinp="!lazySearch"
                @loadNode="handleLoadNode"
                @locateToDomainSuccess="lazy = true"
                v-loading="loadingTree"
                :default-expanded-keys="defaultExpandedKeys"
                :history="true"/>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE, SYSTEM_ID} from "utils/constants"
import VirtualAssetsTree from "view/common/tree/commonEquipmet/virtualAssetsTree.vue"

export default {
  name: "FilterBar",
  props: {
    itemEn: {
      type: Boolean,
      default: false
    }
  },
  components: {
    LazyTreeSearchInput,
    VirtualAssetsTree
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    lazySearch() {
      return !this.breakerGroup
    }
  },
  data() {
    return {
      breakTypeList: [],
      defaultCheckList: [],
      defaultExpandAll: false,
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode",
        disabled: this.isDisabledNode
      },
      lazy: true,
      treeKey: "",
      breakerGroup: "",
      loadingTree: false,
      defaultExpandedKeys: [],
      currentAsset: {}
    }
  },
  mounted() {
    this.loadBreakerGroupTypes()
  },
  methods: {
    loadBreakerGroupTypes() {
      http(api.historyParameterGroupBreak, {projectId: this.getStationCode})
        .then(res => this.breakTypeList = res)
    },
    handleToLazyTree() {
      if (this.currentAsset?.domainCode) {
        this.handleSearchResultSelect({domainCode: this.currentAsset.domainCode})
        this.treeKey = "lazy"
      } else {
        this.lazy = true
        this.treeKey = "lazy"
        this.loadingTree = false
      }
    },
    handleToFullTree() {
      this.lazy = false
      let data = []
      http(api.getMonitorSpecifyNodeList, {
        projectId: this.getStationCode,
        systemId: SYSTEM_ID.electricity,
        domainType: this.breakerGroup
      })
        .then(res => data = Array.isArray(res) ? res : [])
        .finally(() => {
          this.treeKey = "full"
          this.loadingTree = false
          this.$nextTick(() => {
            if (this.$refs.assetTree) {
              this.$refs.assetTree.datas = data
              if (data[0]?.cateDomainTreeVoList?.[0]) {
                this.defaultExpandedKeys = [data[0].domainCode]
                this.$nextTick(() => {
                  this.$refs.assetTree.changeAsset(data[0].cateDomainTreeVoList[0])
                })
              } else {
                this.currentAsset = {}
              }
            }
          })
        })
    },
    handleSearchResultSelect(domain) {
      this.lazy = false
      this.$nextTick(() => {
        this.loadingTree = true
        http(api.locateTreeToDomain, {domainCode: domain?.domainCode, projectId: this.getStationCode, auth: true})
          .then(res => {
            this.$refs.assetTree?.locateToDomain(res, domain?.domainCode)
          }).catch(() => {
            this.lazy = true
            this.treeKey++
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
    isDisabledNode(nodeData) {
      return nodeData.domainType === EQUIPMENT_TYPE.LOOP.type
          || nodeData.domainCategory !== DOMAIN_CATEGORY.EQUIPMENT.category
          || nodeData.communicationFlag == 0
          || nodeData.loadLine == "1"
    },
    // 选择节点树
    handleAssetChange(data) {
      this.currentAsset = data || {}
    }
  },
  watch: {
    breakerGroup() {
      if (this.breakerGroup) {
        this.handleToFullTree()
      } else {
        this.handleToLazyTree()
      }
    },
    currentAsset() {
      this.$emit("searchBreak", this.currentAsset)
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .el-tag__close.el-icon-close {
  background: var(--infoBtnColorHover) !important;
  font-size: 16px;
}

/deep/ .el-select__tags {
  .el-tag {
    background: var(--infoBtnColorHover) !important;
    border: 1px solid var(--border) !important;
    color: var(--fontColorTitle);
  }
}

/deep/ .el-radio__inner {
  border: 1px solid var(--border) !important;
}

.filter-bar {
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid var(--border);

  .searchTop {
    padding: 0 16px;

    .item {
      display: flex;
      width: 100%;
      height: 40px;
      align-items: center;
      margin-top: 24px;

      .label {
        margin-right: 16px;
        font-size: 14px;
        color: var(--fontColorTitle);
      }

      .date-types {
        border: 1px solid var(--border);
        box-sizing: border-box;
        padding: 11px 16px;
        border-radius: 4px;
        display: flex;
        flex: 1;
      }

      .dataType {
        display: flex;
        flex: 1;
        justify-content: flex-start;
      }
    }
  }

  .searchTree {
    flex: 1;
    border-top: 1px solid var(--border);
    padding-top: 24px;
    margin-top: 24px;
    padding-bottom: 16px;
    overflow: auto;

    &.lazy-tree {
      margin: 0;
      border-top: none;
      padding-top: 16px;
    }
  }

  .lazy-search {
    display: block;
    // margin-top: 24px;
    // border-top: 1px solid var(--border);
    padding: 24px 16px 0;
  }
}

/deep/ .assets-tree-wrapper {
  overflow: hidden;
  border-right: 0;
}
</style>
