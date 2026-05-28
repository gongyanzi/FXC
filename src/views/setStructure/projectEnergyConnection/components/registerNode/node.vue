<template>
  <div class="nodeContainer">
    <div class="level" :class="[isProject?'levelRoot': 'levelOther',isChecked?'is-current':'']" >
      <span class="name" v-if="isProject">{{ domainName }} </span>
      <div class="selectContent" v-else>
        <el-popover trigger="click" @after-enter="handleTreeShow" popper-class="overflow-hidden-popper"
          v-model="showPopper">
          <drag-tree :assets-tree="assetsTree" class="select-tree" @clickNode="handleOptionNodeClick" 
            in-node ref="tree" :node-added-map="nodeAddedMap" :current-node-code="domainCode"
            :default-expand-keys="defaultExpand" :is-power-room-mode="isPowerRoomMode"/>
          <div slot="reference" class="domain-name">
            <span>{{ domainName || '请选择' }}</span>
            <i class="el-icon-arrow-down" :class="{ up: showPopper }" />
          </div>
        </el-popover>
      </div>
      <div class="el-icon-plus expendBtn" @mousedown.stop="done" v-if="isShowPlus" />
    </div>
  </div>
</template>

<script>
import store from "@/store"
import {isDistributionRoom, isProject, isLoad} from "utils/breakers"
import DragTree from "view/setStructure/projectEnergyConnection/components/dragTree.vue"
import {Popover} from "element-ui"

export default {
  props: {
    model: {},
    value: {},
    lf: {}
  },
  components: {
    DragTree,
    elPopover: Popover
  },
  data() {
    return {
      isChecked: false,
      domainCode: "",
      domainType: "",
      domainName: "",
      graphData: {},
      defaultExpand: [],
      isInputFocus: true,
      showPopper: false
    }
  },
  computed: {
    isProjectOrRoom() {
      return this.isProject || isDistributionRoom(this.domainType)
    },
    //是否为负载
    isLoad(){
      return isLoad(this.domainType)
    },
    isProject() {
      return isProject(this.domainType)
    },
    assetsTree() {
      return this.isPowerRoomMode
        ? store.getters["energyConnect/buildingRoomTree"]
        : store.getters["energyConnect/assetsTree"]
    },
    nodeAddedMap() {
      return store.getters["energyConnect/nodeAddedMap"]
    },
    isPowerRoomMode() {
      return store.getters["energyConnect/isPowerRoomMode"]
    },
    isShowPlus(){
      return !this.isPowerRoomMode ? !this.isLoad : this.isProjectOrRoom
    }
  },
  mounted() {
    this.initData()
    this.handleLfEvent()
  },

  methods: {
    initData() {
      this.domainCode = this.model?.properties?.domainCode
      this.domainType = this.model?.properties?.domainType
      this.domainName = this.model?.properties?.domainName
    },
    done(e) {
      this.$emit("select-button", e)
    },
    handleTreeShow() {
      if (this.domainCode) {
        const node = this.$refs.tree?.getNode(this.domainCode)
        if (node?.data?.parentCode) {
          this.defaultExpand = [node.data.parentCode]
        }
      } else {
        this.defaultExpand = [this.assetsTree?.[0]?.domainCode]
      }
    },
    handleOptionNodeClick(nodeData) {
      if (nodeData.domainCode === this.domainCode || isProject(nodeData.domainType)) {
        return
      }
      //判断当前选中节点是否符合连线条件，如果不符合，不改变节点值
      if (this.changeValue(nodeData.domainType) || !this.isPowerRoomMode) {
        const addedMap = {...this.nodeAddedMap}
        addedMap[nodeData.domainCode] = true
        if (this.domainCode) {
          addedMap[this.domainCode] = false
        }
        store.commit("energyConnect/setNodeAddedMap", addedMap)
        this.domainName = nodeData.domainName
        this.domainCode = nodeData.domainCode
        this.domainType = nodeData.domainType
        this.isChecked = false
        let data = {}
        data.nodeId = this.model.id
        data.nodeData = JSON.parse(JSON.stringify(nodeData))
        this.$emit("select-tree", data)
      } else {
        
        this.$message({
          type: "error",
          message: "当前选中不符合连接条件"
        })
      }
    },
    changeValue(domainType) {
      let edges = this.lf.getGraphData().edges
      let nodes = this.lf.getGraphData().nodes
      let projectNode = nodes.filter(item => {
        return item.properties.domainType === "D01"
      })[0]
      let sourceNodeList = []
      let level2NodeList = []
      
      edges.map(item => {
        if (this.model?.id === item.sourceNodeId) {
          sourceNodeList.push(item)
        }
        if (this.model?.id === item.targetNodeId && projectNode?.id === item.sourceNodeId) {
          level2NodeList.push(item)
        }
      })
      //如果当前节点作为其他节点的起点。则只能将值改成D01||D04
      //如果当前节点只作为终点，则可改为D04 ||!D01,如果节点直接连项目节点，则当前节点只能为D04

      if (sourceNodeList.length > 0) {
        return isProject(domainType) || isDistributionRoom(domainType)
      } else {
        if (level2NodeList.length > 0) {
          return isDistributionRoom(domainType)
        } else {
          return !isProject(domainType)
        }
      }
    },
    //滚动缩放时关闭select弹框
    handleLfEvent() {
      //画布缩放
      this.lf.on("graph:transform", () => {
        this.hidePopover()
      })
      //node:dragstart
      this.lf.on("node:drag", () => {
        this.hidePopover()
      })
      this.lf.on("node:click", ({data}) => {
        if (this.model.id === data.id) {
          this.isChecked = true
        } else {
          this.isChecked = false
        }
      })
      this.lf.on("blank:click", () => {
        this.isChecked = false
      })
    },
    startDragTreeNode() {
    },
    hidePopover() {
      this.showPopper = false
    }
  }
}
</script>

<style scoped lang="less">
.level {
  border-radius: 4px;
  padding: 0 16px;
  opacity: 0.9;
  border: 2px solid var(--fontColorDisabled);
  position: relative;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.name {
  overflow: hidden;
  display: inline-block;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.levelRoot {
  width: 190px;
  height: 72px;
  line-height: 66px;
  font-size: 24px;
  font-weight: 500;
  color: var(--themeColor) !important;
  background: linear-gradient(270deg, var(--themeColorAlpha10Per) 0%, var(--background1stLvContainer) 100%);

  .name {
    max-width: 160px;
  }
}

.levelOther {
  background: var(--background1stLvContainer);
  width: 160px;
  height: 64px;
  font-size: 16px;
  color: var(--themeColor) !important;
  cursor: pointer;

  .selectContent {
    overflow: hidden
  }

  .domain-name {
    display: flex;
    align-items: center;
  }

  .el-icon-arrow-down {
    transition: transform 0.5s;
    margin-left: 4px;

    &.up {
      transform: rotate(180deg);
    }
  }

  .name {
    max-width: 140px;
  }
}

.expendBtn {
  width: 26px;
  height: 26px;
  border: 3px solid var(--border);
  border-radius: 2px;
  color: var(--border);
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  font-weight: bolder;
  position: absolute;
  background-color: var(--background1stLvContainer);
  right: -12px;
  cursor: pointer;
  top: calc(50% - 13px);
  box-sizing: border-box;
}

.is-current {
  border-color: var(--themeColor);
}

.domain-tree-option {
  height: fit-content !important;
  background: #fff;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.select-tree {
  height: 300px;
  width: 340px;
  border-right: none;

  /deep/ .input-with-select {
    padding: 0;
    margin: 0 0 16px;
  }

  /deep/ .tree-container {
    padding: 0;
  }
}
</style>
