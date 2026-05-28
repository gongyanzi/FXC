<template>
  <div class="tree-container" ref="container">
    <virtual-tree :data="datas" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top" ref="tree"
             :filter-node-method="filterNode" :indent="treeIndent" :props="treeProps" :show-checkbox="showCheckbox"
             :lazy="lazy" :load="loadNode" check-strictly :default-expand-all="false" border
             :default-expanded-keys="[currentNodeKey]" node-key="domainCode" @check-change="getCheckedNodes"
             draggable @node-click="changeAsset" :keeps="keeps" :node-height="nodeHeight">
      <span slot-scope="{data}" class="custom-tree-node"
            :class="[
                data.domainCode === currentNodeKey && 'is-active-tree-node',
                data.domainCode === 'new' && 'is-new',
                hasChildNode(data) && 'has-child',
                'custom-tree-node_' + data.domainCode
                ]"
      >
        <span class="tree-label">
          <svg-icon :icon-class="getNodeIcon(data)" :class-name="getNodeIconClassName(data)"/>
          <iw-tooltip :content="data.domainName">
            <span class="one">{{ data?.domainName }}</span>
          </iw-tooltip>
        </span>
        <div class="node-marks">
          <el-tooltip v-if="data.energyFlag === 1" class="item" effect="dark" content="已绑能耗" placement="bottom-end">
            <svg-icon icon-class="treeIcon2" class-name="operation-icon-primary"/>
          </el-tooltip>

          <el-tooltip v-if="data.lineFlag == '0'" class="item" effect="dark" content="主进线" placement="bottom-end">
            <svg-icon icon-class="treeIcon1" class-name="operation-icon-primary"/>
          </el-tooltip>
          <el-tooltip v-if="data.lineFlag == '1'" class="item" effect="dark" content="备进线" placement="bottom-end">
            <svg-icon icon-class="treeIcon3" class-name="operation-icon-primary"/>
          </el-tooltip>
        </div>

      </span>
    </virtual-tree>
  </div>
</template>

<script>
import {Loading, Tooltip} from "element-ui"
import {isNumber} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {getDomainIcon} from "../../../../utils/domain"
import IwTooltip from "components/iw/iwTooltip.vue"
import http from "http"
import api from "api"
import VirtualTree from "components/virtualTree/virtualTree.vue"

export default {
  name: "assetsTree",
  components: {
    elTooltip: Tooltip,
    IwTooltip,
    VirtualTree
  },
  props: {
    treeProps: {
      type: Object,
      default: () => ({children: "children"})
    },
    hideStatusMark: Boolean,
    showCheckbox: Boolean
  },
  data() {
    return {
      currentNodeKey: "",
      inputReadonly: true,
      treeIndent: 21,
      isOverflow: {},
      loadingService: null,
      datas: [],
      lazy: true,
      keeps: 20,
      nodeHeight: 40
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  beforeDestroy() {
    this.loadingService?.close()
  },
  mounted() {
    this.keeps = Math.ceil(this.$refs.container.clientHeight / this.nodeHeight) * 5
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    locateToDomain(domainCode) {
      this.lazy = false
      if (this.$parent) {
        this.$parent.loadingTree = true
      }
      this.$nextTick(() => {
        http(api.locateTreeToDomain, {domainCode, projectId: this.getStationCode, auth: false})
          .then(res => {
            this.datas = res || []
            this.$nextTick(() => {
              const nodeDom = this.getNodeDom(domainCode)
              this.changeAsset(nodeDom?.data)
              this.currentNodeKey = domainCode
              this.handleLocateToDomainSuccess(nodeDom)
            })
          }).finally(() => {
            if (this.$parent) {
              this.$parent.loadingTree = false
            }
          })
      })
    },
    handleLocateToDomainSuccess(nodeDom) {
      this.$nextTick(() => {
        const domainCode = nodeDom?.data?.domainCode
        const nodesMap = this.$refs.tree.store.nodesMap || {}
        Object.keys(nodesMap).forEach(key => {
          if (key !== domainCode && nodesMap[key]) {
            nodesMap[key].isLeaf = !!nodesMap[key].data?.cateDomainTreeVoList?.length
          }
        })
        let parent = nodeDom.parent
        while (parent && parent?.level > 0) {
          parent.isLeaf = false
          parent.expanded = true
          parent = parent.parent
        }
        this.$nextTick(() => {
          this.scrollIntoDomain(nodeDom.data)
          this.$nextTick(() => {
            this.lazy = true
          })
        })
      })
    },
    scrollIntoDomain(domainData) {
      this.$refs.tree.scrollIntoDomain(domainData)
    },
    loadNode(node, resolve) {
      if (node.data?.cateDomainTreeVoList?.length) {
        resolve(node.data.cateDomainTreeVoList)
      } else if (node.level == 0) {
        this.firstDomain(resolve)
      } else if (node.level >= 1) {
        this.clickParent(node.data, resolve)
      }
    },
    firstDomain(resolve) {
      let params = {
        projectId: this.getStationCode,
        domainCode: -1
      }
      http(api.listLazy, params).then(res => {
        this.datas = res
        if (this.datas?.length) {
          this.$nextTick(() => {
            this.changeAsset(this.datas[0])
          })
        }
        return resolve(res)
      }).catch(() => resolve([]))
    },
    clickParent(assets, resolve) {
      let params = {
        projectId: this.getStationCode,
        domainCode: assets.domainCode
      }
      http(api.listLazy, params).then(res => {
        assets.isLeaf = !res?.length
        assets.cateDomainTreeVoList = res
        return resolve(res)
      }).catch(() => resolve([]))
    },
    getNodeDom(nodeKey) {
      return this.$refs.tree.getNode(nodeKey)
    },
    removeNode(nodeData) {
      this.$refs.tree.remove(nodeData)
      this.$nextTick(() => {
        this.changeAsset(this.$refs.tree.getNode(nodeData?.parentCode)?.data)
      })
    },
    addNode(newNode, parentNodeKey) {
      this.$refs.tree.append(newNode, parentNodeKey)
      const parentNode = this.getNodeDom(parentNodeKey) || {}
      parentNode.expanded = true
    },
    addNodes(newNodes, parentNodeKey) {
      if (newNodes?.length) {
        newNodes?.forEach(node => {
          this.$refs.tree.append(node, parentNodeKey)
        })
        const parentNode = this.getNodeDom(parentNodeKey) || {}
        parentNode.expanded = true
      }
    },
    filterNode(filterValue, data) {
      if (!filterValue) {
        return true
      }
      return data?.domainName?.indexOf(filterValue.trim()) !== -1
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    showBadge(nodeData) {
      return nodeData.domainType === "02" && nodeData.domainStatusNum
    },
    showStatusIcon(nodeData) {
      return nodeData.domainStatus == 2 || nodeData.domainStatus == 3
    },
    getNodeIcon(data) {
      return getDomainIcon(data.domainType)
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    },
    getIconStatus(data) {
      return "/icon/treeIconF" + data.domainStatus + ".png"
    },
    changeAsset(asset) {
      if (asset.domainCode !== this.currentNodeKey) {
        this.loadingService?.close()
        this.setTreeCurrentNode(asset.domainCode)
        this.loadingService = Loading.service({target: ".project-level .right-container", fullscreen: false})
        this.updateNodeData(asset.domainCode).finally(() => this.loadingService?.close())
      }
    },
    updateNodeData(nodeKey) {
      this.cancelRequest(api.cateDomainTreeNodeData.url)
      return http(api.cateDomainTreeNodeData, {domainCode: nodeKey}).then(nodeData => {
        if (nodeData.deleteFlag) {
          this.$message.error("节点已被删除")
          this.removeNode(nodeData)
        } else {
          let node = this.$refs.tree.getNode(nodeKey)
          if (node) {
            const oldNodeData = node.data || {}
            const newNodeData = {...nodeData, cateDomainTreeVoList: oldNodeData.cateDomainTreeVoList}
            Object.assign(node.data, newNodeData)
            this.$emit("changeAsset", nodeData)
            return newNodeData
          }
        }
      })
    },
    showStatusMark(data) {
      return !this.hideStatusMark && data.domainCode !== "-1" && data.domainType !== "02" && isNumber(data.domainStatus)
    },
    setTreeCurrentNode(nodeKey) {
      this.currentNodeKey = nodeKey
      this.$refs.tree.setCurrentKey(this.currentNodeKey)
    },
    getCheckedNodes(data, checked, indeterminate) {
      this.$emit("changeCheckNode", data, checked, indeterminate)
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
@import "../style/virtual-tree";

.tree-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 2px 16px 16px;
  flex: 1;
}

.assets-tree-list {
  overflow: auto;
  padding-right: 14px;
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

.custom-tree-node:not(.has-child) {
  .node-marks {
    margin-right: 24px;
  }
}

.node-marks {
  display: flex;
  align-items: center;

  &:empty {
    display: none;
  }

  .operation-icon-primary {
    width: 16px;
    height: 16px;
    float: right;
    color: var(--themeColor);
    margin-left: 6px;
  }
}

</style>
