import {find, map} from "lodash"
import {mapMutations} from "vuex"

export const FAKE_PROJECT_CODE = "-1"

export default {
  data() {
    return {
      nodeWidth: 170,
      edgeWith: 60,
      nodeHeight: 64,
      nodeMargin: 56,
      nodeAddBtnWidth: 26,
      autoX: 0,
      autoY: 0,
      rootNode: {},
      undoAble: false,
      redoAble: false,
      isFlowUnsaved: false,
      nodeCascadeMap: {},
      nodeParentMap: {}
    }
  },
  methods: {
    ...mapMutations("energyConnect", ["setNodeAddedMap"]),
    drawSavedFlow(savedNodes, savedEdges) {
      const nodeAddedMap = {}
      const edges = map(savedEdges, edge => this.convertEdgePoint(edge))
      const missedEdges = []
      const nodes = map(savedNodes, node => {
        nodeAddedMap[node.properties.domainCode] = true
        if (this.missedEdge(node, edges)) {
          missedEdges.push(this.generateMissedEdge(node))
        }
        return this.convertNodePoint(node)
      })
      this.setNodeAddedMap(nodeAddedMap)
      this.drawFlow(nodes, edges)
      this.drawEdges(missedEdges)
      this.lf.history.undos = [this.lf.getGraphData()]
      this.fitFlowView()
      this.updateUndoRedo()
    },
    generateMissedEdge(node) {
      const parentCode = node.properties.parentCode
      const sourceNodeId = parentCode === FAKE_PROJECT_CODE ? this.rootNode.properties.domainCode : parentCode
      return {
        type: "polyline",
        sourceNodeId,
        targetNodeId: node.properties.domainCode
      }
    },
    missedEdge(node, edges) {
      const domainCode = node.properties.domainCode
      const parentCode = node.properties.parentCode
      const rootDomainCode = this.rootNode.properties.domainCode
      return domainCode !== rootDomainCode
          && !find(edges, edge => edge.targetNodeId === domainCode && edge.sourceNodeId === parentCode)
    },
    drawEdges(edges) {
      if (this.lf) {
        edges?.forEach(edge => this.lf.addEdge(edge))
      }
    },
    drawAutoFlow(res) {
      if (res) {
        this.autoX = 0
        this.autoY = 0
        const undos = [...(this.lf?.history?.undos || [])]
        const nodes = [], edges = [], nodeAddedMap = {}
        this.handleAutoNodesAndEdges(res, nodes, edges, nodeAddedMap)
        this.setNodeAddedMap(nodeAddedMap)
        this.drawFlow(nodes, edges)
        this.beautifyFlow()
        this.fitFlowView()
        if (this.lf.history) {
          this.lf.history.undos = undos
          this.lf.history.redos = []
        }
        this.updateUndoRedo()
      }
    },
    beautifyFlow() {
      // 调用dagre插件美化布局
      this.lf.extension?.dagre?.layout({
        nodesep: 8, // 同层各个节点之间的间距
        ranksep: this.edgeWith // 图的各个层次之间的间距
      })
      this.isFlowUnsaved = true
    },
    handleAutoNodesAndEdges(domain, nodes, edges, nodeAddedMap, parentCode) {
      if (domain) {
        const {domainName, domainCode, cascadeCode, domainType} = domain
        const properties = {
          domainName, domainCode, cascadeCode, parentCode: domain.parentCode,
          domainType: domainType
        }
        if (!nodeAddedMap[domainCode]) {
          this.autoX += this.nodeWidth + this.edgeWith
          this.autoY += this.nodeHeight
          const node = {type: "connect", x: this.autoX, y: this.autoY, properties, id: domainCode}
          nodes.push(node)
          nodeAddedMap[domainCode] = true
        }
        if (parentCode) {
          const edge = {type: "polyline", sourceNodeId: parentCode, targetNodeId: domainCode}
          edges.push(edge)
        }
        if (domain?.linkChildren?.length) {
          domain.linkChildren.forEach(kid => this.handleAutoNodesAndEdges(kid, nodes, edges, nodeAddedMap, domainCode))
        }
      }
    },
    updateUndoRedo() {
      this.redoAble = this.lf.history?.redoAble?.()
      this.undoAble = this.lf.history?.undoAble?.()
    },
    drawFlow(nodes, edges) {
      this.lf?.render({nodes, edges})
    },
    /**
     * 转换连线对象 （坐标转换为数字类型，接口返回为字符串）
     * @param edge 连线边
     * @returns {{pointsList: *, endPoint: {x: number, y: number}, startPoint: {x: number, y: number}}}
     */
    convertEdgePoint(edge) {
      const startPoint = edge?.startPoint ? {
        x: Number(edge.startPoint.x),
        y: Number(edge.startPoint.y)
      } : undefined
      const endPoint = edge?.endPoint ? {x: Number(edge.endPoint.x), y: Number(edge.endPoint.y)} : undefined
      const pointsList = edge?.pointsList?.map(({x, y}) => ({x: Number(x), y: Number(y)}))
      return {...(edge || {}), startPoint, endPoint, pointsList}
    },
    /**
     * 转换节点值 （坐标转换为数字类型，接口返回为字符串）
     * @param node 节点
     * @returns {{x: number, y: number, text: (*|{x: number, y})}}
     */
    convertNodePoint(node) {
      const x = node?.x ? Number(node.x) : undefined
      const y = node?.y ? Number(node.y) : undefined
      const text = node?.text ? {x: Number(node.text.x), y: node.text.y, ...node.text} : undefined
      return {...(node || {}), x, y, text}
    },
    addNode(nodeData, x, y) {
      const {domainName, domainCode, cascadeCode, parentCode, domainType} = nodeData
      const properties = {domainName, domainCode, cascadeCode, parentCode, domainType}
      this.lf.addNode({type: "connect", x, y, properties, id: domainCode})
    },
    changeNodeAddedStatus(nodeData, isAdded) {
      this.setNodeAddedMap({...this.nodeAddedMap, [nodeData.domainCode]: isAdded})
    },
    /**
     * 调整流程图位置，先使根节点居中，再左移
     */
    fitFlowView() {
      const rootNodeId = this.rootNode?.properties?.domainCode
      if (this.lf?.getNodeDataById(rootNodeId)) {
        const offsetX = this.$refs.flowContainer?.clientWidth / 2 - (this.edgeWith + this.nodeWidth)
        this.lf.focusOn(rootNodeId)
        this.lf.translate(-offsetX)
      }
    },
    updateRootNode(rootDomain) {
      const {domainName, domainCode, parentCode, domainType} = rootDomain
      this.rootNode = {
        id: domainCode,
        type: "connect",
        x: 0,
        y: 0,
        properties: {
          domainName,
          domainCode,
          cascadeCode: domainCode,
          parentCode: parentCode,
          domainType
        },
        text: {
          value: domainName
        }
      }
    },
    updateFullNodeAddedMap() {
      const nodeAddedMap = {}
      const nodes = this.lf?.getGraphData()?.nodes || []
      nodes.forEach(node => {
        const domainCode = node.properties?.domainCode
        if (domainCode) {
          nodeAddedMap[domainCode] = true
        }
      })
      this.setNodeAddedMap(nodeAddedMap)
    }
  }
}
