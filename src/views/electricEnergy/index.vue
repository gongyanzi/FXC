<template>
	<div>123</div>
</template><template>
  <!-- <div class="assetManagement">
    <iw-tree-collapse class="collapseLeft">
      <div class="padTop">
        <lazyTree @clickNode="clickNode"/>
      </div>
    </iw-tree-collapse>
    <div class="right">
      <div class="right_top">
        <statisticsCard :treeNodeData="treeNodeData"></statisticsCard>
      </div>
      <div class="right_bot">
        <statisticsTable :treeNodeData="treeNodeData"></statisticsTable>
      </div>
    </div>
  </div> -->
  <warrpLetTree>
    <template slot="left">
     <lazyTree @clickNode="clickNode" @params-change="handleParamsChange"/>
    </template>
    <template slot="right">
      <div class="right_top">
        <statisticsCard :treeNodeData="treeNodeData" :searchParams="searchParams"></statisticsCard>
      </div>
      <div class="right_bot">
        <statisticsTable :treeNodeData="treeNodeData" :searchParams="searchParams"></statisticsTable>
      </div>
    </template>
  </warrpLetTree>
</template>

<script>
import {mapGetters} from "vuex"
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
// import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import lazyTree from "./components/lazyTree.vue"
import statisticsCard from "./components/statisticsCard.vue"
import statisticsTable from "./components/statisticsTable.vue"
export default {
  name: "assetManagement",
  components: {
    warrpLetTree,
    // IwTreeCollapse,
    lazyTree,
    statisticsCard,
    statisticsTable
  },
  data() {
    return {
      treeNodeData: {},
      searchParams: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {},
  methods: {
    clickNode(node) {
      this.treeNodeData = node
      this.searchParams = {
        ...this.searchParams,
        domainCode: node.domainCode
      }
    },
    handleParamsChange(params) {
      this.searchParams = {
        ...this.searchParams,
        dateTime: params.dateTime,
        dateType: params.dateType
      }
    }
  }
}
</script>

<style lang="less" scoped>
.assetManagement {
  width: 100%;
  height: 100%;
  /deep/.iw-collapse {
    width: 304px;
  }
  .collapseLeft {
    border-radius: 24px;

    ::v-deep .collapse-button {
      right: -16px;
    }
    .padTop {
      height: 100%;
      padding: 16px 16px 0 16px;
    }
  }
  /deep/.assets-tree-wrapper{
    height: calc(100% - 50px);
  }

  .right {
    margin: 0 16px;
    flex: 1;

    .right_top {
      height: 40%;
      padding: 16px;
      //background: var(--background1stLvContainer);
      background: linear-gradient( 13deg, rgba(15,27,38,0) 0%, rgba(0,216,195,0.4) 100%);
      border-radius: 24px;
    }

    .right_bot {
      height: 60%;
    }
  }
}
/deep/.el-tree-node__content{
  display: flex !important;
  flex-direction: row-reverse !important;
}
/deep/.iw-collapse {
  width: 304px;
  border-radius: 24px;
  background: var(--eleWhiteStyl);
}
.right_top {
  height: 40%;
  padding: 16px;
  //background: var(--background1stLvContainer);
  background: var(--eleWhiteStyl);
  //background: rgba(255,255,255,0.08);
  //background: linear-gradient( 13deg, rgba(15,27,38,0) 0%, rgba(0,216,195,0.4) 100%);
  border-radius: 24px;
}
.right_bot {
  height: 60%;
  //background: var(--eleWhiteStyl);
}
</style>
