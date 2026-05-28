<template>
  <div class="node-panel">
    <div class="node-item"
      v-for="item in nodeList"
      :key="item.text"
      @mousedown="handleDragNode(item)">
      <el-button type="primary" >
        <svg-icon class-name="button-icon"  icon-class="addNode"/>{{ item.text }}
      </el-button>
    </div>
  </div>
</template>
<script>
export default {
  name: "NodePanel",
  props: {
    lf: {}
  },
  data(){
    return {
      nodeList: [{
        text: "新增节点",
        type: "rect",
        class: "node-rect"
      }]
    }
  },
  mounted(){
  },
  methods: {
    handleDragNode (item) {
      this.lf.dnd.startDrag({
        type: item.type
      })
    }
  }
}
</script>
<style>
.node-panel {
  position: absolute;
  top: 140px;
  left: 50px;
  width: 70px;
  padding: 20px 10px;

  border-radius: 6px;
  text-align: center;
  z-index: 101;
}
.node-item {
  margin-bottom: 20px;
}
.node-item-icon {
  width: 30px;
  height: 30px;
  margin-left: 20px;
  background-size: cover;
}
.node-label {
  font-size: 12px;
  margin-top: 5px;
  user-select: none;
}
.button-icon{
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

/* .node-start{
  background: url('../background/start.png') no-repeat;
  background-size: cover;
}
.node-rect{
  border: 1px solid black;
}
.node-user{
  background: url('../background/user.png') no-repeat;
  background-size: cover;
}
.node-time{
  background: url('../background/time.png') no-repeat;
  background-size: cover;
}
.node-push{
  background: url('../background/push.png') no-repeat;
  background-size: cover;
}
.node-download{
  background: url('../background/download.png') no-repeat;
  background-size: cover;
}
.node-click{
  background: url('../background/click.png') no-repeat;
  background-size: cover;
}
.node-end{
  background: url('../background/end.png') no-repeat;
  background-size: cover;
} */
</style>
