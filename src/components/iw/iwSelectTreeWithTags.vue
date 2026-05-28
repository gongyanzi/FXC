<template>
  <el-select :value="selectedOptions" :placeholder="placeholder" :size="size" collapse-tags ref="willClose"
             @remove-tag="handleRemoveTag" :multiple="multiple" value-key="domainCode" @clear="handleClear"
             :class="['domain-select', multiple && 'multiple']" :filterable="filterable" :filter-method="handleFilter"
             :clearable="clearable" @visible-change="handleDropdownVisible" :remote="treeLazy"
             :remote-method="remoteSearchMethod" :disabled="selectDisabled"
             :loading="loading" :popper-append-to-body="false">


    <template v-if="queryText">
      <el-option
          v-for="item in queryResults"
          :key="item.domainCode"
          :label="item.domainName"
          :value="item.domainCode"
          class="search-result-option"
          @click.native="handleQueryResultSelect(item)"/>
    </template>

    <template v-else>
      <el-option :value="'checkbox'" class="domain-tree-option" v-if="!queryText">
        <el-checkbox v-model="selectAll" :indeterminate="isIndeterminate" class="checkbox" @change="handleSelectAll"
                     v-if="showSelectAll">全选
        </el-checkbox>
        <VirtualTree ref="selectTree" :data="lazy ? lazyData : treeData" check-on-click-node :props="treeProps"
                     :default-expand-all="defaultExpandAll" :check-strictly="checkStrictly"
                     node-key="domainCode" :show-checkbox="multiple"
                     :default-expanded-keys="nDefaultExpandedKeys" v-loading="treeLoading"
                     @check="handleCheck" @node-click="handleNodeClick" :class="[multiple && 'multiple']"
                     :render-content="renderContent" :filter-node-method="filterNode" :style="treeStyle"
                     :lazy="treeLazy" :load="loadNode" :node-height="26"/>
      </el-option>
      <el-option v-if="echoOption && !queryText" :key="echoOption?.domainCode" :label="echoOption?.domainName"
                 :style="{ display: 'none' }" :value="echoOption"/>
    </template>

  </el-select>
</template>

<script>
import VirtualTree from "components/virtualTree/virtualTree.vue"
import {clone} from "lodash"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "iwSelectTreeWithTags",
  components: {
    VirtualTree
  },
  props: {
    treeData: {
      type: Array
    },
    defaultSelected: {
      type: [Array, Object, String]
    },
    placeholder: {
      type: String,
      default: () => "请选择"
    },
    size: String,
    multiple: Boolean,
    enableTypes: Array,
    showSelectAll: Boolean,
    selectDisabled: Boolean,
    treeProps: {
      type: Object,
      default: () => ({
        children: "cateDomainTreeVoList", 
        label: "domainName"
      })
    },
    checkStrictly: {
      type: Boolean,
      default: () => true
    },
    filterable: {
      type: Boolean,
      default: () => true
    },
    willClose: Boolean,
    clearable: {
      type: Boolean,
      default: () => true
    },
    treeStyle: {},
    defaultExpandAll: {
      type: Boolean,
      default: () => false
    },
    defaultExpandedKeys: Array,
    loading: Boolean,
    lazy: Boolean,
    remoteMethod: Function,
    querySelect: Function,
    locateTreeApi: Object,
    auth: {
      type: Boolean,
      default: () => true
    }
  },
  data() {
    return {
      selectedOptions: this.multiple ? [] : "",
      selectAll: false,
      totalSelectArr: [],
      allSelectableNodeMap: {},
      nDefaultExpandedKeys: [],
      // 回显用的option，第一个选中的option
      echoOption: {},
      treeLazy: false,
      queryText: "",
      queryResults: [],
      treeLoading: false,
      lazyData: [],
      isDefaultAllLoaded: false
    }
  },
  created() {
    this.treeLazy = this.lazy
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    allSelectable() {
      return Object.values(this.allSelectableNodeMap)
    },
    isIndeterminate() {
      return this.selectedOptions.length > 0 && this.allSelectable.length !== this.selectedOptions.length
    }
  },
  watch: {
    treeLazy() {
      if (this.$refs.selectTree?.store) {
        this.$refs.selectTree.store.lazy = this.treeLazy
      }
    },
    selectedOptions(newV, oldV) {
      const isEq = newV === oldV || (newV?.length === 0 && oldV?.length === 0)
      if (!isEq) {
        this.$emit("checkChange", this.selectedOptions)
      }
      // 如果传了willClose 选择完后关闭select
      if (this.willClose) {
        this.$refs.willClose.blur()
      }
    },
    defaultSelected: {
      immediate: true,
      handler() {
        if (this.lazy) {
          this.isDefaultAllLoaded = false
          this.handleLazyTreeDefaultSelected()
        } else {
          this.initDefaultSelected()
        }
      }
    },
    treeData: {
      handler() {
        if (!this.lazy) {
          this.allSelectableNodeMap = {}
          this.$nextTick(this.initDefaultSelected)
          if (!this.defaultExpandedKeys?.length) {
            this.nDefaultExpandedKeys = this.treeData?.[0]?.domainCode ?  [this.treeData[0].domainCode] : []
          }
        }
      },
      immediate: true
    },
    defaultExpandedKeys: {
      handler() {
        if (this.defaultExpandedKeys?.length) {
          this.nDefaultExpandedKeys = this.defaultExpandedKeys
        }
      },
      immediate: true
    }
  },
  methods: {
    handleQueryResultSelect(option) {
      this.queryText = ""
      this.selectedOptions = clone(this.selectedOptions)
      if (!this.locateTreeApi) {
        return
      }
      this.treeLazy = false
      this.treeLoading = true
      this.$nextTick(() => {
        const domainCode = option?.domainCode
        http(this.locateTreeApi, {domainCode, projectId: this.getStationCode, auth: this.auth})
          .then(res => {
            this.lazyData = res || []
            this.$nextTick(() => {
              const nodeDom = this.$refs.selectTree?.getNode(domainCode)
              this.handleLocateToDomainSuccess(nodeDom)
            })
          }).catch(() => {
            this.treeLazy = true
          }).finally(() => this.treeLoading = false)
      })
    },
    handleLocateToDomainSuccess(nodeDom) {
      this.$nextTick(() => {
        const domainCode = nodeDom?.data?.domainCode
        const nodesMap = this.$refs.selectTree.store.nodesMap || {}
        Object.keys(nodesMap).forEach(key => {
          if (key !== domainCode && nodesMap[key]) {
            nodesMap[key].isLeaf = !!nodesMap[key].data?.cateDomainTreeVoList?.length
          }
        })
        let parent = nodeDom?.parent
        while (parent && parent?.level > 0) {
          parent.isLeaf = false
          parent.expanded = true
          parent = parent.parent
        }
        this.$nextTick(() => {
          this.$refs.selectTree?.scrollIntoDomain({domainCode})
          this.treeLazy = true
        })
      })
    },
    remoteSearchMethod(query) {
      this.queryText = query?.trim()
      this.queryResults = []
      this.remoteMethod?.(query, this.resolveRemoteMethod)
    },
    resolveRemoteMethod(results) {
      this.queryResults = results || []
    },
    expandTreeNode(nodeKey) {
      this.$refs.selectTree?.expandNode(nodeKey)
    },
    loadNode(node, resolve) {
      this.$emit("loadNode", node, data => this.resolveNodeLoad(data, resolve))
    },
    resolveNodeLoad(data, resolve) {
      resolve(data)
      if (data?.length) {
        this.$nextTick(() => {
          if (!this.isDefaultAllLoaded) {
            this.$refs.selectTree?.setCheckedNodes(this.selectedOptions)
          }
          this.$nextTick(() => {
            this.handleCheck(this.$refs.selectTree?.getCheckedNodes())
          })
        })
      }
    },
    getNode(nodeKey) {
      if (nodeKey) {
        return this.$refs.selectTree?.getNode?.(nodeKey)
      }
      return {}
    },
    handleCheck(checked) {
      if (this.multiple) {
        this.handleBatchCheck()
      } else {
        this.updateSelectedOptions(checked ?? {})
      }
    },
    handleDropdownVisible(visible) {
      if (!visible) {
        this.handleFilter("")
      }
    },
    handleFilter(filter) {
      this.$refs.selectTree?.filter(filter)
    },
    filterNode(filterValue, data) {
      if (!filterValue) {
        return true
      }
      return data?.domainName?.indexOf(filterValue.trim()) !== -1
    },
    handleRemoveTag(tag) {
      const nodes = this.selectedOptions.filter(domain => domain?.domainCode !== tag?.domainCode)
      this.updateTreeChecked(nodes)
    },
    renderContent(h, {data}) {
      this.updateSelectableNodeMapByNodeData(data)
      const span = h("span", {class: "node-label", text: data?.domainName})
      span.text = data?.domainName
      return span
    },
    updateSelectableNodeMapByNodeData(nodeData) {
      if (nodeData?.domainCode && !this.allSelectableNodeMap[nodeData.domainCode]) {
        const disabled = this.treeProps?.disabled?.(nodeData)
        !disabled && this.$set(this.allSelectableNodeMap, nodeData.domainCode, nodeData)
      }
    },
    handleClear() {
      this.updateTreeChecked(this.multiple ? [] : undefined)
    },
    updateTreeChecked(nodes) {
      if (this.multiple) {
        this.$refs.selectTree?.setCheckedNodes(nodes)
        this.updateSelectedOptions(nodes || [])
      } else {
        this.$refs.selectTree?.setCurrentKey(nodes ?? undefined)
        this.updateSelectedOptions(nodes || [])
      }
    },
    handleLazyTreeDefaultSelected() {
      if (this.defaultSelected) {
        if (this.multiple) {
          this.selectedOptions = this.defaultSelected
        } else {
          this.selectedOptions = [this.defaultSelected]
        }
        this.$refs.selectTree?.setCheckedNodes?.(this.selectedOptions)
      }
    },
    initDefaultSelected() {
      if (this.defaultSelected && this.treeData?.length) {
        if (this.multiple) {
          if (typeof this.defaultSelected[0] === "object") {
            this.$refs.selectTree?.setCheckedNodes(this.defaultSelected)
          } else {
            this.$refs.selectTree?.setCheckedKeys(this.defaultSelected)
          }
          this.handleBatchCheck()
        } else {
          const key = this.defaultSelected?.domainCode ?? this.defaultSelected
          this.$refs.selectTree?.setCurrentKey(key)
          if (this.defaultSelected?.domainCode) {
            this.updateSelectedOptions(this.defaultSelected)
          } else {
            this.$nextTick(() => {
              if (this.selectedOptions.domainCode !== key) {
                this.updateSelectedOptions("")
                this.$refs.selectTree?.setCurrentKey(null)
              } else {
                this.updateSelectedOptions(this.$refs.selectTree?.getCurrentNode() ?? "")
                if (!this.defaultExpandedKeys?.length) {
                  this.nDefaultExpandedKeys = [key]
                }
              }
            })
          }
        }
      } else {
        this.updateSelectedOptions(this.multiple ? [] : "")
      }
    },
    handleSelectAll(val) {
      this.selectAll = val
      this.$refs.selectTree?.setCheckedNodes(this.selectAll ? this.allSelectable : [])
      this.handleBatchCheck()
    },
    handleNodeClick(nodeData, node) {
      if (!this.multiple && !node.checked) {
        this.$refs.selectTree?.setCurrentKey(this.selectedOptions)
      }
    },
    updateEchoOption(selectedOptions) {
      const option = this.multiple ? selectedOptions?.[0] : selectedOptions
      this.echoOption = option || this.allSelectable?.[0]
    },
    handleBatchCheck() {
      let treeCheckedNodes = this.$refs.selectTree?.getCheckedNodes()

      if (this.lazy && this.selectedOptions?.length) {
        let nodesMap = this.$refs.selectTree.store.nodesMap || {}
        let isDefaultAllLoaded = true
        this.selectedOptions?.forEach(item => {
          if (item && !nodesMap[item.domainCode]) {
            isDefaultAllLoaded = false
            treeCheckedNodes.push(item)
          }
        })
        this.isDefaultAllLoaded = isDefaultAllLoaded
      } else {
        this.isDefaultAllLoaded = true
      }

      treeCheckedNodes.forEach(data => this.updateSelectableNodeMapByNodeData(data))
      this.selectAll = this.allSelectable.length === treeCheckedNodes.length
      const selectedOptions = this.selectAll ? this.allSelectable : treeCheckedNodes
      this.updateSelectedOptions(selectedOptions)
    },
    updateSelectedOptions(selectedOptions) {
      this.updateEchoOption(selectedOptions)
      this.$nextTick(() => {
        this.selectedOptions = selectedOptions
      })
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .is-leaf{
  &::before{
    opacity: 0;
  }
}
/deep/.el-checkbox {
  padding: 0 5px !important;

  &.is-disabled {
    display: none;
  }
}
/deep/.is-expanded{
  .el-icon-caret-right{
    transform: rotate(90deg);
  }
}
.checkbox.el-checkbox {
  padding-left: 18px !important;
  margin: 0 !important;
}

.search-result-option {
  flex-shrink: 0;
}

.domain-tree-option {
  height: auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

/deep/ .el-tree {
  color: var(--fontColorRegular);

  &:not(.multiple) {
    .el-tree-node[aria-disabled="true"] > .el-tree-node__content .node-label {
      color: var(--fontColorDisabled);
    }
  }

  .el-tree-node:not([aria-disabled="true"]).is-current > .el-tree-node__content {
    background: var(--themeColorAlpha10Per) !important;
  }

  .node-label {
    padding-right: 8px;
    line-height: 22px;
    padding-bottom: 4px;
  }
}

/deep/ .el-tree-node {
  white-space: normal;
  outline: 0;
  padding-right: 5px;

  .el-tree-node__content {
    text-align: left;
    align-items: baseline;
    height: 100%;
    display: flex;
  }
}

.domain-select {
  width: 100%;

  /deep/ .el-select__tags > span {
    display: flex;
    // width: 100%;
    overflow: hidden;

    .el-tag {
      max-width: unset !important;
      overflow: hidden;

      & + .el-tag {
        flex-shrink: 0;
      }
    }
  }
}

/deep/ .el-checkbox__input.is-disabled {
  display: none;
}

/deep/ .el-select {
  .el-tag__colse.el-icon-close {
    background: var(--infoBtnColorHover) !important;
    font-size: 16px;

    &:hover {
      color: var(--fontColorSecondary);
    }
  }
}

/deep/ .el-select-dropdown.el-popper {
  margin-right: auto;
  right: 8px !important;
  width: fit-content;
  max-width: -webkit-fill-available;

  &:not(:has(.search-result-option)) {
   .el-select-dropdown__wrap {
     overflow: hidden;
   }

    .el-select-dropdown__list {
      overflow: hidden;
    }
  }

  .el-select-dropdown__wrap {
    display: flex;
    flex-direction: column;

    .el-select-dropdown__list {
      display: flex;
      flex-direction: column;

      .el-tree {
        overflow: hidden;
        max-height: 100%;
        display: flex;
        flex-direction: column;

        .virtual-tree {
          max-height: 100%;

          .node-label {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }
}

/deep/ .el-tag.el-tag--info .el-tag__close {
  background: var(--infoBtnColorHover) !important;
  font-size: 16px;
  color: var(--fontColorTitle);
}

/deep/ .virtual-list-wrapper div[role=listitem] {
  &:empty {
    display: none !important;
  }
}

</style>
