<template>
  <div class="treeBox">
    <div class="treeTop">
      <div class="padTop">
        <el-autocomplete v-model="input" :fetch-suggestions="handleSearch" @select="handleSearchSelect" 
        placeholder="请至少输入两个关键字进行搜索" style="width: 100%"
    suffix-icon="el-icon-search" :maxlength="30" clearable :trigger-on-focus="false" />
      </div>
    </div>
    <div class="tree-container" ref="container">
      <virtual-tree :data="datas" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top" ref="tree"
        :indent="21" :props="treeProps" :lazy="lazy" :load="loadNode" check-strictly :default-expand-all="false" border
        :default-expanded-keys="[currentNodeKey]" node-key="domainCode" draggable @node-click="changeAsset" 
        :keeps="keeps" :node-height="nodeHeight" v-loading="loadingTree">
        <span slot-scope="{data}" class="custom-tree-node" :class="[
          data.domainCode == currentNodeKey && 'is-active-tree-node', data.domainCode == 'new' && 'is-new',
                  hasChildNode(data) && 'has-child', 'custom-tree-node_' + data.domainCode]">
          <span class="tree-label">
            <svg-icon :icon-class="data.icon" :class-name="getNodeIconClassName(data)"/>
            <iw-tooltip :content="data.domainName">
              <span class="one">{{ data?.domainName }}</span>
            </iw-tooltip>
          </span>
        </span>
      </virtual-tree>
    </div>
  </div>
</template>

<script>
import {Autocomplete} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import IwTooltip from "components/iw/iwTooltip.vue"
import http from "http"
import api from "api"
import VirtualTree from "components/virtualTree/virtualTree.vue"
import {EventBus} from "../js/bus.js"
export default {
  name: "Home",
  components: {
    elAutocomplete: Autocomplete,
    IwTooltip,
    VirtualTree
  },
  data() {
    return {
      input: "",
      searchResult: [],
      name: "treeChart",
      treeProps: {children: "children"},
      loadingTree: false,
      currentNodeKey: "",
      inputReadonly: true,
      isOverflow: {},
      datas: [],
      lazy: true,
      keeps: 20,
      nodeHeight: 40,
      nodeResolvers: {}
    }
  },
  props: {
    type: String,
    currentNode: Object,
    ISZJX: String,
    hideStatusMark: Boolean
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.keeps = Math.ceil(this.$refs.container.clientHeight / this.nodeHeight) * 5
    EventBus.$on("refreshTree", async (data)=>{
      // 保存当前选中的节点，以便刷新后恢复选中状态
      const previousSelectedKey = this.currentNodeKey
      
      // 刷新树数据
      await new Promise((resolve) => {
        this.firstDomain(resolve)
      })
      
      // 尝试恢复之前选中的节点，如果不存在则选中传入的节点
      let nodeToSelect = data
      if (previousSelectedKey) {
        const previousNode = this.$refs.tree.getNode(previousSelectedKey)
        if (previousNode) {
          nodeToSelect = previousNode.data
        }
      }
      
      // 选中节点
      if (nodeToSelect) {
        this.changeAsset(nodeToSelect)
      }
      
      // 展开传入的节点（通常是新增区域的父节点）
      const node = this.$refs.tree.getNode(data.domainCode)
      if (node) {
        const resolve = this.nodeResolvers[data.domainCode]
        if (resolve) {
          node.loaded = false
          node.expanded = false
          node.childNodes = []
          this.clickParent(data, resolve)
          this.$delete(this.nodeResolvers, data.domainCode)
          this.$nextTick(() => {
            node.expanded = true
          })
        }
      }
    })
    EventBus.$on("deleteNode", async (data)=>{
      this.removeNode(data)
    })
    
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    removeNode(nodeData) {
      this.$refs.tree.remove(nodeData)
      this.$nextTick(() => {
        this.changeAsset(this.$refs.tree.getNode(nodeData?.parentCode)?.data)
      })
    },
    handleSearch(queryString, cb) {
      if (queryString?.length <= 1) {
        cb(this.searchResult || [])
      } else {
        this.cancelRequest(api.domainQueryList.url)
        http(api.domainQueryList, {domainName: queryString, projectId: this.getStationCode})
          .then(res => this.searchResult = res?.map(item => ({...item, value: item.domainName})) || [])
          .catch(() => this.searchResult = [])
          .finally(() => cb(this.searchResult))
      }
    },
    handleSearchSelect(domain) {
      this.searchResult = []
      this.input = ""
      this.locateToDomain(domain?.domainCode)
    },
    locateToDomain(domainCode) {
      this.lazy = false
      if (this.$parent) {
        this.loadingTree = true
      }
      this.$nextTick(() => {
        http(api.lazyLoadingTree, {domainCode, projectId: this.getStationCode})
          .then(res => {
            this.datas = res || []
            this.$nextTick(() => {
              const nodeDom = this.$refs.tree.getNode(domainCode)
              this.changeAsset(nodeDom?.data)
              this.handleLocateToDomainSuccess(nodeDom)
              // 滚动到节点位置
              this.scrollToNode(domainCode)
            })
          }).finally(() => {
            if (this.$parent) {
              this.loadingTree = false
            }
          })
      })
    },
    scrollToNode(domainCode) {
      this.$nextTick(() => {
        // 查找节点对应的 DOM 元素
        const nodeElement = document.querySelector(`.custom-tree-node_${domainCode}`)
        if (nodeElement) {
          // 滚动到节点位置
          nodeElement.scrollIntoView({ 
            behavior: "smooth",
            block: "nearest"
          })
        }
      })
    },
    handleLocateToDomainSuccess(nodeDom) {
      this.$nextTick(() => {
        const domainCode = nodeDom?.data?.domainCode
        const nodesMap = this.$refs.tree.store.nodesMap || {}
        Object.keys(nodesMap).forEach(key => {
          if (key !== domainCode && nodesMap[key]) {
            nodesMap[key].isLeaf = !!nodesMap[key].data?.children?.length
          }
        })
        let parent = nodeDom.parent
        while (parent && parent?.level > 0) {
          parent.isLeaf = false
          parent.expanded = true
          parent = parent.parent
        }
        this.$nextTick(() => {
          this.$nextTick(() => {
            this.lazy = true
          })
        })
      })
    },
    loadNode(node, resolve) {
      this.$set(this.nodeResolvers, node.domainCode, resolve)
      if (node.data?.children?.length) {
        resolve(node.data.children)
      } else if (node.level == 0) {
        this.firstDomain(resolve)
      } else if (node.level >= 1) {
        this.clickParent(node.data, resolve)
      }
    },
    firstDomain(resolve) {
      http(api.lazyLoadingTree, {projectId: this.getStationCode}).then(res => {
        this.datas = res
        this.changeAsset(res[0])
        return resolve(res)
      }).catch(() => resolve([]))
    },
    clickParent(assets, resolve) {
      let params = {
        parentCode: assets?.domainCode,
        projectId: this.getStationCode
      }
      http(api.lazyLoadingTree, params).then(res => {
        assets.children = []
        assets.isLeaf = !res?.length
        assets.children = res
        resolve([])
        this.changeAsset(assets)
        return resolve(res)
      }).catch(() => {})
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    },
    changeAsset(asset) {
      this.currentNodeKey = asset?.domainCode
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(asset?.domainCode) // 手动设置选中状态
      })
      this.$emit("changeAsset", asset)
    }
  },
  watch: {
    lazy() {
      if (this.$refs.tree.store) {
        this.$refs.tree.store.lazy = this.lazy
      }
    }
  }
}
</script>
<style lang="less" scoped>
.treeBox {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.treeList {
  overflow: auto;
  height: 100%;
  padding: 0 20px 30px;
}

.pad20 {
  padding: 0 20px;
}

.treeTop {
  padding: 16px;
}

.padTop {
  padding-top: 10px;
}

.test-svg {
  color: red;
}
@import "../style/virtual-tree.less";

.tree-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-left: 16px;
  flex: 1;
}

.assets-tree-list {
  overflow: auto;
  padding-right: 14px;
  height: calc(100% - 30px);
}

.status-pot {
  margin-top: -10px;
  margin-left: -5px;
  width: 18px !important;
  height: 18px !important;
  object-fit: contain;
}

.custom-tree-node {
  justify-content: space-between;

  &.is-new {
    color: var(--fontColorSecondary);
  }
}
</style>
