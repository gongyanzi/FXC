<template>
  <div class="LRconstruction">
    <div class="concent2" v-if="nodeData?.domainCode">
      <div class="LRconstruction TreeCharts" v-loading="loading">
        <TreeChart v-dragscroll class="scrollWarrp teebox" :json="treeData" @clickNode="clickNode"  />
      </div>
    </div>
    <div v-else class="nodata">暂无数据</div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {forEach} from "lodash"
import {dragscroll} from "vue-dragscroll"
import {mapGetters, mapMutations} from "vuex"
import TreeChart from "./TreeChart"

export default {
  directives: {
    dragscroll: dragscroll
  },
  components: {
    TreeChart
  },
  props: {
    nodeData: Object
  },
  data() {
    return {
      loading: false,
      treeData: {},
      timer: null,
      chooseData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    nodeData: {
      handler(val) {
        this.chooseData = val
        if (val?.domainCode) {
          this.getDomainTopoByDomainCode()
        }
      }
    }
  },
  beforeDestroy() {
    clearInterval(this.timer)
    this.timer = null
    this.cancelRequest(api.getTopoWithLoop.url)
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    fillter(list) {
      forEach(list, (v) => {
        this.fillter(v?.children)
      })
    },
    getDomainTopoByDomainCode() {
      let obj = {
        // projectId: this.getStationCode,
        domainCode: this.nodeData?.domainCode
      }
      this.loading = true
      http(api.topologyGetInitTree, obj).then((res) => {
        this.loading = false
        res.isShow = true
        res.extend = true
        this.treeData = res
        this.chooseData = res
        if(res.children == null){
          res.extend = false
        }else{
          res?.children.forEach(item=>{
            item.isShow = true
            item.loading = false
          })
        }
      
        this.fillter(this.treeData?.children)
      }).catch(()=>{
        this.loading = false
      })
    },
    clickNode(node) {
      this.chooseData = node
      this.parentEvent(node)
    },
    parentEvent(data) {
      this.chooseData = data
      this.getDomainTopoByDomainCode()
    }
  }
}
</script>
<style lang="less" scoped>
.ifrem {
  width: 100%;
  height: calc(80vh);
  margin-top: 10px;
}

.concent2 {
  height: 100%;
  border-radius: 5px;
  padding: 16px;
  padding-right: 0;
  overflow: hidden;
}

.ifrem {
  border: 0 !important;

  .ifremBOX {
    border: 0 !important;
  }
}

.teebox {
  overflow: auto;
  width: 100%;
  height: 100%;
}

.LRconstruction {
  border-radius: 16px;
  height: calc(100% - 200px);
  background: var(--background1stLvContainer);
}

.TreeCharts {
  height: 100%;
}
.nodata{
  line-height: 500px;
  text-align: center;
  margin: 0 auto;
  font-size: 16px;
  color: var(--fontColorSecondary);
}
</style>

