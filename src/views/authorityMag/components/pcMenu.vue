<template>
  <div class="tree-container scrollWarrp">
    <div class="tree-box">
      <div class="tree-nav">
        <div class="item">
          <el-checkbox v-model="isCheckedAll" :indeterminate="isIndeterminate" 
            :disabled="localTreeData?.length === 0 || isAllDisabled"
            class="checkbox-style" @change="handleCheckAllChange">菜单名称</el-checkbox>
        </div>
        <div class="item">操作</div>
      </div>
      <div v-loading="loading" class="tree-content">
        <el-tree ref="tree" :data="localTreeData" node-key="menuId" :props="props" show-checkbox default-expand-all
          @check="handleCheckChange" :default-checked-keys="defaultCheckedKeys">
          <span slot-scope="{data}" class="custom-tree-node">
            <template>
              <div class="node_div">
                <span class="name-box">{{ data.label }}</span>
                <div class="operate-box" >
                  <el-checkbox v-if="data?.button?.length > 0" v-model="data.status" :indeterminate="data.indeterminate"
                    style="margin-right: 10px;" @change="handleButtonsAllChange(data.menuId, $event)"
                    :disabled="!data.isSelected || isAllDisabled">全选</el-checkbox>
                  <el-checkbox-group @change="handleButtonChange(data.menuId, $event)" v-model="data.checkedList">
                    <el-checkbox v-for="item in data.button" :key="item.menuId" :label="item.menuId" 
                    :disabled="!data.isSelected || isAllDisabled">{{ item.label }}</el-checkbox>
                  </el-checkbox-group>
                </div>
              </div>
            </template>
          </span>
        </el-tree>
      </div>
    </div>
  </div>
</template>
<script>
import {Tree} from "element-ui"
import {map, cloneDeep} from "lodash"
export default {
  name: "mpMenu",
  components: {
    elTree: Tree
  },
  data() {
    return {
      loading: false, // 页面预加载
      localTreeData: [],
      defaultCheckedKeys: [],
      isCheckedAll: false, // 是否全选状态
      isIndeterminate: false, // 是否半选状态
      newTreeArray: [], // 过滤新数组
      checkedList: [], // 过滤新数组
      props: { // 配置选项
        children: "children",
        label: "label"
      }
    }
  },
  props: {
    modelData: {
      type: Object,
      default: () => {}
    },
    tableDataMenu: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    isAllDisabled() {
      return this.modelData.identityType === 200
    }
  },
  watch: {
    tableDataMenu: {
      handler(newVal) {
        // 深拷贝：避免修改副本时影响父组件Props
        this.localTreeData = cloneDeep(newVal)

        this.defaultCheckedKeys = this.getCheckedKeys(this.flatten(this.localTreeData))
        this.handleButtonMenu()
        this.$nextTick(() => {
          this.updateCheckAllState()
        })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 更新全选/半选状态
    updateCheckAllState() {
      const allNodes = this.flatten(this.localTreeData)
      const totalNodes = allNodes.length
      const checkedCount = this.$refs.tree.getCheckedKeys().length
      
      this.isCheckedAll = checkedCount === totalNodes
      this.isIndeterminate = checkedCount > 0 && checkedCount < totalNodes
    },
    getCheckedKeys(nodes) {
      return nodes.reduce((keys, node) => {
        if (node.isSelected) {
          keys.push(node.menuId) 
        }
        if (node.children && node.children.length) {
          keys.push(...this.getCheckedKeys(node.children))
        }
        return keys
      }, [])
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.children) ? this.flatten(item.children) : []
        )
      }, [])
    },
    // 初始化树
    handleButtonMenu() {
      let tree = this.flatten(this.localTreeData)
      if (this.isAllDisabled) {
        tree.forEach(item => {
          item.disabled = true
        })
      }
      tree.forEach(item=>{
        if (item?.button?.length > 0) {
          // 根据按钮的isSelected状态初始化
          const checkedList = item.button.filter(btn => btn.isSelected).map(btn => btn.menuId)
          const allSelected = checkedList.length === item.button.length
          const indeterminate = checkedList.length > 0 && !allSelected

          this.$set(item, "status", allSelected)
          this.$set(item, "checkedList", checkedList)
          this.$set(item, "indeterminate", indeterminate)
        }
      })
    },
    // 按钮的全选
    handleButtonsAllChange(id, val) {
      let tree = this.flatten(this.localTreeData)
      tree.forEach(item=>{
        if (item.menuId == id) {
          if (val) {
            item.button.forEach(btn => {
              btn.isSelected = val
            })
          }else{
            item.button.forEach(btn => {
              btn.isSelected = false
            })
          }
          const checkedList = val ? map(item.button, "menuId") : []
          this.$set(item, "status", val)
          this.$set(item, "checkedList", checkedList)
          this.$set(item, "indeterminate", false)
        }
      })
      this.$emit("refreshPcData", tree)
    },
    // 按钮的子级
    handleButtonChange(id, val) {
      let tree = this.flatten(this.localTreeData)
      tree.forEach(item=>{
        if (item.menuId == id) {
          if (val.length === 0) {
            item.button.forEach(btn => {
              btn.isSelected = false
            })
          } else {
            item.button.forEach(btn => {
              btn.isSelected = val.includes(btn.menuId)
            })
          }
          item.status = val.length === item.button.length
          item.indeterminate = val.length > 0 && val.length < item.button.length
        }
      })
      this.$emit("refreshPcData", tree)
    },
    // 树 全选
    handleCheckAllChange(val) {
      let tree = this.flatten(this.localTreeData)
      this.isIndeterminate = false
      if (val) {
        // 全选
        this.$refs.tree.setCheckedNodes(tree)
        tree.forEach(item => {
          item.isSelected = true
          if (item.button?.length > 0) {
            item.button.forEach(btn => {
              btn.isSelected = true
            })
            item.status = true
            item.checkedList = map(item.button, "menuId")
            item.indeterminate = false
          }
        })
        this.$emit("refreshPcData", tree)
      } else {
        // 取消全选
        this.$refs.tree.setCheckedNodes([])
        tree.forEach(item => {
          item.isSelected = false
          if (item.button?.length > 0) {
            item.button.forEach(btn => {
              btn.isSelected = false
            })
            item.status = false
            item.checkedList = []
            item.indeterminate = false
          }
        })
        this.$emit("refreshPcData", [])
      }
    },
    // 当复选框被点击的时候触发
    handleCheckChange(data, node) {
      if (this.isAllDisabled) {
        return 
      }
      let tree = this.flatten(this.localTreeData)
      tree.forEach(item => {
        item.isSelected = node.checkedKeys.includes(item.menuId)
      })
      if (node.checkedNodes.length > 0) {
        this.isCheckedAll = node.checkedKeys.length === tree.length
        this.isIndeterminate = !(node.checkedKeys.length === tree.length)
      } else {
        this.isCheckedAll = false
        this.isIndeterminate = false
      }
      if (data?.button?.length > 0) {
        if (!data.isSelected) {
          this.$set(data, "status", false)
          this.$set(data, "indeterminate", false)
          this.$set(data, "checkedList", [])
        }
      }
      this.$emit("refreshPcData", node.checkedNodes)
    }
  }
}
</script>
<style scoped lang="less">
.tree-container {
  overflow-y: scroll;
  border: 1px solid var(--border);

  .header {
    display: flex;
  }
 
  .tree-box {
    position: relative;
    height: 100%;
 
    .tree-nav {
      height: 57px;
      width: 100%;
      display: flex;
      align-items: center;
      border-bottom: 1px solid var(--border);
      background: var(--background2ndLvContainer) !important;
 
      .item {
        font-size: 14px;
        color: var(--fontColorRegular);
        text-align: left;
 
        .checkbox-style {
          &.el-checkbox:last-of-type {
            margin-right: 12px;
            margin-left: 8px;
          }
          ::v-deep .el-checkbox__label {
            color: var(--fontColorTitle) !important;
            font-weight: bold !important;
            font-size: 14px;
          }
        }
 
        &:nth-child(1) {
          height: 57px;
          line-height: 57px;
          flex: 1;
          padding-left: 16px;
          border-right: 1px solid var(--border);
        }
 
        &:nth-child(2) {
          flex: 0 0 650px;
          padding-left: 16px;
        }
      }
    }
 
    .tree-content {
      .custom-tree-node {
        width: 100%;
        font-size: 14px;
 
        .node_div {
          display: flex;
          align-items: center;
          
 
          span {
            text-align: center;
 
            &.name-box {
              flex: 1;
              text-align: left;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              // line-height: 57px;
              // border-right: 1px solid var(--border);
              // height: 57px;
              height: fit-content;
            }
          }
 
          .size-box,
          .secret-box,
          .download-box {
            flex: 0 0 100px;
          }
 
          .time-box,
          .upload-box,
          .operate-box {
            display: flex;
            width: 650px;
            // flex: 0 0 650px;
            padding-left: 16px;
            flex-wrap: wrap;
            min-height: 50px;
            line-height: 50px;
            border-left: 1px solid var(--border);
          }
        }
      }
    }
  }
}
.el-checkbox-group{
  display: flex;
  flex-wrap: wrap;
}
::v-deep .el-tree-node__content {
  // padding: 28px 0;
  // height: 40px;
  height: fit-content;
  border-bottom: 1px solid var(--border);
}
 
::v-deep .el-button--small {
  font-size: 14px;
}

::v-deep .tree-nav .item {
  color: var(--fontColorTitle) !important;
  font-weight: 500 !important;
  font-size: 16px !important;
}
</style>
