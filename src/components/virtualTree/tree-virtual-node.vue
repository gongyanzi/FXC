<template>
  <div
      class="el-tree-node"
      @click.stop="handleClick"
      @contextmenu="($event) => this.handleContextMenu($event)"
      v-if="source.visible"
      :class="{
      'is-expanded': expanded,
      'is-current': source.isCurrent,
      'is-hidden': !!!source.visible,
      'is-focusable': !!!source.disabled,
      'is-checked': !!!source.disabled && source.checked,
      'hide': this.hide
    }"
      role="treeitem"
      tabindex="-1"
      :aria-expanded="expanded"
      :aria-disabled="source.disabled"
      :aria-checked="source.checked"
      ref="node"
  >
    <div class="el-tree-node__content" :style="{ 'padding-left': (source.level - 1) * tree.indent + 'px' }">
      <span aria-hidden="true"></span>
      <span
          :class="[
          { 'is-leaf': source.isLeaf, expanded: !source.isLeaf && expanded },
          'el-tree-node__expand-icon',
          tree.iconClass ? tree.iconClass : 'el-icon-caret-right'
        ]"
          @click.stop="handleExpandIconClick"
      >
      </span>
      <!--      eslint-disable-next-line vue/no-mutating-props-->
      <el-checkbox v-model="source.checked"
                   v-if="showCheckbox"
                   :indeterminate="source.indeterminate"
                   :disabled="!!source.disabled"
                   @click.native.stop
                   @change="handleCheckChange">
      </el-checkbox>
      <span
          v-if="source.loading"
          class="el-tree-node__loading-icon el-icon-loading">
      </span>
      <div style="flex: 1;display: flex;overflow:hidden;">
        <div class="node-border" :style="{height: borderHeight}"></div>
        <node-content :node="source"></node-content>
      </div>
    </div>
  </div>
</template>

<script type="text/jsx">
import ElCheckbox from "element-ui/packages/checkbox"
import emitter from "element-ui/src/mixins/emitter"
import mixinNode from "./mixin/node"

export default {
  name: "ElTreeVirtualNode",
  componentName: "ElTreeVirtualNode",
  mixins: [emitter, mixinNode],
  props: {
    source: {
      default() {
        return {}
      }
    },
    renderContent: Function,
    showCheckbox: {
      type: Boolean,
      default: false
    },
    props: Object,
    borderMap: Object,
    onNodeExpand: Function
  },
  components: {
    ElCheckbox,
    NodeContent: {
      props: {
        node: {
          required: true
        }
      },
      render(h) {
        const parent = this.$parent
        const tree = parent.tree
        const node = this.node
        const {data, store} = node
        const props = this.$parent.props
        return parent.renderContent
          ? parent.renderContent.call(parent._renderProxy, h, {_self: tree.$vnode.context, node, data, store})
          : tree.$scopedSlots.default
            ? tree.$scopedSlots.default({node, data})
            : h("span", {
              style: {
                display: "inline-block",
                width: "100%"
              }
            }, [
              h("span", {
                class: "el-tree-node__label"

              }, [data[props.treeLabel || props.label]])
            ], node[props.treeLabel || props.label])
      }
    }
  },

  data() {
    return {
      tree: null,
      expanded: false,
      childNodeRendered: false,
      oldChecked: null,
      oldIndeterminate: null,
      hide: false
    }
  },
  computed: {
    borderHeight() {
      return (this.borderMap[this.source?.data?.domainCode] || 0) + "px"
    }
  },
  watch: {
    "source.indeterminate"(val) {
      this.handleSelectChange(this.source.checked, val)
    },
    "source.checked"(val) {
      this.handleSelectChange(val, this.source.indeterminate)
    },
    "source.expanded"(val) {
      this.$nextTick(() => this.expanded = val)
      if (val) {
        this.childNodeRendered = true
      }
    }
  },
  created() {
    const parent = this.$parent.$parent.$parent
    this.creator(parent, "source")
  }
}
</script>
<style scoped lang="less">
.el-tree-node {
  transition: all 0.3s;
  max-height: 40px;
  opacity: 1;

  &.hide {
    height: 0 !important;
    transition: all 0.3s linear;
    opacity: 0;
  }
}

.node-border {
  position: absolute;
  content: "";
  right: auto;
  border-width: 1px;
  border-left: 1px solid var(--border);
  top: 30px;
  height: 149px;
  width: 0px;
  z-index: 9;
  margin-left: 22px;
}
</style>
