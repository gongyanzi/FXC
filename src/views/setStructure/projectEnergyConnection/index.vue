<template>
  <div class="project-level">
    <!-- 节点画板 -->
    <iw-tree-collapse class="tree-collapse" @change="handleTreeWidthChange">
      <dragTree ref="tree" @startDragNode="startDragTreeNode" :is-power-room-mode="isPowerRoomMode"
                :node-added-map="nodeAddedMap" :loading="assetsTreeLoading" :assets-tree="assetsTree"
                :breaker-large-groups="breakerLargeGroups" draggable :default-expand-keys="assetsTreeDefaultExpand"/>
    </iw-tree-collapse>

    <div class="right-container">
      <div class="selectTab">
        <div class="tabContent">
          <span class="tabLabel">能源类型</span>
          <el-tooltip effect="dark" :content="energyType.energyName" placement="top" v-for="energyType in energyTypes"
                      :key="energyType.key">
            <el-button size="small" :disabled="!energyType.energyType !== 'electricity'"
                       @click="currentEnergy = energyType.energyId"
                       :class="['energy-btn', currentEnergy === energyType.energyId && 'active']">
              <svg-icon :icon-class="currentEnergy === energyType.energyId ? energyType.icon : energyType.iconAct"
                        class-name="energy-icon"/>
            </el-button>
          </el-tooltip>
        </div>
        <div class="tabContent">
          <div class="rightTabItem" v-for="item in dimensionArr" :key="item.key"
               :class="{ 'isActive': item.key === activeDimension }" @click="handleFlowTypeChange(item.key)">
            {{ item.value }}
          </div>
        </div>
      </div>

      <!-- 画布 -->
      <div class="editTopo" v-loading="flowLoading" ref="rightContainer">
        <auto-create class="autoCreate" @handleAutoCreate="handleAutoCreate" v-if="!isPowerRoomMode"/>
        <flow-operate-bar class="operate-bar" v-if="!!lf.container" :current-node="clickNode" @clear-flow="clearFlow"
                          @remove-node="removeNode" @remove-node-with-kids="removeNodeWithKids" @save-flow="handleSaveFlow"
                          @add-child="addNodeAfterParent" @undo="handleUndo" @redo="handleRedo"
                          @beautify="handleBeautify" :redo-able="redoAble" :undo-able="undoAble"/>
        <div class="flow-container" ref="flowContainer" v-if="isDraw"/>
      </div>
    </div>

  </div>
</template>
<script>
import IwTreeCollapse from "components/iw/iwTreeCollapse"
import LogicFlow from "@logicflow/core"
import "@logicflow/core/dist/index.css"
import dragTree from "./components/dragTree"
import {filter, find, forEach, isEmpty, map} from "lodash"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {registerConnect, registerPolyline} from "./components/registerNode"
import {DOMAIN_CATEGORY, ENERGY_TYPE} from "utils/constants"
import {Tooltip} from "element-ui"
import FlowOperateBar from "view/setStructure/projectEnergyConnection/components/flowOperateBar.vue"
import autoCreate from "./components/autoCreate.vue"
import {isDistributionRoom, isLoad, isProject} from "utils/breakers"
import flowHelper, {FAKE_PROJECT_CODE} from "view/setStructure/projectEnergyConnection/js/flowHelper"
import Dagre from "view/setStructure/projectEnergyConnection/js/dagre"

export default {
  components: {
    elTooltip: Tooltip,
    IwTreeCollapse,
    dragTree,
    FlowOperateBar,
    autoCreate
  },
  mixins: [flowHelper],
  data() {
    return {
      currentNode: {},
      treeData: {},
      flowData: {
        nodes: [],
        edges: []
      },
      lf: {},
      addPanelStyle: {
        top: 0,
        left: 0
      },
      addClickNode: null,
      flowLoading: false,
      isDraw: false,
      clickNode: {},
      energyTypes: [],
      dimensionArr: [{
        value: "配电室->区域",
        key: 0
      },
      {
        value: "台区结构",
        key: 1
      }
      ],
      activeDimension: 0,
      isActive: false,
      currentEnergy: 1,
      totalAreaMap: [],
      roomMap: [],
      assetsTreeLoading: false,
      assetsTreeDefaultExpand: [],
      clickLine: {},
      clickType: "",
      confirmedToLeave: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getToken"]),
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("energyConnect", ["assetsTree", "breakerLargeGroups", "isPowerRoomMode", "nodeAddedMap"])
  },
  mounted() {
    this.loadAssetsTree()
    this.loadBreakerLargeTypeOptions()
    this.loadEnergyTypes()
    this.listenFlowContainerSizeChange()
  },
  destroyed() {
    this.$erd.uninstall(this.$refs.rightContainer)
    this.resetStore()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    ...mapMutations("energyConnect", [
      "setAssetsTree",
      "setBuildingRoomTree",
      "setBreakerLargeGroups",
      "resetStore",
      "setIsPowerRoomMode"
    ]),
    ...mapMutations("energyConnect", ["setAssetsTree", "setBreakerLargeGroups", "resetStore"]),
    handleFlowTypeChange(type) {
      this.confirmToLeave().then(() => this.activeDimension = type)
    },
    listenFlowContainerSizeChange() {
      this.$erd.listenTo(this.$refs.rightContainer, () => {
        if (this.$refs.flowContainer && this.lf) {
          this.handleTreeWidthChange()
        }
      })
    },
    handleTreeWidthChange() {
      this.lf.resize(this.$refs.flowContainer.clientWidth, this.$refs.flowContainer.clientHeight)
    },
    //获取已保存的流程图信息
    getFlowInfo() {
      let data = {
        projectId: this.getStationCode,
        linkType: this.isPowerRoomMode ? 1 : 2
      }
      this.flowLoading = true
      this.cancelRequest(api.selectEnergyLinkCustom.url)
      http(api.selectEnergyLinkCustom, data).then((res) => {
        let {nodes, edges} = res || {}
        this.updateRootNode(this.assetsTree?.[0] || {})
        if (!nodes?.length) {
          edges = []
          nodes = [this.rootNode]
        }
        this.drawSavedFlow(nodes, edges)
      }).finally(() => {
        this.flowLoading = false
      })
    },
    //处理返回数据，在项目拓扑中删除节点后，需要判断爷孙节点是否可以相连，可以的话就连起来
    initChart() {
      Dagre.pluginName = "dagre"
      this.lf = new LogicFlow({
        container: this.$refs.flowContainer,
        background: {
          backgroundColor: "var(--background2ndLvContainer)"
        },
        grid: {
          size: 20,
          visible: true,
          type: "mesh",
          config: {
            color: "var(--border)",
            thickness: 1
          }
        },
        keyboard: {
          enabled: true,
          shortcuts: [
            {
              keys: ["Backspace"],
              callback: () => {
                if (this.clickType === "line") {
                  this.lf.graphModel.deleteEdgeById(this.clickLine.id)
                } else {
                  this.removeNode(this.clickNode)
                }
              }
            }
          ]
        },
        plugins: [
          Dagre
        ]
      })
      this.lf.setZoomMiniSize(0.1)
      registerConnect(this.lf, this.clickPlus, this.selectNode)
      registerPolyline(this.lf)
      this.handleLfEvent()
    },
    loadAssetsTree() {
      this.assetsTreeLoading = true
      this.flowLoading = true
      http(api.historyParameterTree, {projectId: this.getStationCode})
        .then(res => {
          this.isDraw = true
          this.setAssetsTree(res || [])
          this.$nextTick(() => {
            this.initChart()
          })
          this.assetsTreeDefaultExpand = [res?.[0]?.domainCode]
          this.setBuildingRoomTree(this.filterEquipmentAndRoom(res))
          this.setNodeAddedMap({})
          this.setIsPowerRoomMode(this.activeDimension === 0)
          this.getFlowInfo()
        })
        .finally(() => {
          this.assetsTreeLoading = false
          this.flowLoading = false
        })
    },
    filterEquipmentAndRoom(domains) {
      return filter(domains, ({domainCategory}) => {
        return domainCategory !== DOMAIN_CATEGORY.EQUIPMENT.category
        // && domainCategory !== DOMAIN_CATEGORY.ROOM.category
      }).map(domain => ({...domain, cateDomainTreeVoList: this.filterEquipmentAndRoom(domain.cateDomainTreeVoList)}))
    },
    loadBreakerLargeTypeOptions() {
      http(api.getBreakerLargeTypeNum, {projectId: this.getStationCode})
        .then(res => this.setBreakerLargeGroups(res || []))
    },
    loadEnergyTypes() {
      http(api.EnergyProjectEnergyType, {projectId: this.getStationCode})
        .then(res => {
          this.energyTypes = map(res, item => {
            const {icon, iconAct} = ENERGY_TYPE[item.energyType] || {}
            return {...item, icon, iconAct}
          })
          this.currentEnergy = this.energyTypes[0]?.energyId
        })
    },
    /**
     * 移除当前节点，并将该节点的子节点与其父节点相连
     * @param node 当前节点
     */
    removeNode(node) {
      if (isEmpty(node)) {
        this.$message({type: "error", message: "请先选中一个节点"})
        return
      } else if (isProject(node.properties.domainType)) {
        this.$message({type: "error", message: "项目节点不可删除"})
        return
      } else if (!this.isPowerRoomMode) {
        const children = this.lf.getNodeOutgoingNode(node.id)
        if (find(children, kid => kid?.getProperties?.()?.domainCode)) {
          this.$message.error("该节点下存在子节点，不可删除")
          return
        }
      }
      if (this.isPowerRoomMode) {
        const edges = this.lf.getNodeEdges(node.id)
        if (edges?.length) {
          this.lineChildrenToParent(node, edges)
        }
        this.deleteNode(node)
      } else {
        this.removeKids(node)
      }
    },
    //自动生成流程
    handleAutoCreate() {
      this.flowLoading = true
      http(api.energyLinkCustom, {projectId: this.getStationCode})
        .then(res => {
          this.setNodeAddedMap({})
          this.lf.clearData()
          this.drawAutoFlow(res)
        }).finally(() => {
          this.flowLoading = false
        })
    },
    //画布撤销方法
    handleUndo() {
      this.lf?.undo?.()
      this.updateFullNodeAddedMap()
    },
    //画布重做方法
    handleRedo() {
      this.lf?.redo?.()
      this.updateFullNodeAddedMap()
    },
    handleBeautify() {
      this.beautifyFlow()
      this.fitFlowView()
    },
    /**
     * 将传入节点的子节点与传入节点的父节点相连
     * @param node 传入节点
     * @param edges 节点前后的连线
     */
    lineChildrenToParent(node, edges) {
      let deleteId = node.id
      let connectTargetNodeId = []
      let connectSourceNodeId = []

      edges.map(item => {
        if (deleteId === item.sourceNodeId) {
          connectTargetNodeId.push(item.targetNodeId)
        }
        if (deleteId === item.targetNodeId) {
          connectSourceNodeId.push(item.sourceNodeId)
        }
      })
      this.lf.graphModel.deleteEdgeBySource(deleteId)
      this.lf.graphModel.deleteEdgeByTarget(deleteId)

      //connectSourceNodeId如果有多个，对应多父对一子的情况，这时候没有对应关系，所以不与connectTargetNodeId连接。
      //可以连接的情况：connectSourceNodeId、connectTargetNodeId一对一；connectSourceNodeId（一）、connectTargetNodeId（多）；
      if (connectSourceNodeId.length === 1) {
        let sourceNodeId = connectSourceNodeId[0]
        connectTargetNodeId.map(item => {
          let targetNodeId = item
          this.lf.addEdge({type: "polyline", sourceNodeId: sourceNodeId, targetNodeId: targetNodeId})

        })
      }
    },
    /**
     * 移除当前节点及其所有子节点和连线
     * @param node 当前节点
     */
    removeNodeWithKids(node) {
      if (isEmpty(node)) {
        this.$message({type: "error", message: "请先选中一个节点"})
      } else if (isProject(node.properties.domainType)) {
        this.$message({type: "error", message: "当前节点不可删除"})
      } else {
        this.removeKids(node)
      }
    },
    removeKids(node) {
      const edges = this.lf.getNodeEdges(node.id)
      this.deleteNode(node)
      forEach(edges, edge => {
        if (edge.targetNodeId) {
          const targetNode = this.lf.getNodeDataById(edge.targetNodeId)
          targetNode && this.removeKids(targetNode)
        }
      })
    },
    /**
     * 删除节点
     * @param node 节点
     */
    deleteNode(node) {
      this.lf.deleteNode(node.id) // 同时会删除该节点的所有连线
      this.changeNodeAddedStatus(node.properties, false)
      this.clickNode = {}
      this.currentNode = {}
    },
    clearFlow() {
      const rootNodeData = this.lf.getNodeDataById(this.rootNode.properties.domainCode)
      if (rootNodeData) {
        this.setNodeAddedMap({[this.rootNode.properties.domainCode]: true})
        this.lf.render({nodes: [rootNodeData]})
      } else {
        this.setNodeAddedMap({})
        this.lf.clearData()
      }
      this.isFlowUnsaved = true
      this.updateUndoRedo()
    },
    //拖拽树节点方法
    startDragTreeNode(nodeData) {
      const {domainName, domainCode, cascadeCode, parentCode, domainType} = nodeData
      let data = {domainName, domainCode, cascadeCode, parentCode, domainType}
      data.cascadeCode = data.domainCode
      data.parentCode = FAKE_PROJECT_CODE

      const nodeConfig = {
        type: "connect",
        properties: data
      }
      this.lf?.dnd?.startDrag(nodeConfig)
    },
    //按钮添加子节点
    clickPlus(e, model) {
      e.stopPropagation()
      const {clientX, clientY} = e
      this.addPanelStyle.top = (clientY - 40) + "px"
      this.addPanelStyle.left = clientX + "px"
      this.addClickNode = model
      this.addNodeAfterParent(model)
    },
    //修改节点内容
    selectNode(val) {
      const {domainName, domainCode, cascadeCode, parentCode, domainType} = val.nodeData
      let properties = {domainName, domainCode, cascadeCode, parentCode, domainType}
      this.lf.changeNodeId(val.nodeId, domainCode)
      this.lf.setProperties(domainCode, properties)
    },
    //添加节点
    addNodeAfterParent(parentNodeData) {
      let data = {}
      if (parentNodeData) {
        data = parentNodeData
      } else {
        data = this.clickNode
      }
      if (isEmpty(data)) {
        this.$message({
          type: "error",
          message: "请选择要插入子节点的节点"
        })
        return
      }
      let domainType = parentNodeData.properties.domainType
      if (!this.isPowerRoomMode) {
        if ((isLoad(domainType))) {
          this.$message({
            type: "error",
            message: "负载下不可添加子节点"
          })
          return
        }
      } else {
        if (!(isProject(domainType) || isDistributionRoom(domainType))) {
          this.$message({
            type: "error",
            message: "区域下不可添加子节点"
          })
          return
        }
      }

      const {id, x, y} = data
      const nextNode = this.lf.addNode({
        type: "connect",
        x: x + this.nodeWidth + this.edgeWith,
        y: this.setNodePosition(id, y),
        properties: {sourceNodeId: id}
      })
      const nextId = nextNode.id
      this.lf.addEdge({id: this.genId(10), sourceNodeId: id, targetNodeId: nextId})
    },
    genId(randomLength, prefix) {
      const pre = prefix || "logic" + "_"
      return pre + Number(Math.random().toString().substr(2, randomLength) + Date.now()).toString(36)
    },
    //手动添加子节点确定节点坐标
    setNodePosition(id, yPoints) {
      //根据当前节点id在edges中找所有子节点，取最后子节点的y轴坐标，加100px
      let edges = this.lf.getGraphData().edges
      let childNodes = []
      edges.map(item => {
        if (item.sourceNodeId === id) {
          childNodes.push(item.targetNodeId)
        }
      })
      let chindList = []
      let nodes = this.lf.getGraphData().nodes
      nodes.map(item => {
        if (childNodes.includes(item.id)) {
          chindList.push(item.y)
        }
      })
      let y = ""
      if (chindList.length > 0) {
        y = chindList.sort()[chindList.length - 1] + 100
      } else {
        y = yPoints
      }
      return y
    },
    handleLfEvent() {
      //点击节点
      this.lf.on("node:click", ({data}) => {
        this.clickNode = data
        this.clickType = "node"
      })
      //点击连线
      this.lf.on("edge:click", ({data}) => {
        this.clickLine = data
        this.clickType = "line"
      })
      // //点击空白
      this.lf.on("blank:click", () => {
        this.clickNode = {}
        this.getSubData()
      })
      // 外部拖入节点添加
      this.lf.on("node:dnd-add", ({data}) => {
        this.lf.changeNodeId(data.id, data.properties.domainCode)
        this.changeNodeAddedStatus(data.properties, true)
      })
      //创建连线
      this.lf.on("edge:add", ({data}) => {
        if (data) {
          this.edgesConnectRule(data)
        }
      })
      this.lf.on("history:change", () => {
        this.isFlowUnsaved = true
        this.updateUndoRedo()
      })
    },
    //连线规则
    edgesConnectRule(data) {
      if (data) {
        const targetNodeId = data.targetNodeId
        const targetType = this.findDomainType(targetNodeId)
        if (isProject(targetType)) {
          this.$message.error("项目节点不能作为子节点")
          this.lf.graphModel.deleteEdgeById(data.id)
          return
        }
        const sourceNodeId = data.sourceNodeId
        const sourceType = this.findDomainType(sourceNodeId)

        //判断起始节点和终止节点的domainType，如果不符合规则，则提示不成功，并删除连线
        //可以连线的情况：
        // 1.sourceType：D01,targetType:D04;
        // 2.sourceType：D04,targetType:D04;
        // 3.sourceType：D04,targetType:!=D01;
        let edges = this.lf.getGraphData().edges
        if (this.isPowerRoomMode) {
          //判断当前的起点和已有连线的起点相同时，禁止添加
          if (this.connectRule(edges)) {
            this.$message({type: "error", message: "能量连接关系错误,请重新选择"})
            this.lf.graphModel.deleteEdgeById(data.id)
            return
          }
          if (sourceType && targetType) {
            if (!this.canConnect(sourceType, targetType)) {
              this.$message({type: "error", message: "能量连接关系错误,请重新选择"})
              this.lf.graphModel.deleteEdgeById(data.id)
              return
            }
          }
        }
      }
    },
    findDomainType(id) {
      return this.lf.getNodeDataById(id)?.properties?.domainType
    },
    connectRule(edges) {
      let targetNodeIdList = []
      //终点不可重复
      edges.map(item => {
        targetNodeIdList.push(item.targetNodeId)
      })
      let norepeatArr = [...new Set(targetNodeIdList)]
      return targetNodeIdList.length !== norepeatArr.length ? true : false
    },
    canConnect(sourceType, targetType) {
      return (isProject(sourceType) && isDistributionRoom(targetType))
          || (isDistributionRoom(sourceType) && isDistributionRoom(targetType))
          || (!isProject(targetType) && isDistributionRoom(sourceType))
    },
    getSubData() {
      let nodeData = []
      this.lf.getGraphData().nodes.map(item => {
        nodeData.push({
          domainCode: item.properties.domainCode,
          cascadeCode: item.properties.domainCode,
          parentCode: item.properties.parentCode,
          ...item
        })
      })
    },
    //根据项目查当前的拓扑结构
    getTopoTree() {
      http(api.energyLinkTree, {projectId: this.getStationCode}).then((res) => {
        if (!isEmpty(res) && typeof res !== "string") {
          this.treeData = res
          this.treeData.domainType = this.domain.domainType
          if (isProject(this.treeData.domainType)) {
            this.treeData.sort = 1
          }
        } else {
          this.treeData = {
            domainName: this.domain.domainName,
            domainCode: this.domain.domainCode,
            domainType: this.domain.domainType,
            sort: 1
          }
        }
      })
    },
    getTreeData() {
      this.getTopoTree()
    },
    confirmToLeave() {
      if (this.getToken && !this.confirmedToLeave && this.isFlowUnsaved) {
        const typeText = find(this.dimensionArr, ["key", this.activeDimension])?.value || ""
        return this.$confirm(typeText + "能量连接设置未保存，确认离开？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => this.confirmedToLeave = true)
      } else {
        return Promise.resolve()
      }
    },
    formatIcon(val) {
      if (val === this.currentEnergy) {
        return "energy"
      } else {
        return "energyAct"
      }
    },
    updateDomainCascade(parentNode, nodes, childrenMap) {
      if (parentNode?.id && childrenMap[parentNode.id]?.length) {
        const children = childrenMap[parentNode.id]?.map(kidCode => find(nodes, ["id", kidCode]))
        children.forEach(child => {
          const cascadeCode = child.properties.newParentCode
            ? "MULTIPLE_FATHERS"
            : parentNode.properties.cascadeCode + "," + child.id
          const parentCode = child.properties.newParentCode
            ? (child.properties.newParentCode + "," + parentNode.id)
            : parentNode.id
          child.properties = {...child.properties, parentCode, cascadeCode, newParentCode: parentCode}
          this.updateDomainCascade(child, nodes, childrenMap)
        })
      }
    },
    //保存
    handleSaveFlow() {
      this.flowLoading = true
      const {nodes, edges} = this.lf.getGraphData()
      if (this.hasEmptyNode(nodes)) {
        this.$message.error("节点内容不能为空")
        this.flowLoading = false
        return
      }

      const childrenMap = {}, parentMap = {}
      this.calcParentChildrenMap(edges, parentMap, childrenMap)

      const rootDomainCode = this.rootNode?.properties?.domainCode
      parentMap[rootDomainCode] = 1
      if (Object.keys(parentMap).length !== nodes.length) {
        this.$message.error("请先完成所有节点关联关系")
        this.flowLoading = false
        return
      }

      const rootNode = find(nodes, ["id", rootDomainCode])
      rootNode.properties.cascadeCode = rootNode.properties.domainCode
      rootNode.properties.parentCode = FAKE_PROJECT_CODE

      this.updateDomainCascade(rootNode, nodes, childrenMap)
      this.saveFlow(nodes, edges)
    },
    calcParentChildrenMap(edges, parentMap, childrenMap) {
      edges.forEach(edge => {
        const {sourceNodeId, targetNodeId} = edge
        if (childrenMap[sourceNodeId]) {
          childrenMap[sourceNodeId].push(targetNodeId)
        } else {
          childrenMap[sourceNodeId] = [targetNodeId]
        }
        parentMap[targetNodeId] = 1
      })
    },
    saveFlow(nodes, edges) {
      this.flowLoading = true
      let data = {
        projectId: this.getStationCode,
        linkType: this.isPowerRoomMode ? 1 : 2,
        nodes,
        edges
      }
      http(api.addEnergyLinkCustom, data)
        .then(() => {
          this.isFlowUnsaved = false
          this.$message.success("保存成功")
        })
        .finally(() => this.flowLoading = false)
    },
    resetFlow() {
      this.setNodeAddedMap({})
      if (this.lf?.history) {
        this.lf.history.undos = []
        this.lf.history.redos = []
        this.undoAble = false
        this.redoAble = false
      }
    },
    hasEmptyNode(nodes) {
      return !!find(nodes,  node => !node?.properties?.domainCode)
    }
  },
  watch: {
    activeDimension: {
      // immediate: true,
      handler() {
        this.resetFlow()
        this.setIsPowerRoomMode(this.activeDimension === 0)
        this.getFlowInfo()
        this.confirmedToLeave = false
        this.isFlowUnsaved = false
      }
    }
  }
}
</script>
<style scoped lang="less">
.project-level {
  display: flex;
  height: 100%;
  overflow: hidden;
  background: var(--backgroundWhole);

  .selectTab {
    display: flex;
    justify-content: space-between;
    margin-bottom: 24px;

    .tabContent {
      display: flex;
      align-items: center;

      .tabLabel {
        font-size: 16px;
        margin-right: 16px;
        user-select: none
      }

      .energy-btn {
        width: 40px;
        height: 40px;
        padding: 8px;

        &.active {
          border: 1px solid var(--themeColor) !important;
          background: var(--themeColorAlpha10Per);
        }
      }

      .energy-icon {
        width: 24px;
        height: 24px;
      }

      .rightTabItem {
        padding: 8px 16px;
        font-weight: 500;
        border-radius: 8px;
        font-size: 16px;
        cursor: pointer;
      }

      .isActive {
        background: var(--themeColorAlpha10Per);
        border: 1px solid var(--themeColor);
        color: var(--themeColor);
      }

      .disabled {
        cursor: not-allowed
      }
    }
  }

  .editTopo {
    border: 2px solid var(--border);
    flex: 1;
    position: relative;
    overflow: hidden;

    .autoCreate {
      position: absolute;
      left: 16px;
      top: 16px;
      z-index: 9;
      height: 48px;
    }

    .operate-bar {
      position: absolute;
      right: 16px;
      top: 16px;
      z-index: 9;
    }
  }

  .tree-collapse {
    width: 340px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
  }

  .level-tree {
    background: var(--background1stLvContainer);
    border-right: 1px solid var(--border);
    width: 100%;
    box-sizing: border-box;
  }

  .right-container {
    margin: 16px;
    background: var(--background1stLvContainer);
    width: 100%;
    padding: 25px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 8px;
    border: 1px solid var(--border);
    position: relative; // 显示loading，不能删除

    .tabs {
      margin-left: 4px;

      /deep/ .el-tabs__header {
        height: 48px;
      }

      /deep/ .el-tabs__item {
        padding: 0 28px !important;
        font-size: 16px;

        &:not(.is-active) {
          color: var(--fontColorTitle) !important;
        }
      }
    }
  }
}

.no-data {
  color: var(--fontColorSecondary);
  font-size: 16px;
  margin: auto;
}

.flow-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.dataType {
  border-bottom: 1px solid var(--border);
  padding: 24px 16px;
  width: 100%;
}

.assets-search {
  padding: 24px 16px;

  /deep/ .el-input__suffix {
    right: 20px !important;
  }
}

/deep/ .lf-text-input {
  display: none
}
</style>
