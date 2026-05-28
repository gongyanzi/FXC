<template>
  <div class="connect-drag-tree">
    <iw-input-with-select class="input-with-select" select-placeholder="类别" input-placeholder="请输入搜索内容"
                          :options="filterOptions" v-model="filterValue" clearable :popper-append-to-body="false"/>
    <div class="tree-container" v-loading="loading">
      <el-tree :data="assetsTree" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top" ref="tree"
               :filter-node-method="filterNode" :indent="treeIndent" :props="treeProps" render-after-expand
               check-strictly :default-expand-all="false" :default-expanded-keys="defaultExpandKeys"
               node-key="domainCode" @node-click="handleNodeClick" :current-node-key="currentNodeCode">
        <span slot-scope="{data, node}" class="custom-tree-node"
              :class="{
            'is-active-tree-node': data.domainCode === currentNodeCode,
            'is-new': data.domainCode === 'new',
            'has-child': hasChildNode(data) }">
          <span class="tree-label" @mousedown="handleDragNode(data, node)">
            <svg-icon :icon-class="getNodeIcon(data)" :class-name="getNodeIconClassName(data)"/>
            <iw-tooltip :content="data.domainName">
              <span class="one" v-html="formatAssetName(data)"/>
            </iw-tooltip>
          </span>
          <div class="node-marks" @mousedown="handleDragNode(data)" v-if="!inNode && !isDisabledNode(data, node)">
            <span class="el-icon-rank dragIcon"></span>
          </div>
        </span>
      </el-tree>
    </div>
  </div>
</template>

<script>
import {Tree} from "element-ui"
import {trim} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {getDomainIcon} from "utils/domain"
import IwTooltip from "components/iw/iwTooltip.vue"
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"
import {isDistributionRoom, isProject, isFloor, isRoom, isBuilding} from "utils/breakers"
import {DOMAIN_CATEGORY} from "utils/constants"

export default {
  name: "assetsTree",
  components: {
    elTree: Tree,
    IwTooltip,
    IwInputWithSelect
  },
  props: {
    assetsTree: Array,
    breakerLargeGroups: Array,
    loading: Boolean,
    draggable: Boolean,
    inNode: Boolean,
    currentNodeCode: String,
    defaultExpandKeys: Array,
    isPowerRoomMode: Boolean, // 是否 配电室->区域 模式
    nodeAddedMap: {} // 节点在工作流上的添加状态 {domainCode: Boolean}
  },
  data() {
    return {
      inputReadonly: true,
      treeIndent: 0,
      isOverflow: {},
      breakTypeList: [],
      filterValue: {input: "", select: ""}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    filterOptions() {
      const {BUILDING, FLOOR, DISTRIBUTION_ROOM, ROOM} = DOMAIN_CATEGORY
      const options = [BUILDING, FLOOR, DISTRIBUTION_ROOM, ROOM]
        .map(({name, type}) => ({value: type, label: name}))
      if (!this.inNode) {
        const equipmentOptions = this.breakerLargeGroups?.filter(item => item.breakerGroup)
          .map(({breakerGroupName, breakerGroup}) => ({value: breakerGroup, label: breakerGroupName})) || []
        options.push(...equipmentOptions)
      }
      return options
    },
    treeProps() {
      return {children: "cateDomainTreeVoList", disabled: this.isDisabledNode}
    }
  },
  mounted(){
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    /**
     * 判断树节点是否禁用（置灰、不可拖拽）
     * @param nodeData 节点数据
     * @param node 节点
     * @returns {boolean} 是否是否禁用
     */
    isDisabledNode(nodeData, node) {
      if (nodeData.domainCode === this.currentNodeCode) {
        return !this.inNode
      }
      return this.isNodeAdded(nodeData) || this.isOriginDisabledNode(nodeData, node)
    },
    /**
     * 判断节点是否已被添加到工作流上
     * @param nodeData 节点数据
     * @returns {boolean} 是否已被添加
     */
    isNodeAdded(nodeData) {
      return !!this.nodeAddedMap?.[nodeData.domainCode]
    },
    /**
     * 按基本业务需求，节点是否禁用（不考虑节点是否已被添加）
     * @param nodeData 节点数据
     * @param node 节点
     * @returns {boolean} 是否是否禁用
     */
    isOriginDisabledNode(nodeData, node) {
      const {domainType} = nodeData
      const {BUILDING, FLOOR, DISTRIBUTION_ROOM, ROOM} = DOMAIN_CATEGORY
      const options = [BUILDING, FLOOR, DISTRIBUTION_ROOM, ROOM].map(item => {
        return item.type 
      })
      if (this.isPowerRoomMode) {
        // 配电室区域模式时，可拖拽项目节点、配电房、项目下区域第一个层级
        const isEnable = isProject(domainType)
            || isDistributionRoom(domainType) 
            || (options.includes(domainType) &&  domainType !== DOMAIN_CATEGORY.EQUIPMENT.type && node.level === 2)
        return !isEnable
      }else{
        //按台区时，不可选择建筑，楼层和配电室
        const isEnable = isProject(domainType) || isBuilding(domainType)
            || isFloor(domainType) || isRoom(domainType)
        return isEnable
      }
    },
    handleDragNode(nodeData, node) {
      if (this.draggable && !this.treeProps.disabled(nodeData, node)) {
        this.$emit("startDragNode", nodeData)
      }
    },
    handleNodeClick(nodeData, node) {
      if (!this.treeProps.disabled(nodeData, node)) {
        this.$emit("clickNode", nodeData)
      }
      this.setCurrentTreeNode(this.currentNodeCode)
    },
    getNode(nodeKey) {
      return this.$refs.tree?.getNode(nodeKey)
    },
    filterTree(filterValue) {
      this.$refs.tree?.filter(filterValue)
    },
    filterNode(filterValue, data) {
      const domainType = filterValue?.select
      const input = filterValue?.input?.trim() || ""
      if (!domainType && !input) {
        return true
      }
      return (!domainType || domainType === data.domainType)
          && (!input || data?.domainName?.indexOf(input) !== -1)
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    getNodeIcon(data) {
      return getDomainIcon(data.domainType)
    },
    getNodeIconClassName(data) {
      return this.currentNodeCode === data.domainCode ? "node-icon active" : "node-icon"
    },
    formatAssetName(domain) {
      const searchValue = trim(this.filterValue.input)
      return domain.domainName.replace(searchValue, `<span class="highlight">${searchValue}</span>`)
    },
    setCurrentTreeNode(nodeKey) {
      this.$refs.tree?.setCurrentKey(nodeKey)
    }
  },
  watch: {
    assetsTree: {
      handler() {
        if (this.assetsTree?.[0]?.domainCode) {
          this.$nextTick(() => {
            this.setCurrentTreeNode(this.currentNodeCode)
          })
        }
      },
      immediate: true
    },
    filterValue(newV, oldV) {
      if (this.assetsTree?.length) {
        const filterChange = (newV.select !== oldV.select) || (newV?.input?.trim() !== oldV?.input?.trim())
        if (filterChange) {
          this.filterTree(this.filterValue)
        }
      }
    },
    currentNodeCode: {
      immediate: true,
      handler() {
        this.setCurrentTreeNode(this.currentNodeCode)
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../../common/tree/style/assets-tree.less";

.tree-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;;
  padding: 0 2px 16px 16px;
}

.assets-tree-list {
  overflow: auto;
  padding-right: 2px;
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

  .operation-icon-primary {
    width: 16px;
    height: 16px;
    float: right;
    color: var(--themeColor);
    margin-left: 6px;
  }
}

.dragIcon {
  color: var(--fontColorDisabled);
  font-weight: 500;
  width: 14px;
  height: 14px;
}

.tree-label {
  user-select: none
}

.connect-drag-tree {
  height: 100%;
  width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
  background: var(--background1stLvContainer);
}

.input-with-select {
  margin: 16px;
  width: auto;
}

/deep/ .input-with-select {
  .el-select {
    width: 100px;
  }
}
</style>
