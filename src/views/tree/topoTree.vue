<template>
  <div class="LRconstruction">
    <div class="concent2">
      <div class="search">
        <div class="lenged">
          <div class="lengedBpx">
            <div class="green">在线设备 <span>{{ numObj?.onlineCount }}</span></div>
            <div class="gray">离线设备<span> {{ numObj?.offlineCount }}</span></div>
          </div>
          <div class="lengedBpx">
            <div class="red">
              <svg-icon icon-class="treeIconF3" class-name="imgIcon"></svg-icon>
              故障设备<span>{{ numObj?.faultCount }}</span>
            </div>
            <div class="orgin">
              <svg-icon icon-class="treeIconF2" class-name="imgIcon"></svg-icon>
              告警设备<span>{{ numObj?.warningCount }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="LRconstruction TreeCharts" v-loading="loading">
        <TreeChart v-dragscroll :json="treeData" class="scrollWarrp teebox" @click-node="clickNode"
          v-show="treeModeTab === 'domainTree'" @expendChild="expendChild" />
        <loopChart v-if="treeModeTab === 'loopTree'" :HLTreeData="HLTreeData" v-dragscroll class="scrollWarrp teebox">
        </loopChart>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {forEach} from "lodash"
import {dragscroll} from "vue-dragscroll"
import {mapGetters, mapMutations} from "vuex"
import TreeChart from "./common/TreeChart"
import loopChart from "./common/loopChart"
import {isCabinet, isTransformer} from "utils/breakers"

export default {
  directives: {
    dragscroll: dragscroll
  },
  props: {
    treeModeTab: {},
    domain: {},
    HLDomain: {}
  },
  data() {
    return {
      value: "",
      treeData: {},
      loading: true,
      timer: null,
      num: 0,
      chooseData: {},
      numObj: {},
      HLTreeData: {},
      loopChartLoading: false
    }
  },
  components: {
    TreeChart,
    loopChart
  },
  created() {
  },
  beforeDestroy() {
    clearInterval(this.timer)
    this.timer = null
    this.cancelRequest(api.getTopoWithLoop.url)
  },
  watch: {
    treeModeTab(val){
      if( val === "loopTree" ){ // 回路
        this.getHLInfo(this.HLDomain)
      }else{ // 区域
        this.getDomainTopoByDomainCode()
        this.getCountTwoDimensionalBreakerStatus()
      }
    },
    HLDomain: {
      deep: true,
      handler(val){
        this.getHLInfo(val)
      }
    }
  },
  mounted() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getHLInfo(val){
      this.HLTreeData = val
      this.HLTreeData.children = val?.cateDomainTreeVoList ? val?.cateDomainTreeVoList : []
      this.numObj = {
        onlineCount: val.onlineNum ? val.onlineNum : 0,
        offlineCount: val.offlineNum ? val.offlineNum : 0,
        faultCount: val.faultNum ? val.faultNum : 0,
        warningCount: val.warningNum ? val.warningNum : 0
      }
    },
    fillter(list) {
      forEach(list, (v) => {
        // 如果是配电柜且有子级
        if ((isCabinet(v.domainType) || isTransformer(v.domainType)) && v?.cateDomainTreeVoList?.length) {
          this.fillter2(v?.cateDomainTreeVoList, v)
        } else if (v?.cateDomainTreeVoList && v?.cateDomainTreeVoList?.length) {
          this.fillter(v?.cateDomainTreeVoList)
        }
      })
    },
    fillter2(list, res) {
      this.$set(res, "cateDomainTreeVoList2", [])
      res.cateDomainTreeVoList = []
      let arr = []
      res?.cateDomainTreeVoList.push({
        new: 1,
        arr: arr
      })
      forEach(list, (v) => {
        if (v.domainType == "BYQ" || v.domainType == "PDG") {
          res?.cateDomainTreeVoList.push(v)
          this.fillter(v?.cateDomainTreeVoList)
        } else {
          arr.push(v)
        }
      })
      this.$nextTick(() => {
        if (arr.length == 0) {
          res?.cateDomainTreeVoList.shift()
        }
      })
    },
    gohome() {
    },
    goControl() {
      this.$router.push("/control")
    },
    // 统计当前节点所有设备的状态
    getCountTwoDimensionalBreakerStatus() {
      let obj = {
        projectId: this.getStationCode,
        domainCode: this.chooseData.domainCode
      }
      this.numObj = {}
      this.loading = true
      http(api.countTwoDimensionalBreakerStatus, obj).then((res) => {
        console.log(res, "valsl")
        this.numObj = res
      }).finally(()=>{
        this.loading = false
      })
    },
    // 父级
    getDomainTopoByDomainCode() {
      // let obj = {
      //   projectIds: [this.getStationCode],
      //   systemId: "423458024058949",
      //   type: 1,
      //   xdomainCodes: [this.chooseData.domainCode]
      // }
      let obj = {
        projectId: this.getStationCode,
        domainCode: this.chooseData.domainCode
      }
      this.numObj = {}
      this.loading = true
      http(api.twoDimensionalDomainInfo, obj).then((res) => {
        this.loading = false
        res.isShow = true
        res.extend = false
        this.treeData = res
        this.chooseData = res
        // this.numObj = res?.stateCount
        // if (this.treeData.domainType == "PDG" || this.treeData.domainType == "BYQ") {
        //   this.fillter2(this.treeData?.cateDomainTreeVoList, this.treeData)
        // } else {
        //   this.fillter(this.treeData?.cateDomainTreeVoList)
        // }
      }).finally(()=>{
        this.loading = false
      })

    },
    // 子级
    expendChild(treeData){
      let params = {
        projectId: this.getStationCode,
        domainCode: treeData.domainCode,
        queryLeft: true
      }
      http(api.twoDimensionalLeftTopologyTreeLazy, params).then(res => {
        treeData.cateDomainTreeVoList = res
        if (treeData.domainType == "PDG" || treeData.domainType == "BYQ") {
          this.fillter2(treeData.cateDomainTreeVoList, this.treeData)
        } else {
          this.fillter(treeData.cateDomainTreeVoList)
        }
      })
    },
    clickNode: function (node) {
      this.chooseData = node
      this.parentEvent(node)
    },
    goallshow() {
      this.$router.push("/singleLine")
    },
    parentEvent(data) {
      this.chooseData = data
      this.getDomainTopoByDomainCode()
      this.getCountTwoDimensionalBreakerStatus()
    },
    showTooltip() {
      // debugger
      this.$emit("showTooltip2")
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

.search {
  text-align: left;
  position: absolute;
}

.ifrem {
  border: 0 !important;

  .ifremBOX {
    border: 0 !important;
  }
}

.lenged {
  font-size: 14px;
  line-height: 14px;
  vertical-align: middle;
  display: inline-block;
  background: var(--background2ndLvContainer);
  border: 1px solid var(--border);
  border-radius: 4px;
  box-sizing: border-box;
  padding: 14px 16px;

  .gray {
    color: var(--fontColorDisabled);

    span {
      background: rgba(130, 145, 153, 0.1);
    }
  }

  .green {
    color: var(--earlyWarnColor);

    span {
      background: var(--earlyWarnColorPer);
    }
  }

  .orgin {
    color: var(--fontColorRegular);
    margin-right: 0;

    span {
      background: var(--originFontsPer);
      color: var(--originFonts);
    }
  }

  .red {
    color: var(--fontColorRegular);

    span {
      background: var(--errorAlpha10Per);
      color: var(--error);
    }
  }
}

.teebox {
  overflow: auto;
  width: 100%;
  height: 100%;
  margin-top: 73px;
}

.LRconstruction {
  height: 100%;
  background: var(--background1stLvContainer);
}

.TreeCharts {
  margin-left: 8px;
  height: calc(100% - 80px);
}

.lengedBpx {
  > div {
    margin-right: 24px;
    align-items: center;
  }

  span {
    display: inline-block;
    // width: 25px;
    padding: 0 4px;
    height: 20px;
    border-radius: 4px;
    text-align: center;
    line-height: 20px;
    margin-left: 8px;
  }

  .imgIcon {
    width: 14px;
    height: 14px;
    margin-right: 4px;
  }
}

.lenged {
  width: 100% !important;

  div {
    display: inline-flex !important;
  }
}
</style>

