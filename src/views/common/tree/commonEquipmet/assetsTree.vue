<template>
  <div class="assets-tree-wrapper">
    <el-input v-if="searchinp && !lazys" v-model.trim="keywords" :readonly="inputReadonly" class="assets-search"
      placeholder="请输入搜索内容" clearable :maxlength="30" suffix-icon="el-icon-search" @blur="inputReadonly = true"
      @focus="inputReadonly = false" />
    <div class="top-cheked" v-if="showTopChecked">
      <el-checkbox v-model="onlyCheckTwoFlag" v-if="onlyCheckTwo">级联</el-checkbox>
      <el-checkbox v-model="treeCheckStrictly" v-else>级联</el-checkbox>

      <el-checkbox v-model="treeDefaultExpandAll">展开全部</el-checkbox>
    </div>
    <el-tree v-loading="loading" :data="datas" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top"
      ref="tree" :filter-node-method="handleFilterNode" :indent="treeIndent" :props="treeProps"
      :show-checkbox="showCheckbox" :load="loadNode" :lazy="lazys" :check-strictly="!treeCheckStrictly"
      :default-expand-all="treeDefaultExpandAll" :default-expanded-keys="nDefaultExpandedKeys"
      :node-key="treeProps.label" :current-node-key="currentNnodeKey" :default-checked-keys="defaultCheckKeys"
      @check="getCheckeds" @node-click="changeAsset">

      <span slot-scope="{ data }" class="custom-tree-node"
            :class="[
                'custom-tree-node', 'custom-tree-node_' + data.domainCode,
                data.domainCode === currentNodeKey && 'is-active-tree-node',
                hasChildNode(data) && 'has-child'
            ]">
        <span class="tree-label">
          <div class="svgPosition">
            <svg-icon :icon-class="getNodeIcon(data)" :class-name="getNodeIconClassName(data)" />
            <!--<img v-else-if="showStatusIcon(data)" :src="$loadImg(getIconStatus(data))" class="status-pot">-->
            <span v-if="showStatusIcon(data)&&!history" :class="['status-pot', getSpotClass(data)]" />
          </div>
          <iw-tooltip :content="data.domainName" placement="top-start">

            <!-- <span class="one" v-if="lazys">{{ data?.domainName }}</span> -->
            <span class="one" v-html="formatAssetName(data.domainName)" />
          </iw-tooltip>
          <el-badge v-if="showBadge(data) && data.showNum" :class="['status-' + data.showFlag, data.domainCode]"
            :value="data.showNum" />
        </span>
        <div v-if="isRadio" class="node-marks">
          <el-radio v-model="radio" :label="data.domainCode" @click="changeAsset(data)" :disabled="isDisabled(data)">
          </el-radio>
        </div>
      </span>
    </el-tree>
  </div>
</template>

<script>
import {Badge, Tree} from "element-ui"
import {isEmpty, isNumber, trim} from "lodash"
import {getDomainIcon} from "utils/domain"
import {mapGetters} from "vuex"
import IwTooltip from "components/iw/iwTooltip.vue"
// import VirtualTree from "components/virtualTree/virtualTree.vue"

export default {
  name: "assetsTree",
  components: {
    elTree: Tree,
    elBadge: Badge,
    IwTooltip
    // VirtualTree
  },
  props: {
    lazys: {
      type: Boolean
    },
    data: {
      type: Array
    },
    treeProps: {
      type: Object,
      default: () => ({children: "cateDomainTreeVoList", label: "domainCode"})
    },
    history: {
      type: Boolean,
      default: () => false
    },
    breaks: {
      type: Boolean,
      default: () => false
    },
    checkStrictly: {
      type: Boolean,
      default: () => true
    },
    currentNnodeKey: String,
    searchinp: {
      type: Boolean,
      default: () => true
    },
    filterNode: Function,
    hideStatusMark: Boolean,
    showCheckbox: Boolean,
    defaultCheckKeys: Array,
    defaultExpandedKeys: Array,
    defaultExpandAll: {
      type: Boolean,
      default: () => false
    },
    isRadio: {
      type: Boolean,
      default: () => false
    },
    showTopChecked: {
      type: Boolean,
      default: ()=>false
    },
    loading: {
      type: Boolean,
      default: ()=>false
    },
    onlyCheckTwo: {
      type: Boolean,
      default: ()=>false
    }
  },
  data() {
    return {
      radio: "",
      keywords: "",
      currentNodeKey: "",
      inputReadonly: true,
      treeIndent: 0,
      isOverflow: {},
      firstAbleNode: null,
      treeCheckStrictly: !this.checkStrictly,
      treeDefaultExpandAll: this.defaultExpandAll,
      onlyCheckTwoFlag: false,
      checkedKeys: [],
      datas: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    nDefaultExpandedKeys() {
      if (!this.defaultExpandAll) {
        if (!this.defaultExpandedKeys?.length && this.defaultCheckKeys?.length) {
          return this.defaultCheckKeys
        }
        return this.defaultExpandedKeys
      }
      return undefined
    }
  },
  created(){
    this.datas = this.data
  },
  methods: {
    locateToDomain(res, domainCode) {
      this.$nextTick(() => {
        this.datas = res || []
        this.$nextTick(() => {
          const nodeDom = this.getNodeDom(domainCode)
          this.changeAsset(nodeDom?.data)
          this.handleLocateToDomainSuccess(nodeDom)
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
        this.$refs.tree.$el.getElementsByClassName("custom-tree-node_" + domainCode)?.[0]?.scrollIntoView?.()
        this.$nextTick(() => {
          this.$emit("locateToDomainSuccess")
        })
      })
    },
    getNodeDom(nodeKey) {
      return this.$refs.tree.getNode(nodeKey)
    },
    loadNode(node, resolve) {
      this.$emit("loadNode", node, resolve)
    },
    clearKeywords(){
      this.keywords = ""
    },
    handleFilterNode(filterValue, data) {
      const nameFilter = !filterValue ? true : data?.domainName?.indexOf(filterValue.trim()) !== -1
      const customFilter = this.filterNode ? this.filterNode?.(filterValue, data) : true
      return nameFilter && customFilter
    },
    getCheckeds(checked, data) {
      if(this.onlyCheckTwo && this.onlyCheckTwoFlag){
        this.checkedKeys = []
        this.findChecked(checked)
        let realChecked = []
        let ischecked = false
        if(!data.checkedKeys.includes(checked.domainCode)){
          realChecked = data.checkedKeys.filter(item => {
            return !this.checkedKeys.includes(item)
          })
          ischecked = false
        }else{
          realChecked = data.checkedKeys
          ischecked = true
        }
        console.log(checked)
        if(checked?.cateDomainTreeVoList?.length === 0){
          this.setOnlyTwoLevelNode(realChecked, ischecked, checked.parentCode)
        }else{
          this.setOnlyTwoLevelNode(realChecked, ischecked)
        }
      }else{
        let dataList = []
        data.checkedNodes.forEach(item => {
          dataList.push(item)
        })
        this.$emit("getCheckeds", dataList, this.onlyCheckTwoFlag)
      }
    },
    findChecked(checked){
      if(checked.cateDomainTreeVoList?.length){
        checked.cateDomainTreeVoList.map(item => {
          this.findChecked(item)
          this.checkedKeys.push(item.domainCode)

        })
      }
    },
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    showBadge(nodeData) {
      return nodeData.level === 2
    },
    showStatusIcon(nodeData) {
      return nodeData.level >= 3 && nodeData.showFlag > 0
    },
    isDisabled(asset) {
      return !!this.treeProps?.disabled?.(asset)
    },
    getNodeIcon(data) {
      return getDomainIcon(data.domainType)
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    },
    getIconStatus(data) {
      return "/icon/treeIconF" + (data.showFlag + 1) + ".png"
    },
    getSpotClass(data) {
      return {1: "warn", 2: "error"}[data?.showFlag]
    },
    changeAsset(asset) {
      if (this.isDisabled(asset)) {
        this.setTreeCurrentNode(this.currentNodeKey)
      } else if (asset.domainCode !== this.currentNodeKey) {
        this.radio = asset.domainCode
        this.$emit("changeAsset", asset)
        this.setTreeCurrentNode(asset.domainCode)
      }
    },
    getNode(nodeCode) {
      if (nodeCode) {
        return this.$refs.tree?.getNode(nodeCode)
      }
    },
    formatAssetName(name) {
      const searchValue = trim(this.keywords)
      return name.replace(searchValue, `<span class="highlight">${searchValue}</span>`)
    },
    showStatusMark(data) {
      return !this.hideStatusMark && data.domainCode !== "-1" && data.domainType !== "02" && isNumber(data.domainStatus)
    },
    setTreeCurrentNode(nodeKey) {
      this.currentNodeKey = nodeKey
      this.$refs.tree.setCurrentKey(this.currentNodeKey)
    },
    findFirstAbleNodeCode() {
      this.findFirstAvailableAsset(this.data[0] || {})
      return (this.firstAbleNode || {}).domainCode
    },
    findFirstAvailableAsset(asset) {
      if (this.firstAbleNode) {
        return
      }
      if (!this.isDisabled(asset)) {
        this.firstAbleNode = asset
      } else if (!this.firstAbleNode && asset.cateDomainTreeVoList && asset.cateDomainTreeVoList.length) {
        for (let i = 0; i < asset.cateDomainTreeVoList.length; i++) {
          if (this.firstAbleNode) {
            break
          }
          this.findFirstAvailableAsset(asset.cateDomainTreeVoList[i] || [])
        }
      }
    },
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
    changeTreeNodeStatus (node) {
      node.expanded = this.treeDefaultExpandAll
      for (let i = 0; i < node.childNodes.length; i++) {
        node.childNodes[i].expanded = this.treeDefaultExpandAll
        if (node.childNodes[i].childNodes.length > 0) {
          this.changeTreeNodeStatus(node.childNodes[i])
        }
      }
    },
    flattens(arr, parentCode) {
      let levelTwoList = []
      arr.map(item => {
        if(item.domainCode !== parentCode){
          if(item?.cateDomainTreeVoList?.length ){
            levelTwoList.push(...item?.cateDomainTreeVoList, ...arr)
          }
        }
        
      })
      return levelTwoList
    },
    setOnlyTwoLevelNode(checkedKeys, ischecked, parentCode){
      if(checkedKeys){
        this.$refs.tree.setCheckedKeys([])
        this.$refs.tree.setCheckedKeys(checkedKeys)
        if(ischecked){
          let newCheckedNodes = this.$refs.tree.getCheckedNodes()
          let levelTwoList = this.flattens(newCheckedNodes, parentCode)
          if(levelTwoList.length > 0){
            this.$refs.tree.setCheckedNodes(levelTwoList)
          }
        }
      }else{
        let newCheckedNodes = this.$refs.tree.getCheckedNodes()
        let levelTwoList = this.flattens(newCheckedNodes)
        if(levelTwoList.length > 0){
          this.$refs.tree.setCheckedNodes(levelTwoList)
        }
      }
      this.$emit("getCheckeds", this.$refs.tree.getCheckedNodes(), this.onlyCheckTwoFlag)
      // let checkedNodes = this.$refs.tree.getCheckedNodes()
      // console.log(checkedNodes)
      // let levelTwoList = this.flattens(checkedNodes)
      // console.log(levelTwoList)
      // // this.$nextTick(() => {
      // if(levelTwoList.length > 0){
      //   this.$refs.tree.setCheckedNodes(levelTwoList)
      // }
      // console.log(this.$refs.tree.getCheckedNodes())
      //   this.$emit("getCheckeds", this.$refs.tree.getCheckedNodes(), this.onlyCheckTwoFlag)
      // })
      // }else{
      //   // this.$emit("getCheckeds", this.$refs.tree.getCheckedNodes(), this.onlyCheckTwoFlag)
      // }

    }
  },
  watch: {
    lazys() {
      if (this.$refs.tree.store) {
        this.$refs.tree.store.lazy = this.lazys
      }
    },
    defaultCheckKeys() {
      if (this.defaultCheckKeys?.length && !this.defaultExpandAll) {
        this.$nextTick(() => {
          this.$refs.tree.setCheckedKeys(this.defaultCheckKeys)
        })
      }
    },
    currentNnodeKey(val) {
      if (this.currentNnodeKey) {
        this.$refs.tree.setCurrentKey(val)
      }
    },
    keywords() {
      this.$refs.tree.filter(this.keywords)
    },
    data() {
      this.datas = this.data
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
        this.$nextTick(() => {
          const currentNode = this.$refs.tree.getCurrentNode()
          if (currentNode) {
            this.$emit("changeAsset", this.$refs.tree.getCurrentNode(), this.onlyCheckTwoFlag)
          }
        })
      }
      )
    },
    treeDefaultExpandAll(){
      this.changeTreeNodeStatus(this.$refs.tree.store.root)
    },
    onlyCheckTwoFlag(val){
      if(val){
        this.setOnlyTwoLevelNode()
      }else{
        this.$emit("getCheckeds", this.$refs.tree.getCheckedNodes(), this.onlyCheckTwoFlag)
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../style/assets-tree';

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

.flautIcon {
  width: 8px;
  height: 8px;
  position: relative;
  top: -5px;
}

/deep/ .el-badge {
  //margin-top: -10px;
  //margin-left: -10px;
  margin-left: 6px;
  line-height: 16px;
  display: flex;

  .el-badge__content {
    //margin-bottom: 10px;
    line-height: 16px;
    height: 16px;
    padding: 0 5px 2px 5px;
    border: none;
  }

  &.status-1 .el-badge__content {
    background: #F2A230;
  }

  &.status-2 .el-badge__content {
    background: #D92B38;
  }
}

.svgPosition {
  position: relative;
  margin-right: 5px;
  display: flex;

  .node-icon {
    margin-right: 0 !important;
  }

  .status-pot {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;

    &.warn {
      background: #F2A230;
    }

    &.error {
      background: #D92B38;
    }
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
.custom-tree-node:not(.has-child) {
  .node-marks {
    margin-right: 24px;
  }
}

.node-marks {
  display: flex;
  align-items: center;

  ::v-deep .el-radio {
    line-height: 14px;
    float: left;
    color: var(--themeColor);
    margin-left: 6px;
  }
  ::v-deep .el-radio.is-disabled{
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background-color: var(--border);
  }
  ::v-deep .el-radio__label{
    display: none;
  }
}
</style>
