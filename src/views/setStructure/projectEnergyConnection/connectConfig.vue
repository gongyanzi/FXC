<template>
  <div>
    <!-- 节点画板 -->
    <NodePanel :lf="lf" v-if="lf"></NodePanel>
    <!-- 画布 -->
    <div id="container"></div>
    <!-- 右侧树选择 -->
    <iwDrawer :visible.sync="dialogVisible" title="节点选择" size="500px">
      <level-tree @clickNode="handleNodeClick" :current-node="currentNode" class="level-tree" 
      ref="tree" :toolDisabled="true"/>
    </iwDrawer>
  </div>
</template>
<script>
import LogicFlow from "@logicflow/core"
import NodePanel from "./components/NodePanel.vue"
import "@logicflow/core/dist/index.css"
import iwDrawer from "components/iw/iwDrawer"
import levelTree from "../../common/tree/commonSet/TreeChart"
export default{
  components: {
    NodePanel,
    iwDrawer,
    levelTree
  },
  data(){
    return {
      data: {
        // 节点
        nodes: [],
        // 边
        edges: [
          {
            type: "polyline",
            sourceNodeId: "50",
            targetNodeId: "21"
          }
        ]
      },
      currentNode: {},
      lf: {},
      dialogVisible: false
    }
  },
  mounted(){
    this.initChart()
  },
  methods: {
    initChart(){
      this.lf = new LogicFlow({
        container: document.querySelector("#container"),
        width: 700,
        height: 600
      })

      this.lf.render(this.data.nodes)
      console.log(this.lf)
      this.handleLfEvent()
     
    },
    handleLfEvent(){
      this.lf.on("node:click", ({data}) => {
        console.log("node:click", data)
        this.dialogVisible = true
      })
    },
    handleNodeClick(data){
      console.log(data)
    }
  }
}
  
</script>
<style lang="less" scoped>
  .level-tree {
    background: var(--background1stLvContainer);
    border-right: 1px solid var(--border);
    width: 100%;
    box-sizing: border-box;
  }
</style>
