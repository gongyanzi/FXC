<template>
  <div>
    <el-popover placement="bottom" width="widths" trigger="focus" v-model="visible" popper-class="popover">
      <el-tree :data="line" :show-checkbox="false" node-key="menuId" class="treeDown" check-strictly ref="tree"
               :expand-on-click-node="false" :props="defaultProps" @check="checkChange" @node-click="clickthis">
      </el-tree>
      <el-input slot="reference" :class="{ isReverse: visible }" :placeholder="placeholder || '请选择'"
                :value="checkedlistName" clearable size="small" suffix-icon="el-icon-arrow-up" @clear="clears"
                @focus="show">
        click 激活
      </el-input>
    </el-popover>
  </div>
</template>

<script>
import {Popover, Tree} from "element-ui"

export default {
  name: "selectTree",
  components: {
    elTree: Tree,
    elPopover: Popover
  },
  data() {
    return {
      visible: false,
      checkedlist: ""
    }
  },
  props: {
    defaultProps: {
      type: Object,
      default: () => ({
        children: "children",
        label: "label"
      })
    },
    line: Array,
    placeholder: String,
    widths: String,
    checkedlistName: String
  },

  mounted() {

  },
  computed: {},
  created() {
  },
  methods: {
    show() {
      this.visible = true
      this.$forceUpdate()
    },
    checkChange(data, bole) {
      // eslint-disable-next-line vue/no-mutating-props
      this.checkedlistName = []
      this.checkedlist = bole.checkedKeys
      bole.checkedNodes.forEach((v) => {
        // eslint-disable-next-line vue/no-mutating-props
        this.checkedlistName.push(v.label)
      })
      this.$emit("getcheckedlist", this.checkedlist)
    },
    clickthis(e) {
      if (!e.disabled) {
        // eslint-disable-next-line vue/no-mutating-props
        this.checkedlistName = e.label
        this.checkedlist = e.menuId
        this.$emit("getcheckedlist", this.checkedlist)
      }
    },
    clears() {
      // eslint-disable-next-line vue/no-mutating-props
      this.checkedlistName = ""
      this.checkedlist = ""
      this.$emit("getcheckedlist", this.checkedlist)
    },
    arrss() {
    }
  }
}
</script>
<style lang='less' scoped>
/deep/ .el-input__icon.el-icon-arrow-up {
  transform: rotateZ(180deg);
}

.treeDown {
  min-width: 350px;
}

.isReverse {
  /deep/ .el-input__icon.el-icon-arrow-up {
    transform: rotateZ(0);
  }
}
</style>
