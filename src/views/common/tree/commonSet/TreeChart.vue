<template>
  <div class="treeBox">
    <div class="treeTop">
      <div class="treeTt">
        <el-tooltip v-if="isShowNewNodeBtn" effect="dark" content="新增节点" placement="bottom-start" key="1">
          <el-button size="mini" type="primary" icon="el-icon-plus" @click="handleAddNewNode" class="operation"
                     :disabled="currentNode.domainCode == null ? true : false" key="1"/>
        </el-tooltip>

        <template v-if="currentNode.setLineFlag === 0">
          <template v-if="currentNode.lineFlag === '0' || currentNode.lineFlag === '1'">
            <el-tooltip effect="dark" content="取消主/备进线" placement="bottom-start" key="2">
              <el-button size="small" type="primary" @click="handleRemoveLine()" class="operation" key="2">
                <svg-icon icon-class="incoming-line-cancel" class-name="operation-icon primary"/>
              </el-button>
            </el-tooltip>
          </template>
          <template v-else>
            <el-tooltip effect="dark" content="设为主进线" placement="bottom-start" key="3">
              <el-button size="small" type="primary" @click="handleSetLine(0)" class="operation" key="3">
                <svg-icon icon-class="treeIcon1" class-name="operation-icon primary"/>
              </el-button>
            </el-tooltip>
            <el-tooltip effect="dark" content="设为备进线" placement="bottom-start" key="4">
              <el-button size="small" type="primary" @click="handleSetLine(1)" class="operation" key="4">
                <svg-icon icon-class="treeIcon3" class-name="operation-icon primary"/>
              </el-button>
            </el-tooltip>
          </template>
        </template>

        <el-tooltip effect="dark" content="导入" placement="bottom-start" key="6">
          <el-button size="mini" type="info" class="operation" key="6" :disabled="isImportDisabled"
                     @click="isShowImportModal = true">
            <svg-icon icon-class="import" class-name="operation-icon"/>
          </el-button>
        </el-tooltip>

        <el-tooltip effect="dark" content="导出" placement="bottom-start" key="5">
          <el-button size="mini" type="info" class="operation" key="5" disabled>
            <svg-icon icon-class="export" class-name="operation-icon"/>
          </el-button>
        </el-tooltip>

        <el-tooltip effect="dark" content="删除节点" v-if="isShowDelNodeBtn" placement="bottom-start" key="7">
          <el-button size="mini" type="danger" plain @click="handleDel" class="operation" key="7">
            <img :Src="$loadImg('/icon/delete.svg')"/>
          </el-button>
        </el-tooltip>
      </div>
      <div class="padTop">
        <lazy-tree-search-input style="width: 100%" @select="handleSearchSelect" :auth="false"/>
      </div>
    </div>
    <distribution-tree ref="tree" @changeAsset="clickNode" :tree-props="treeProps" v-loading="loadingTree"
                       v-if="showTree"/>

    <new-node-modal :visible.sync="isShowNewNodeModal" @confirm="handleAddNewNodeSuccess" :current-node="currentNode"
                    :current-node-dom="currentNodeDom"/>

    <import-modal v-if="isShowImportModal" @success="handleImportSuccess" @close="isShowImportModal = false"
                  :action="uploadAPi.url" :template-href="templateHref"/>
  </div>
</template>

<script>
import api from "api"
import {Tooltip} from "element-ui"
import http from "http"
import {filter} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {DOMAIN_CATEGORY} from "utils/constants"
import DistributionTree from "./distributionTree"
import NewNodeModal from "view/setStructure/components/newNodeModal.vue"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"
import {isProject} from "utils/breakers"
import ImportModal from "view/common/equipment/importModal.vue"

export default {
  name: "Home",
  components: {
    elTooltip: Tooltip,
    DistributionTree,
    NewNodeModal,
    LazyTreeSearchInput,
    ImportModal
  },
  data() {
    return {
      newChoose: {},
      searchVal: "",
      newNodeType: "",
      name: "treeChart",
      arrowClosedMap: {},
      scrollHeight: 0,
      treeProps: {children: "cateDomainTreeVoList"},
      loadingTree: false,
      isShowNewNodeModal: false,
      isShowImportModal: false,
      uploadAPi: api.importLevelTree,
      templateHref: api.downloadLevelTreeImportTemplate.url,
      showTree: true
    }
  },
  props: {
    type: String,
    currentNode: Object,
    ISZJX: String
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isShowNewNodeBtn() {
      return this.currentNode.bottom !== 1
    },
    isShowDelNodeBtn() {
      return this.currentNode.domainCategory !== DOMAIN_CATEGORY.PROJECT.category && this.currentNode?.energyFlag !== 1
    },
    currentNodeDom() {
      return this.getNodeDom(this.currentNode.domainCode)
    },
    isImportDisabled() {
      return !isProject(this.currentNode.domainType)
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleImportSuccess() {
      this.showTree = false
      this.$nextTick(() => {
        this.showTree = true
      })
      this.isShowImportModal = false
    },
    handleSearchSelect(domain) {
      this.$refs.tree.locateToDomain(domain?.domainCode)
    },
    getNodeDom(nodeKey) {
      return this?.$refs?.tree?.getNodeDom(nodeKey)
    },
    clickNode(node) {
      this.$emit("clickNode", node)
    },
    removeNewNode(node) {
      if (node && node.children) {
        node.children = filter(node.children, ({domainCode}) => domainCode !== "new")
        node.children.forEach(kid => this.removeNewNode(kid))
      }
    },
    handleAddNewNode() {
      this.isShowNewNodeModal = true
    },
    handleAddNewNodeSuccess(newNodes) {
      this.isShowNewNodeModal = false
      if (newNodes?.length) {
        this.$refs.tree.addNodes(newNodes, this.currentNode.domainCode)
        this.$nextTick(() => {
          let firstNewNode = newNodes[0]
          this.$refs.tree.changeAsset(firstNewNode)
          this.$refs.tree.scrollIntoDomain(firstNewNode)
        })
      }
    },
    updateTreeNode(nodeKey) {
      this.$refs.tree.updateNodeData(nodeKey)
    },
    /**
     * 设置主备进线
     * @param lineFlag  0： 主进线，1：备进线
     */
    handleSetLine(lineFlag) {
      http(api.setDomainIncomingLine, {domainCode: this.currentNode.domainCode, lineFlag})
        .then(() => {
          this.$message({type: "success", message: `设置${lineFlag ? "备" : "主"}进线成功`})
          this.$refs.tree.updateNodeData(this.currentNode.domainCode)
        })
    },
    handleRemoveLine() {
      http(api.removeDomainIncomingLine, {domainCode: this.currentNode.domainCode})
        .then(() => {
          this.$message({type: "success", message: "取消主/备进线成功"})
          this.$refs.tree.updateNodeData(this.currentNode.domainCode)
        })

    },
    handleDel() {
      this.$confirm("确定删除此节点?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.loadingTree = true
        http(api.removeNode, {domainCode: this.currentNode.domainCode})
          .then(this.handleDelSuccess)
          .finally(() => this.loadingTree = false)
      })
    },
    handleDelSuccess() {
      this.$refs.tree.removeNode(this.currentNode)
      this.$message({type: "success", message: "删除节点成功"})
    }
  }
}
</script>
<style lang="less" scoped>
.treeBox {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.treeList {
  overflow: auto;
  height: 100%;
  padding: 0 20px 30px;
}

.pad20 {
  padding: 0 20px;
}

.treeTop {
  padding: 16px;

  .treeTt {
    border-bottom: 1px solid var(--border);
    padding-bottom: 15px;
    margin-bottom: 10px;
    display: flex;
    justify-content: flex-start;
    font-size: 14px;
    font-weight: bold;

    button {
      width: 40px !important;
      flex-shrink: 0;
      font-size: 14px;
      height: 40px !important;
      box-sizing: border-box;
      text-align: center;
      margin: 0 13.5px 0 0 !important;
      padding: 0 !important;

      &:last-of-type {
        margin-right: 0;
      }

      &.el-button--danger {
        border: none !important;

        &:hover {
          border: 1px solid var(--errorHover) !important;
          background: var(--errorAlpha10Per) !important;
        }
      }

      img {
        height: 16px;
        object-fit: contain;
      }

      .operation-icon {
        height: 16px;
        width: 16px;

        &.primary {
          color: #fff;
        }
      }
    }
  }
}

.padTop {
  padding-top: 10px;
}

.test-svg {
  color: red;
}
</style>
