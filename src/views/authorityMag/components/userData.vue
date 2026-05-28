<template>
  <div class="dateAuth scrollWarrp">
    <div class="titles">
      <el-radio v-model="selected" label="1" @input="selectAll">自定义</el-radio>
      <el-radio v-model="selected" label="2" @input="selectAll">全部</el-radio>
    </div>
    <div class="projectSel">
      <span>选择项目</span>
      <el-select placeholder="选择项目" style="width: 100%; margin-bottom: 24px" v-model="projectIds"
                 @change="changeProject">
        <el-option v-for="(item, index) in projectLists" :value="item.projectId" :label="item.projectName" :key="index">
          {{
            item.projectName
          }}
        </el-option>
      </el-select>
    </div>
    <div class="contents" >
      <div class="txt">可见区域<span v-if="!showTip &&projectIds" class="showTip">项目管理员所有区域可见</span></div>
      <VirtualTree v-show="selected == 1" v-bind="myTree" ref="tree" :default-expand-all="true" v-loading="loading" :default-checked-keys="codeList"
                   show-checkbox node-key="domainCode" :node-height="treeNodeHeight">
            <div slot-scope="{ data }" class="treeLabel">
              <iw-tooltip :content="data?.label" placement="top-start">
                <span>{{data?.label}}</span>
              </iw-tooltip>
            </div>     
          </VirtualTree>
      <!-- <el-tree v-bind="myTree" ref="tree" v-show="selected == 1" 
      :default-expand-all="true" :default-checked-keys="codeList"
               show-checkbox node-key="domainCode" @check-change="getCheckedNodes">
        <div slot-scope="{ data }" class="treeLabel">
          <iw-tooltip :content="data?.label" placement="top-start">
            <span>{{data?.label}}</span>
          </iw-tooltip>
        </div>
      </el-tree> -->
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
// import {Tree} from "element-ui"
import IwTooltip from "components/iw/iwTooltip.vue"
import VirtualTree from "components/virtualTree/virtualTree.vue"
export default {
  props: {},
  components: {
    // elTree: Tree,
    IwTooltip,
    VirtualTree
  },
  data() {
    return {
      treeNodeHeight: 40,
      loading: false,
      selected: "1",
      projectIds: "",
      codeList: [],
      projectLists: [],
      identityType: "",
      showTip: true,
      myTree: {
        data: [],
        props: {children: "children", label: "label"}
      },
      uncheckedNodes: [],
      type: false
    }
  },
  mounted() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  methods: {
    selectAll() {
      if (this.selected == 2) {
        this.codeList = this.matterTree(this.myTree.data)

        //  设置目前勾选的节点，使用此方法必须设置 node-key 属性
      } else {
        // 全部不选中
        if(this.identityType == 200){
          this.codeList = this.matterTree(this.myTree.data, true)
        }else{
          this.codeList = []
          this.codeList = this.matterTree(this.myTree.data)
        }
      }
    },
    changeProject(val) {
      let isManagerArr = this.projectLists.filter(item => {
        if (val == item.projectId) {
          return item
        }
      })
      if (isManagerArr.length > 0 && isManagerArr[0].identityType == 200) {
        this.identityType = 200
        this.$emit("changeProject", true)
        this.showTip = false
        this.getUserTree(this.treeUserId, this.projectIds)
        this.type = true
      } else {
        this.identityType = ""
        this.$emit("changeProject", false)
        this.showTip = true
        this.getUserTree(this.treeUserId, this.projectIds)
        this.type = false
      }
    },
    getUserTree(userId, proId) {
      let obj = {
        projectId: proId,
        userId: userId
      }
      this.loading = true
      this.uncheckedNodes = []
      http(api.userTree, obj).then((res) => {
        this.$nextTick(() => {
          this.loading = false
          this.myTree.data = res
        })
      }).finally(()=>{
        this.loading = false
      })
    },
    getCheckedNodes() {
      this.codeList = this.$refs.tree.getCheckedKeys()
    },
    confirmAuth() {
      let obj = {
        projectId: this.projectIds,
        userId: this.treeUserId,
        codeList: this.codeList
      }
      http(api.userAuth, obj).then(() => {
        this.$message({
          type: "success",
          message: "操作成功"
        })
        this.codeList = []
        this.projectIds = ""
        this.treeUserId = ""
        this.myTree.data = []
        this.closeDialog()
      })
    },
    // 数据权限
    dataPermiss(row) {
      this.treeUserId = row.userId
      this.projectLists = row.userProjects
      this.codeList = []
      this.myTree.data = []
      this.projectIds = ""
      this.identityType = row.identityType
    },
    matterTree(data, type) {
      console.log(data, type)
      for (let i = 0; i < data.length; i++) {
        // 这里面就是你处理数据的地方
        let domain = data[i] || {}
        console.log(this.codeList)
        if (domain.isSelected == "1" || type) {
          if (this.codeList.indexOf(domain.domainCode) < 0) {
            this.codeList.push(domain.domainCode)
          }
        } else {
          this.uncheckedNodes.push(domain.domainCode)
        }
        if( type && this.identityType == 200){
          domain.disabled = true
        }else{
          domain.disabled = false
        }
        if (domain.children && domain.children.length > 0) {
          // children若不为空数组，则继续 递归调用 本方法
          this.matterTree(domain.children, type)
        }
      }
      return this.codeList
    },
    closeDialog() {
      this.$emit("handleDialog", 2)
    }
  },
  watch: {
    "myTree.data"() {
      if (this.myTree.data?.length && this.$refs.tree) {
        this.$nextTick(() => {
          this.codeList = this.matterTree(this.myTree.data, this.type)
          
          this.uncheckedNodes.forEach(code => {
            const node = this.$refs.tree?.getNode?.(code)
            node?.setChecked(false)
          })
        })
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
}
.contents {
  height: calc(100% - 100px);
  .txt {
    color: var(--fontColorTitle);
    font-size: 16px;
    font-weight: 600;
    padding-bottom: 16px;
  }
  .showTip{
    font-size: 12px;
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
