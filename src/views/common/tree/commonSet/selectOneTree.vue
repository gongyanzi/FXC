<template>
  <div>
    <el-popover placement="bottom" :min-width="widths" trigger="focus" v-model="visible">
      <el-tree :data="line" :show-checkbox="false" node-key="domainCode" check-strictly ref="tree"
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
      defaultProps: {
        children: "children",
        label: "domainName"
      },
      visible: false,
      checkedlist: "",
      checkedlistName: ""
    }
  },
  props: {
    line: Array,
    placeholder: String,
    widths: String,
    checkedlist2: String,
    checkedlistName2: String
  },

  mounted() {
    if (this.checkedlist2) {
      this.checkedlist = this.checkedlist2,
      this.checkedlistName = this.checkedlistName2
    }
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
      this.checkedlistName = []
      this.checkedlist = bole.checkedKeys
      bole.checkedNodes.forEach((v) => {
        this.checkedlistName.push(v.domainName)
      })
      this.$emit("getcheckedlist", this.checkedlist)
    },
    clickthis(e) {
      if (!e.disabled) {
        this.checkedlistName = e.domainName
        this.checkedlist = e.domainCode
        this.$emit("getcheckedlist", this.checkedlist)
      }

    },
    clears() {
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

.isReverse {
  /deep/ .el-input__icon.el-icon-arrow-up {
    transform: rotateZ(0);
  }
}
</style>
