<template>
  <div class="lazy-tree">
    <div class="checkBox">
      <span>统计维度</span>
      <el-radio-group v-model="dateMethod" @change="changeType" class="">
        <el-radio v-for="(item, index) in timeList" :key="index" :label="item.value" :value="item.value">
          {{ item.key }}
        </el-radio>
      </el-radio-group>
    </div>
    <div class="checkBox">
      <span style="width: 71px;">选择时间</span>
      <el-date-picker
        v-model="dateRange"
        :type="dateType.type"
        placeholder="选择日期"
        :format="dateType.format"
        :value-format="dateType.format"
        :picker-options="dayPickerOptions"
        :popper-class="'custom-date-picker-popper'"
        @change="changeDate"/>
    </div>
    <div class="checkBox">
      <span style="width: 71px;">区域名称</span>
      <el-autocomplete v-model="input" placeholder="请输入" suffix-icon="el-icon-search" style="width: 220px"
      :maxlength="30" clearable :fetch-suggestions="handleSearch" :trigger-on-focus="false" @select="handleSelect"/>
    </div>
    <div class="tree-container" ref="container">
      <virtual-tree :data="treeData" ref="tree" class="scrollWarrp assets-tree-list" icon-class="el-icon-caret-top" 
        :filter-node-method="filterNode" :indent="21" :props="treeProps" :show-checkbox="showCheckbox"
        :lazy="lazy" :load="loadNode" :default-expand-all="false" border check-strictly node-key="domainCode"
        :default-expanded-keys="[currentNodeKey]" :keeps="keeps" :node-height="nodeHeight" draggable
        @node-click="changeAsset" v-loading="loadingTree">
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
import IwTooltip from "components/iw/iwTooltip.vue"
import api from "api"
import http from "http"
import {Autocomplete, DatePicker} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import virtualTree from "components/virtualTree/virtualTree.vue"
import moment from "moment"

export default {
  name: "lazyTree",
  components: {
    elAutocomplete: Autocomplete,
    elDatePicker: DatePicker,
    IwTooltip,
    virtualTree
  },
  props: {
    apiUrl: {
      type: String,
      default: "domainQueryList"
    },
    treeProps: {
      type: Object,
      default: () => ({children: "children"})
    },
    currentNode: Object,
    showCheckbox: Boolean
  },
  data() {
    return {
      input: "",
      searchResult: [],
      currentNodeKey: "",
      treeData: [],
      loadingTree: false,
      lazy: true,
      keeps: 20,
      nodeHeight: 40,
      nodeResolvers: {},
      timeList: [
        {
          key: "日",
          value: "day"
        },
        {
          key: "月",
          value: "month"
        },
        {
          key: "年",
          value: "year"
        }
      ],
      dateMethod: "day",
      dateRange: moment().subtract(1, "days").format("YYYY-MM-DD"),
      dateType: {
        type: "date",
        format: "yyyy-MM-dd"
      },
      dayPickerOptions: {
        disabledDate(time) {
          const now = new Date()
          const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          const oneYearAgoStart = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
          return time.getTime() >= todayStart.getTime() || time.getTime() < oneYearAgoStart.getTime()
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    buildParams: {
      get() {
        return {
          dateTime: this.dateRange,
          dateType: this.dateMethod
        }
      },
      set(val) {
        // 可选：处理从父组件传入的值
      }
    }
  },
  watch: {
    lazy() {
      if (this.$refs.tree.store) {
        this.$refs.tree.store.lazy = this.lazy
      }
    }
  },
  mounted() {
    this.keeps = Math.ceil(this.$refs.container.clientHeight / this.nodeHeight) * 5
    this.$emit("params-change", this.buildParams)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    filterNode(filterValue, data) {
      if (!filterValue) {
        return true
      }
      return data?.domainName?.indexOf(filterValue.trim()) !== -1
    },
    // 搜索区域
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
    // 选择区域名称
    handleSelect(domain) {
      this.searchResult = []
      this.input = domain.domainName
      this.locateToDomain(domain?.domainCode)
    },
    // 获取选择区域
    locateToDomain(domainCode) {
      this.lazy = false
      if (this.$parent) {
        this.loadingTree = true
      }
      this.$nextTick(() => {
        http(api.lazyLoadingTree, {
          domainCode,
          projectId: this.getStationCode
        })
          .then((res) => {
            this.treeData = res || []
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
      http(api.lazyLoadingTree, {projectId: this.getStationCode})
        .then((res) => {
          this.treeData = res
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
      http(api.lazyLoadingTree, params)
        .then((res) => {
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
    hasChildNode(node) {
      const childNode = node[this.treeProps.children]
      return childNode && !!childNode.length
    },
    getNodeIconClassName(data) {
      return this.currentNodeKey === data.domainCode ? "node-icon active" : "node-icon"
    },
    // 选择维度
    changeType(e) {
      switch(e) {
        case "day" :
          this.dateType = {
            type: "date",
            format: "yyyy-MM-dd"
          }
          this.dateRange = moment().subtract(1, "days").format("YYYY-MM-DD")
          break
        case "month" :
          this.dateType = {
            type: "month",
            format: "yyyy-MM"
          }
          this.dateRange = moment().format("YYYY-MM")
          break
        case "year" : 
          this.dateType = {
            type: "year",
            format: "yyyy"
          }
          this.dateRange = moment().format("YYYY")
        default :
          break
      }
      this.buildParams.dateType = this.dateMethod
      this.buildParams.dateTime = this.dateRange
      this.$emit("params-change", this.buildParams)
    },
    // todo 2025-12-05 修改时间 调取接口刷新数据
    changeDate() {
      this.buildParams.dateTime = this.dateRange
      this.$emit("params-change", this.buildParams)
    }
  }
}
</script>

<style scoped lang="less">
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
      background: none !important;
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
  overflow: auto;
}

.assets-tree-list {
  overflow: auto;
  padding-right: 14px;
  background: none;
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
  height: calc(100% - 150px);
  .checkBox {
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: var(--fontColorTitle) !important;
    line-height: 16px;
    span {
      padding-right: 8px;
      display: flex;
      align-items: center;
    }
  }
}
::v-deep .el-radio__label {
  padding-left: 8px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  line-height: 16px;
}
</style>
<style lang="less">
.custom-date-picker-popper {
  position: absolute !important;
  transform-origin: center top !important;
  z-index: 9999 !important;
}
</style>