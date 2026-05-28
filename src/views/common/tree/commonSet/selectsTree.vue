<template>
  <div>
    <el-popover popper-class="fathermax-h" placement="bottom" width="470" trigger="focus" v-model="visible">
      <el-tree class="fathertree" :data="line" show-checkbox node-key="domainCode" check-strictly ref="tree"
               :default-checked-keys="checkedlist" :props="defaultProps" @check="checkChange"></el-tree>
      <el-input slot="reference" :value="arrss(checkedlistName)" clearable @clear='clears' @focus="show">click 激活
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
      checkedlistName: []
    }
  },
  props: {
    line: Array,
    checkedlist: Array
  },

  mounted() {
    let arr = this.$refs.tree.getCheckedNodes()

    arr.forEach(v => {
      this.checkedlistName.push(v.path + "/" + v.domainName)
    })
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
      if (bole.checkedKeys.length > 2) {
        this.$message({
          type: "error",
          message: "最多增加两个父连线区域"
        })
        this.$refs.tree.setCheckedKeys(this.checkedlist)
        this.visible = false
      } else {
        this.checkedlistName = []
        // this.checkedlist = bole.checkedKeys;
        bole.checkedNodes.forEach((v) => {
          this.checkedlistName.push(v.path + "/" + v.domainName)
        })
        this.$emit("getcheckedlist", this.checkedlist)
      }
    },
    arrss(arr) {
      let str = ""
      if (arr.length == 1) {
        str = arr[0]
      } else if (arr.length == 2) {
        str = arr[0] + "," + arr[1]
      }

      return str
    },
    clears() {
      this.checkedlistName = []
      this.$refs.tree.setCheckedNodes([])
      this.$emit("getcheckedlist", [])
    }
  }
}
</script>
<style lang='less' scoped>
/deep/ .el-checkbox__input.is-disabled {
  display: none;
}

</style>
