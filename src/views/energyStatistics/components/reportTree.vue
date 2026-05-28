<template>
  <div class="assets-tree-wrapper">
    <el-input v-model="keywords" class="assets-search" :readonly="inputReadonly" placeholder="请输入搜索内容" clearable 
    :maxlength="30" suffix-icon="el-icon-search" @blur="inputReadonly = true" @focus="inputReadonly = false" />
    <div class="top-cheked" v-if="showTopChecked">
      <el-checkbox v-model="treeCheckStrictly">级联</el-checkbox>
      <el-checkbox v-model="treeDefaultExpandAll">展开全部</el-checkbox>
    </div>
    <el-tree v-loading="loading" :data="data" ref="tree" :check-strictly="!treeCheckStrictly" 
    class="assets-tree-list scrollWarrp" :default-expand-all="treeDefaultExpandAll" :default-expanded-keys="[currentNodeKey]"
    icon-class="el-icon-caret-top" :default-checked-keys="defaultCheckKeys" :props="treeProps" show-checkbox 
    node-key="id" @check="getCheckedNodes" :filter-node-method="handleFilterNode">
      <span slot-scope="{ data }" class="custom-tree-node">
        <span class="tree-label">
          <svg-icon :icon-class="getNodeIcon(data)" :class-name="getNodeIconClassName(data)" />
          <iw-tooltip :content="data.name">
            <span class="one" v-html="formatAssetName(data.name)" />
          </iw-tooltip>
        </span>
      </span>
    </el-tree>
  </div>
</template>

<script>
import {Tree} from "element-ui"
import {trim, isEmpty} from "lodash"
import IwTooltip from "components/iw/iwTooltip.vue"

export default {
  name: "assetsTree",
  components: {
    elTree: Tree,
    IwTooltip
  },
  props: {
    data: {
      type: Array
    },
    checkStrictly: Boolean,
    treeProps: {
      type: Object,
      default: () => ({children: "children"})
    },
    defaultExpandAll: {
      type: Boolean,
      default: () => false
    },
    defaultCheckKeys: Array,
    showTopChecked: {
      type: Boolean,
      default: ()=>false
    },
    loading: {
      type: Boolean,
      default: ()=>false
    }
  },
  data() {
    return {
      keywords: "",
      inputReadonly: true,
      codeList: [],
      currentNodeKey: "",
      firstAbleNode: null,
      treeCheckStrictly: !this.checkStrictly,
      treeDefaultExpandAll: this.defaultExpandAll
    }
  },
  watch: {
    data() {
      if (isEmpty(this.data)) {
        return
      }
      this.$nextTick(() => {
        if (this.filterNode) {
          this.$refs.tree.filter("")
        }
        if (!this.$refs.tree.getCurrentNode()) {
          this.defaultSelectFirstAble()
        }
      })
    },
    keywords() {
      this.$refs.tree.filter(this.keywords)
    },
    treeDefaultExpandAll(){
      this.changeTreeNodeStatus(this.$refs.tree.store.root)
    }
  },
  methods: {
    defaultSelectFirstAble() {
      if (this.$route.query.domainCode) {
        this.setTreeCurrentNode(this.$route.query.domainCode)
        this.$nextTick(() => {
          const currentNode = this.$refs.tree.getCurrentNode()
          if (!currentNode || this.isDisabled(currentNode)) {
            this.setTreeCurrentNode(this.findFirstAbleNodeCode())
          }
        })
      } else {
        this.setTreeCurrentNode(this.findFirstAbleNodeCode())
      }
    },
    findFirstAbleNodeCode() {
      this.findFirstAvailableAsset(this.data[0] || {})
      return (this.firstAbleNode || {}).id
    },
    findFirstAvailableAsset(asset) {
      if (this.firstAbleNode) {
        return
      }
      if (!this.isDisabled(asset)) {
        this.firstAbleNode = asset
      } else if (!this.firstAbleNode && asset.children && asset.children.length) {
        for (let i = 0; i < asset.children.length; i++) {
          if (this.firstAbleNode) {
            break
          }
          this.findFirstAvailableAsset(asset.children[i] || [])
        }
      }
    },
    isDisabled(asset) {
      return !!this.treeProps?.disabled?.(asset)
    },
    setTreeCurrentNode(nodeKey) {
      this.currentNodeKey = nodeKey
      this.$refs.tree.setCurrentKey(this.currentNodeKey)
    },
    handleFilterNode(filterValue, data) {
      const nameFilter = !filterValue ? true : data?.name?.indexOf(filterValue.trim()) !== -1
      const customFilter = this.filterNode ? this.filterNode?.(filterValue, data) : true
      return nameFilter && customFilter
    },
    formatAssetName(name) {
      const searchValue = trim(this.keywords)
      return name.replace(searchValue, `<span style="color:var(--themeColor)">${searchValue}</span>`)
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    },
    getCheckedNodes(data, checked) {
      this.codeList = []
      checked.checkedNodes.forEach(item => {
        if (item.level == 2) {
          this.codeList.push(item.id)
        }
      })
      this.$emit("changeCheckNode", this.codeList)
    },
    getNodeIcon(data) {
      if (data.level == 0) {
        if (data.name.indexOf("电") >= 0) {
          return "energyTree1"
        } else if (data.name.indexOf("水") >= 0) {
          return "energyTreeWater"
        } else if (data.name.indexOf("气") >= 0) {
          return "energyTree3"
        }
      } else if (data.level == 1) {
        return "allIcon"
      } else if (data.level == 2) {
        return "tree9"
      }
    },
    changeTreeNodeStatus (node) {
      node.expanded = this.treeDefaultExpandAll
      for (let i = 0; i < node.childNodes.length; i++) {
        node.childNodes[i].expanded = this.treeDefaultExpandAll
        if (node.childNodes[i].childNodes.length > 0) {
          this.changeTreeNodeStatus(node.childNodes[i])
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../common/tree/style/assets-tree';

.assets-tree-wrapper {
  padding: 16px 2px 16px 16px;
  display: flex;
  flex-direction: column;
  background: var(--background1stLvContainer);
  margin-left: 0 !important;
  height: 100%;
}

.assets-search {
  margin: 0 14px 16px 0;
  width: auto;
  flex-shrink: 0;
}

.assets-tree-list {
  overflow: auto;
  flex: 1;
  padding-right: 14px;
}

/deep/ .el-tree-node__content {
  padding-left: 0 !important;
}

.flautIcon {
  width: 8px;
  height: 8px;
  position: relative;
  top: -5px;
}

/deep/ .el-badge {
  margin-top: -10px;
  margin-left: -10px;

  .el-badge__content {
    margin-bottom: 10px;
    line-height: 15px;
    height: 15px;
    padding: 0 5px;
    border: none;
  }

  &.status-1 .el-badge__content {
    background: rgb(255, 144, 43);
  }

  &.status-2 .el-badge__content {
    background: rgb(249, 61, 72);
  }
}

.svgPosition {
  position: relative;

  .status-pot {
    position: absolute;
    right: -3px;
    top: -6px;
    // margin-top: -10px;
    // margin-left: -5px;
    width: 18px !important;
    height: 18px !important;
    object-fit: contain;
  }
}
.top-cheked{
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: var(--backgroundWhole);
  margin-bottom: 16px;
  margin-right: 14px;
  border-radius: 4px;
}
</style>
