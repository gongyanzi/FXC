<template>
  <div class="lazy-tree">
    <el-autocomplete v-model="input" placeholder="请至少输入两个关键字进行搜索" suffix-icon="el-icon-search"
      :maxlength="30" clearable :fetch-suggestions="handleSearch" :trigger-on-focus="false" @select="handleSelect"/>
    <!-- <div class="top-cheked" v-if="showTopChecked">
      <el-checkbox v-model="treeCheckStrictly">级联选择</el-checkbox>
    </div> -->
    <div class="tree-container" ref="container">
      <virtual-tree :data="treeData" ref="tree" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top" 
        :filter-node-method="filterNode" :indent="21" :props="treeProps" :show-checkbox="showCheckbox"
        :lazy="lazy" :load="loadNode" :default-expand-all="false" border node-key="domainCode"
        :default-expanded-keys="[currentNodeKey]" :keeps="keeps" :node-height="nodeHeight" draggable
        @node-click="changeAsset" @check="checkChange" v-loading="loadingTree" :check-strictly="!treeCheckStrictly">
        <span slot-scope="{data}" class="custom-tree-node"
          :class="[
            data.domainCode === currentNodeKey && 'is-active-tree-node',
            data.domainCode === 'new' && 'is-new',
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
import api from "api"
import http from "http"
import {Autocomplete} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import {DOMAIN_CATEGORY} from "../../../equipmentMonitor/js/constants"
import iwTooltip from "components/iw/iwTooltip.vue"
import virtualTree from "components/virtualTree/virtualTree.vue"
import bus from "components/common/bus"

export default {
  name: "lazyTree",
  components: {
    elAutocomplete: Autocomplete,
    iwTooltip,
    virtualTree
  },
  props: {
    showTopChecked: {
      type: Boolean,
      default: true  
    },
    apiUrl: {
      type: String,
      default: "deviceControlQueryList"
    },
    treeProps: {
      type: Object,
      default: () => ({children: "children"})
    },
    currentNode: Object,
    showCheckbox: {
      type: Boolean,
      default: () => false
    }
  },
  data() {
    return {
      treeCheckStrictly: false,
      input: "",
      searchResult: [],
      currentNodeKey: "",
      treeData: [],
      loadingTree: false,
      lazy: true,
      keeps: 20,
      nodeHeight: 40,
      nodeResolvers: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    lazy() {
      if (this.$refs.tree.store) {
        this.$refs.tree.store.lazy = this.lazy
      }
    }
  },
  mounted() {
    bus.$on("refreshReportTable", () => {
      this.firstDomain(() => {})
      this.$emit("checkChange", {}, {checkedKeys: []})
    })
    this.keeps = Math.ceil(this.$refs.container.clientHeight / this.nodeHeight) * 5
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.children) ? this.flatten(item.children) : []
        )
      }, [])
    },
    filterNode(filterValue, data) {
      if (!filterValue) {
        return true
      }
      return data?.domainName?.indexOf(filterValue.trim()) !== -1
    },
    handleSearch(queryString, callback) {
      if (queryString?.length <= 1) {
        callback(this.searchResult || [])
      } else {
        this.cancelRequest(api[this.apiUrl].url)
        http(api[this.apiUrl], {domainName: queryString, projectId: this.getStationCode})
          .then(res => this.searchResult = res?.map(item => ({...item, value: item.domainName})) || [])
          .catch(() => this.searchResult = [])
          .finally(() => callback(this.searchResult))
      }
    },
    handleSelect(domain) {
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
        http(api.deviceControlTreelazyLoad, {
          domainCode,
          projectId: this.getStationCode
        })
          .then((res) => {
            this.treeData = res || []
            let tree = this.flatten(this.treeData)
            for (let i in tree) {
              // if (!(tree[i].bottom)) {
              //   tree[i].disabled = true
              // }
              // if (tree[i].isOnLine == 0) { // 0:离线,1:在线
              //   tree[i].disabled = true
              // }
              if (tree[i].domainCategory !== DOMAIN_CATEGORY.EQUIPMENT.type) {
                tree[i].disabled = true
              }
            }
            this.$nextTick(() => {
              const nodeDom = this.$refs.tree.getNode(domainCode)
              this.changeAsset(nodeDom?.data)
              this.handleLocateToDomainSuccess(nodeDom)
              // 滚动到节点位置
              this.scrollToNode(domainCode)
            })
          })
          .finally(() => {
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
        Object.keys(nodesMap).forEach((key) => {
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
      http(api.deviceControlTreelazyLoad, {projectId: this.getStationCode})
        .then((res) => {
          this.treeData = res
          let tree = this.flatten(this.treeData)
          for (let i in tree) {
            // if (!(tree[i].bottom)) {
            //   tree[i].disabled = true
            // }
            // if (tree[i].isOnLine == 0) { // 0:离线,1:在线
            //   tree[i].disabled = true
            // }
            if (tree[i].domainCategory !== DOMAIN_CATEGORY.EQUIPMENT.type) {
              tree[i].disabled = true
            }
          }
          this.changeAsset(res[0])
          return resolve(res)
        })
        .catch(() => resolve([]))
    },
    clickParent(assets, resolve) {
      let params = {
        parentCode: assets?.domainCode,
        projectId: this.getStationCode
      }
      http(api.deviceControlTreelazyLoad, params)
        .then((res) => {
          let tree = this.flatten(res)
          for (let i in tree) {
            // if (!(tree[i].bottom)) {
            //   tree[i].disabled = true
            // }
            // if (tree[i].isOnLine == 0) { // 0:离线,1:在线
            //   tree[i].disabled = true
            // }
            if (tree[i].domainCategory !== DOMAIN_CATEGORY.EQUIPMENT.type) {
              tree[i].disabled = true
            }
          }
          assets.children = []
          assets.isLeaf = !res?.length
          assets.children = res
          resolve([])
          this.changeAsset(assets)
          return resolve(res)
        })
        .catch(() => {})
    },
    changeAsset(asset) {
      this.currentNodeKey = asset?.domainCode
      this.$nextTick(() => {
        this.$refs.tree.setCurrentKey(asset?.domainCode) // 手动设置选中状态
      })
      this.$emit("clickNode", asset)
    },
    checkChange(key, checked){
      this.$emit("checkChange", key, checked)
      bus.$emit("checkChange", key, checked)
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    }
  }
}
</script>

<style scoped lang="less">
.top-cheked{
  margin-bottom: 16px;
}
::v-deep .el-tree {
  & > .el-tree-node {
    padding-left: 0 !important;

    &:after {
      border-top: none !important;
    }

    &:before {
      border-left: none !important;
    }

    & > .el-tree-node:after {
      border-top: none !important;
    }
  }

  .el-tree-node:not(.is-hidden):has(+ .el-tree-node.is-hidden) {
    &:before {
      height: 19px;
    }

    &:has(~ .el-tree-node:not(.is-hidden)) {
      &:before {
        height: unset;
      }
    }
  }

  .el-tree-node {
    position: relative;
    padding-left: 6px;
    border-radius: 5px;

    &[aria-disabled="true"] > .el-tree-node__content {
      cursor: default;
      color: var(--fontColorSecondary);

      &:hover {
        background: none !important;
        color: var(--fontColorSecondary) !important;
      }
    }

    &.is-current:not([aria-disabled="true"]) > .el-tree-node__content {
      background: var(--themeColorAlpha10Per) !important;
      color: var(--themeColor);
    }

    &.is-expanded:has(.el-tree-node:not(.is-hidden)) > .el-tree-node__content {
      .custom-tree-node.has-child {
        position: relative;

        &:before {
          content: "";
          left: 23px;
          position: absolute;
          right: auto;
          border-width: 1px;
          border-left: 1px solid var(--border);
          bottom: 0;
          height: 10px;
          width: 1px;
        }
      }
    }

    &:before {
      content: "";
      left: 7px;
      position: absolute;
      right: auto;
      border-left: 1px solid var(--border);
      bottom: 0;
      top: 0;
      width: 1px;
    }

    &:after {
      content: "";
      left: 7px;
      position: absolute;
      right: auto;
      border-top: 1px solid var(--border);
      height: 20px;
      top: 18px;
      width: 12px;
    }

    .el-tree-node__content > label.el-checkbox {
      margin-left: 8px;
      margin-right: 0;
    }

    .el-tree-node__content {
      justify-content: space-between;
      height: 40px !important;
      padding: 0 10px 0 16px;
      border-radius: 5px;
      color: var(--fontColorTitle);
      background: transparent;
      flex-direction: row-reverse;
      display: flex;
      align-items: center;
      cursor: pointer;

      &:has(.el-checkbox) {
        .el-checkbox {
          margin-right: 8px;
        }

        .el-tree-node__expand-icon.el-icon-caret-top {
          &.is-leaf:not(:has(+ .has-child)) {
            display: block !important;
            pointer-events: none;
          }
        }
      }

      &:has(.custom-tree-node.disabled) {
        &:hover {
          background: none !important;
        }
      }

      .label-text {
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1;
        height: 100%;
        display: flex;
        align-items: center;
      }
    }

    .el-tree-node__expand-icon.el-icon-caret-top {
      height: 24px;
      line-height: 24px;
      color: var(--fontColorRegular);

      &.is-leaf:not(:has(+ .has-child)) {
        color: transparent;
        display: none;
      }

      &.expanded {
        transform: rotate(180deg) !important;
      }
    }
  }

  .el-tree-node__children {
    padding-left: 16px !important;
  }

  .el-tree-node:last-child:before {
    height: 19px;
  }
}

.custom-tree-node {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  padding-left: 16px;
  overflow: hidden;

  &.disabled {
    cursor: default;
    color: var(--fontColorSecondary);
  }

  .tree-label {
    display: flex;
    flex-direction: row;
    align-items: center;
    font-size: 16px;
    line-height: 20px;
    flex-grow: 1;
    overflow: hidden;

    .el-tooltip {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .one {
      ::v-deep .highlight {
        color: var(--themeColor) !important;
        font-weight: bold !important;
      }
    }

    .domain-add {
      font-size: 12px;
      color: #909399;
      margin-left: 10px;
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: break-word;
      flex: 1;
      text-align: end;
    }

    .node-icon {
      width: 14px;
      height: 14px;
      margin-right: 5px;
      flex-shrink: 0;
    }
  }
}

::v-deep .virtual-tree {
  &.border {
    div[role="listitem"]:not(:first-of-type) {
      .custom-tree-node:after {
        content: "";
        position: absolute;
        margin-left: -14px;
        right: auto;
        border-top: 1px solid var(--border);
        height: 20px;
        top: 18px;
        width: 12px;
        z-index: 9;
      }
    }
  }

  div[role="listitem"] {
    .el-tree-node {
      padding: 0;

      &:before,
      &:after {
        border: none !important;
        display: none !important;
      }
    }

    .custom-tree-node {
      &:before {
        border: none !important;
        display: none !important;
      }
    }
  }
}

.tree-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex: 1;
  height: calc(100% - 40px);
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

.lazy-tree {
  width: 100%;
  height: calc(100% - 40px);
  .el-autocomplete {
    width: 100%;
    margin-bottom: 20px;
  }
}
.openCloseBreak{
  margin-left: auto;
  .openBreak,.closeBreak{
    display: inline-block;
    width: 20px;
    height: 20px;
    text-align: center;
    line-height: 20px;
    border-radius: 50%;
    background: rgba(0,216,195,0.1);
    border: 1px solid #00D8C3;
    font-family: PingFangSC, PingFang SC;
    font-weight: 400;
    font-size: 14px;
    color: #00D8C3;
  }
  .closeBreak{
    background: rgba(255,51,68,0.1);
    border: 1px solid #FF3344;
    color: #FF3344;
  }
}

</style>
