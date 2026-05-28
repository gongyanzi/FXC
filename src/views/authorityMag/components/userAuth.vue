<template>
  <div class="dateAuth">
    <div class="titles">
      <el-radio v-model="selected" label="1" @input="selectAll">自定义</el-radio>
      <el-radio v-model="selected" label="2" @input="selectAll">全部</el-radio>
    </div>
    <div class="contents " v-show="selected == 1">
      <div class="txt">
        <p class="line"></p>
        可见区域 
        <span v-show="isManagerRole" class="showTip">项目管理员所有区域可见</span>
      </div>
      <VirtualTree v-bind="myTree" ref="tree" :default-expand-all="true" v-loading="loading"
        show-checkbox node-key="domainCode" :node-height="treeNodeHeight" class="scrollWarrp">
        <div slot-scope="{ data }" class="treeLabel">
          <iw-tooltip :content="data?.label" placement="top-start">
            <span>{{data?.label}}</span>
          </iw-tooltip>
        </div>     
      </VirtualTree>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import IwTooltip from "components/iw/iwTooltip.vue"
import VirtualTree from "components/virtualTree/virtualTree.vue"
import {mapGetters} from "vuex"

export default {
  components: {
    IwTooltip,
    VirtualTree
  },
  data(){
    return {
      myTree: {
        data: [],
        props: {children: "children", label: "label", disabled: () => this.isManagerRole}
      },
      selected: "1",
      loading: false,
      virtualTreeKeeps: 30,
      treeNodeHeight: 40
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isManagerRole() {
      return this.userInfo.identityType === 200
    }
  },
  props: {
    userInfo: {}
  },
  mounted() {
    this.virtualTreeKeeps = Math.ceil((this.$refs.tree?.$el?.clientHeight || 0) / this.treeNodeHeight) * 5 
      || this.virtualTreeKeeps
    this.getUserTree(this.userInfo?.userId)
  },
  methods: { 
    confirmAuths() {
      this.$nextTick(() => {
        const checkedCodes = this.$refs.tree?.getCheckedKeys?.() || []
        let obj = {
          projectId: this.getStationCode,
          userId: this.userInfo.userId,
          codeList: checkedCodes
        }
        http(api.userAuth, obj).then(() => {
          this.$message({
            type: "success",
            message: "操作成功"
          })
        })
      })
    },
    getUserTree(userId) {
      let obj = {
        projectId: this.getStationCode,
        userId: userId
      }
      this.loading = false
      http(api.userTree, obj).then((res) => {
        this.myTree.data = res
      }).finally(() => {
        this.loading = false
      })
    },
    selectAll() {
      if (this.isManagerRole) {
        return
      }
      if (this.selected === "2") {
        this.checkAll()
      } else {
        this.checkDefaultChecked()
      }
    },
    checkDefaultChecked() {
      const nodesMap = this.$refs.tree?.store?.nodesMap || {}
      Object.values(nodesMap)?.forEach(node => {
        (this.isManagerRole || node?.data?.isSelected) && (node.setChecked?.(true))
      })
    },
    checkAll() {
      const nodesMap = this.$refs.tree?.store?.nodesMap || {}
      Object.values(nodesMap)?.forEach(node => {
        node.checked = true
      })
    }
  },
  watch: {
    "myTree.data"() {
      if (this.myTree.data?.length && this.$refs.tree) {
        this.$nextTick(this.checkDefaultChecked)
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../common/tree/style/assets-tree';
/deep/ .el-tree-node{
  &:before{
    width: 0 !important;
    height: 0 !important;
  }
  &:after{
    width: 0 !important;
    height: 0 !important;
  }
}
/deep/ .is-leaf{
  &::before{
    opacity: 0;
  }
}
/deep/.is-expanded{
  .el-icon-caret-right{
    transform: rotate(90deg);
  }
}
/deep/.el-tree__empty-block{
  height: 30% !important;
}
/deep/.iw-tooltip{
  width: 80% !important;
}
/deep/.el-tree {
  width: 100%;
  overflow-x: hidden;
  .el-tree-node {
    .el-tree-node__content:has(.el-checkbox){
       .el-tree-node__expand-icon:not(.is-leaf) + .el-checkbox{
        margin-right: 8px !important;
       }
    }
  }
  .el-checkbox{
    margin-right: 8px !important;
  }
  
}
.dateAuth {
  height: 100%;
  overflow-y: auto;
}
.titles {
  padding: 0 0 26px 0;
  ::v-deep .el-radio__label { 
    font-size: 16px;
  }
}
.contents {
  height: calc(100% - 100px);
  .txt {
    color: var(--fontColorTitle);
    font-size: 20px;
    font-weight: 600;
    padding-bottom: 16px;
    display: flex;
    align-items: center;
    .line{
      width: 4px;
      height: 20px;
      background: linear-gradient( 180deg, rgba(0,216,195,0.5) 0%, #00D8C3 100%);
      border-radius: 2px;
      margin-right: 8px;
    }
  }
  .showTip{
    font-size: 16px;
    padding-left: 10px;
    font-weight: 400;
  }
 /deep/.el-tree-node{
  padding-left: 0 !important;
 }
  .treeLabel{
    width: 100%;
    white-space:nowrap;
    overflow:hidden;
    text-overflow:ellipsis;
    font-size: 16px;
  }
}

</style>
