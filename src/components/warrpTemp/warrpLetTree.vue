<template>
  <div class="project-structure">
    <slot name="top"/>
    <div class="bottom">
      <iw-tree-collapse class="left">
        <slot name="left"/>
      </iw-tree-collapse>
      <div class="right">
        <slot name="right">
        </slot>
      </div>
    </div>
  </div>
</template>

<script>
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"

export default {
  name: "index",
  components: {
    IwTreeCollapse
  },
  data() {
    return {
      activeTab: "structure",
      activeSystemType: "all"
    }
  },
  methods: {
    changeTab({name}) {
      this.activeTab = name
    },
    changeSystemType(type) {
      this.activeSystemType = type
    }
  }
}
</script>

<style scoped lang="less">
.project-structure {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.bottom {
  display: flex;
  height: 100%;
  width: 100%;
  box-sizing: content-box;
  overflow: hidden;
}

.left {
  width: 340px;
  height: 100%;
  background: var(--background1stLvContainer);
  border-right: 1px solid var(--border);
  padding: 16px;
  box-sizing: border-box;
  flex-shrink: 0;
  margin-right: 0;
  display: flex;
  flex-direction: column;

  /deep/ .collapse-button {
  right: -16px;
}
}

.right {
  margin: 0 16px;
  flex: auto;
  width: 100%;
  overflow: hidden;
}
</style>
