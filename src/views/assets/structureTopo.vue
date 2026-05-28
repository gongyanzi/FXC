<template>
  <div id="embedContainer" ref="fullScreens" class="real-time" @click.capture="showtreess = false">
    <div class="suspend">
      <div class="suspend-right">
        <!-- <div class="suspend2" :class="showtree?'':'actives'" @click="toggle(false)">单线图</div> -->
        <div class="suspend2" :class="showtree?'actives':''" @click="toggle(true)">拓扑图</div>
        <!-- <div class="suspend2">网络拓扑图</div> -->
      </div>
      <el-tabs v-if="!showtree&&domianLIst.length>0" v-model="activeName" class="tabs">
        <el-tab-pane v-for="(item,index) in domianLIst" :key="index" :label="item.dictValue"
          :name="item.dictKey"></el-tab-pane>
      </el-tabs>
    </div>
    <div v-show="showtree" class="real-time-monitor-wrapper">
      <iw-tree-collapse class="assets-tree">
        <el-tabs v-model="treeModeTab" class="domain-mode-tab" v-if="isSupportLoopMode">
          <el-tab-pane name="domainTree">
            <template slot="label">
              <svg-icon icon-class="tree1"
                :class-name="treeModeTab == 'domainTree' ? 'tree-tab-icon active' : 'tree-tab-icon'" />
              <span>按区域</span>
            </template>
          </el-tab-pane>
          <!--          <el-tab-pane name="loopTree">-->
          <!--            <template slot="label">-->
          <!--              <svg-icon icon-class="allIcon"-->
          <!--                        :class-name="treeModeTab == 'loopTree' ? 'tree-tab-icon active' : 'tree-tab-icon'"/>-->
          <!--              <span>按回路</span>-->
          <!--            </template>-->
          <!--          </el-tab-pane>-->
        </el-tabs>

        <div class="padTop">
          <lazy-tree-search-input style="width: 100%" @select="handleSearchSelect" :auth="true"
            :apiUrl="'twoDimensionalFuzzyQueryDomainList'" />
        </div>
        <virtual-assets-tree ref="assetsTree" v-show="treeModeTab == 'domainTree'" hideStatusMark :lazys="lazys"
          @loadNode="loadNode" :default-expanded-keys="defaultExpandedKeys" v-loading="domainTreeLoading" class="tree"
          :treeProps="treeProps" :data="areaAssetStations" @changeAsset="changeAsset"
          @locateToDomainSuccess="lazys = true" />
        <!--        <assets-tree ref="assetsTree2" class="tree" :treeProps="hltreeProps" :data="HLassetStations"-->
        <!--                     v-show="treeModeTab == 'loopTree'" :default-expanded-keys="defaultExpandedKeys.hLTree"-->
        <!--                     hide-status-mark @changeAsset="changeAsset2" v-loading="loopTreeLoading"/>-->

      </iw-tree-collapse>
      <div class="real-time-monitor scrollWarrp " ref="scrollview" @mousewheel="scrollChange">
        <tree ref="child" zoom="big" :treeModeTab="treeModeTab" :domain="domain" :HLDomain="HLDomain" />
      </div>
    </div>
    <div class="singleBox scrollWarrp" v-if="!showtree && domianLIst.length != 0">
      <singleLine zoom="big" :activeName="activeName" :id="$route.query.id" @isshow="isshow"></singleLine>
    </div>
    <div v-show="showtreess" :style="{ 'top': measureData.y + 15 + 'px', 'left': measureData.x - 175 + 'px' }"
      class="popnr">
      <div v-if="measureData.name">{{ measureData.name }}</div>
      <span v-for="(j, i) in measureData.list" :key="i" class="popnrSp2">{{ j.refKey }} ：
        <span :class="j.status === '0' ? 'green' : j.status === '1' ? 'orgin' : ''">{{ j.refValue }}{{ j.refUnit }}
        </span>
        <span class="ranges" v-if="j.threshold">{{ j.threshold }}</span>
      </span>
    </div>
  </div>
</template>

<script>
import api from "api"
import {Loading, TabPane, Tabs} from "element-ui"
import http from "http"
import {find, flatten, includes} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"
import singleLine from "../singleLine/singleOther.vue"
import tree from "../tree/topoTree.vue"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import {LOAD_TYPE, SUPPORT_MONITOR_DOMAINS} from "utils/constants"
import VirtualAssetsTree from "view/common/tree/commonEquipmet/virtualAssetsTree.vue"

export default {
  provide() {
    return {
      fatherMethod: this.popupOpen // popupOpen是父级的一个事件名
    }
  },
  name: "RealTimeMonitor",
  components: {
    VirtualAssetsTree,
    tree,
    singleLine,
    ElTabs: Tabs,
    ElTabPane: TabPane,
    IwTreeCollapse,
    LazyTreeSearchInput
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    ...mapGetters("login", ["getSinglenum"]),
    isSupportLoopMode() {
      let buttons = []
      if (this.getSelectmenu?.routeUrl === this.$route.path) {
        buttons = this.getSelectmenu.button
      } else {
        let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
        buttons = find(children, ["routeUrl", this.$route.path])?.button || []
      }
      return find(buttons, ["menuName", "按回路"])
    }
  },
  data() {
    return {
      lazys: true,
      defaultCheckKeys: [],
      treeProps: {children: "cateDomainTreeVoList", label: "domainCode"},
      // hltreeProps: {children: "cateDomainTreeVoList", label: "domainCode", disabled: this.isDisabledNode},
      breakerCode: "",
      showtree: true,
      fullscreen: {
        fullscreen: false
      },
      areaAssetStations: [],
      HLassetStations: [],
      sigleNum: 0,
      domianLIst: [],
      showtreess: false,
      fullScreenss: {},
      measureData: {},
      loadingInstance: undefined,
      activeName: "0",
      treeModeTab: "domainTree",
      domain: {},
      HLDomain: {},
      domainTreeLoading: false,
      loopTreeLoading: false,
      defaultExpandedKeys: []
    }
  },
  created() {
    this.getDiagramSelectBox()
  },
  beforeDestroy() {
    this.loadingInstance.close()
    // 获取指定元素
    const scrollview = this.$refs["scrollview"]
    // 移除监听
    scrollview.removeEventListener("scroll", this.scrollChange, true)
    window.removeEventListener("mousedown", this.handleonmousedown)
  },
  mounted() {
    this.activeName = this.$route.query.activeName || "0"
    this.loadingInstance = Loading.service({target: ".assets-tree-wrapper"})
    // if (this.$route.query.showTree) {
    //   this.showtree = true
    // } else {
    //   this.showtree = this.getSinglenum
    // }
    window.addEventListener("click", this.handleonmousedown)
    this.breakerCode = this.$route.query.breakerCode
    // 获取指定元素
    const scrollview = this.$refs["scrollview"]
    // 添加滚动监听，该滚动监听了拖拽滚动条
    // 尾部的 true 最好加上，我这边测试没加 true ，拖拽滚动条无法监听到滚动，加上则可以监听到拖拽滚动条滚动回调
    if (scrollview) {
      scrollview.addEventListener("scroll", this.scrollChange, true)
    }
  },
  methods: {
    handleSearchSelect(domain) {
      this.lazys = false
      this.$nextTick(() => {
        http(api.twoDimensionalLocateTree, {domainCode: domain.domainCode, projectId: this.getStationCode, auth: true})
          .then(res => {
            this.defaultExpandedKeys = [domain.domainCode]
            this.$refs.assetsTree.locateToDomain(res, domain.domainCode)
          })
      })
    },
    loadNode(node, resolve) {
      if (node?.data?.cateDomainTreeVoList?.length) {
        return resolve(node?.data?.cateDomainTreeVoList)
      } else {
        if (node.level == 0) {
          this.firstDomain(resolve)
        }
        if (node.level >= 1) {
          this.clickParent(node.data, resolve)
        }
      }
    },
    firstDomain(resolve) {
      let params = {
        projectId: this.getStationCode,
        domainCode: -1,
        queryLeft: true
      }
      http(api.twoDimensionalLeftTopologyTreeLazy, params).then(res => {
        this.areaAssetStations = res
        this.defaultExpandedKeys = res?.[0] ? [res[0].domainCode] : undefined
        return resolve(res)
      }).finally(() => {
        this.loadingInstance.close()
      })
    },
    clickParent(assets, resolve) {
      if (!assets.cateDomainTreeVoList?.length) {
        let params = {
          projectId: this.getStationCode,
          domainCode: assets.domainCode,
          queryLeft: true
        }
        http(api.twoDimensionalLeftTopologyTreeLazy, params).then(res => {
          if (res?.length == 0) {
            assets.isLeaf = false
          }
          assets.cateDomainTreeVoList = res
          return resolve(res)
        }).finally(() => {
          this.loadingInstance.close()
        })
      }
    },
    ...mapMutations("login", ["setSinglenum"]),
    scrollChange() {
      // this.showtreess = false
    },
    handleonmousedown() {
      // this.showtreess = false
    },
    popupOpen(measureData) {
      // this.showtreess = false
      let a = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
      let s = measureData.y + measureData.styleHEIGHT
      if (s > a) {
        measureData.y = measureData.y - measureData.styleHEIGHT - 20
      }
      this.measureData = measureData
      this.$nextTick(() => {
        this.showtreess = true
      })
    },
  
    //按回路
    loadAssetStationsHL() {
      // 左侧树
      let obj = {
        projectId: this.getStationCode
      }
      this.loopTreeLoading = true
      http(api.getTopoWithLoopHL, obj)
        .then((res) => {
          this.HLassetStations = res || []
          this.loopTreeLoading = false
        })
        .finally(() => {
          this.loadingInstance.close()
          this.loopTreeLoading = false
        })
    },
    isDisabledNode(nodeData) {
      if(nodeData.cateDomainTreeVoList && nodeData.cateDomainTreeVoList.length == 0 || !nodeData.cateDomainTreeVoList){
        if(LOAD_TYPE.includes(nodeData.domainType) || !SUPPORT_MONITOR_DOMAINS.includes(nodeData?.domainType) ) {
          return true
        }else{
          return false
        }
      }else{
        return false
      }
    },
    getDiagramSelectBox() {
      http(api.diagramDict).then(
        (res) => {
          this.domianLIst = res
          if (!this.domianLIst.length) {
            this.showtree = true
          }
        }
      )
    },
    changeAsset(asset) {
      this.$refs.child.parentEvent(asset)
      this.$refs.assetsTree.setTreeCurrentNode(asset.domainCode)
    },
    changeAsset2(asset){
      this.$refs.assetsTree2.setTreeCurrentNode(asset.domainCode)
      this.HLDomain = asset
    },
    toggle(str) {
      this.showtree = str
      this.setSinglenum(this.showtree)
    },
    screen() {
      // this.showtreess = false
      //可以任意更换id选择不同的dom元素
      // let element = document.getElementById("embedContainer");
      this.fullScreenss = this.$refs.fullScreens
      if (this.fullscreen.fullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen()
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen()
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen()
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen()
        }
        this.fullscreen.fullscreen = false
      } else {
        if (this.fullScreenss.requestFullscreen) {
          this.fullScreenss.requestFullscreen()
        } else if (this.fullScreenss.webkitRequestFullScreen) {
          this.fullScreenss.webkitRequestFullScreen()
        } else if (this.fullScreenss.mozRequestFullScreen) {
          this.fullScreenss.mozRequestFullScreen()
        } else if (this.fullScreenss.msRequestFullscreen) {
          // IE11
          this.fullScreenss.msRequestFullscreen()
        }
        //全屏后立即将参数重置
        this.fullscreen.fullscreen = true
      }
      this.$nextTick(() => {
        this.showtreess = true
      })
    },
    isshow(num) {
      this.sigleNum = num
      if (num == 0) {
        this.showtree = true
      }
    }
  },
  watch: {
    "$route.query.breakerCode"(newVal) {
      if (includes(this.$route.path, "realTimeMonitor")) {
        this.breakerCode = newVal
      }
    },
    treeModeTab(val){
      if( val === "loopTree" ){
        this.loadAssetStationsHL()
      }
      this.assetsTree2?.clearKeywords()
      this.assetsTree?.clearKeywords()
     
    }
  }
}
</script>

<style lang="less" scoped>
#embedContainer.real-time {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.real-time-monitor-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  background: var(--backgroundWhole);
  overflow: hidden;
  border-top: 1px solid var(--border);
}

.assets-tree {
  width: 330px;
  height: 100%;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);

  /deep/ .collapse-button {
    right: -16px;
  }

  .tree {
    overflow: auto;
  }
}
.padTop{
  padding: 0 16px;
  margin-top: 16px;
}
.real-time-monitor {
  width: 100%;
  overflow: auto;
  flex-direction: column;
  margin: 16px;
  display: flex;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.singleBox {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.suspend {
  text-align: right;
  width: 100%;
  height: 48px;
  background: var(--background1stLvContainer);
  // border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  padding: 0px 24px;
  flex-direction: row-reverse;
  align-items: end;

  .suspend-right {
    display: flex;
    justify-content: flex-end;
    box-sizing: border-box;
    padding: 8px 0;
  }

  .suspend2 {
    padding: 7px 16px;
    line-height: 14px;
    font-size: 14px;
    color: var(--fontColorRegular);
    cursor: pointer;
    font-weight: bold;
    box-sizing: border-box;
  }

  .actives {
    border-radius: 8px;
    border: 1px solid var(--themeColorAlpha10Per);
    background: var(--themeColorAlpha10Per);
    color: var(--themeColor);
  }
}

.imgClass {
  // position: absolute;
  width: 25px;
  margin-right: 10px;
  vertical-align: middle;
  // top: 15px;
  // right: 150px;
  z-index: 100;
}

.popnr {
  position: fixed;
  z-index: 1000;
  background: var(--background1stLvContainer);
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 5px;
  box-shadow: 2px 2px 5px var(--border);
  width: 350px;

  .popnrSp {
    display: inline-block;
    width: 50%;
    line-height: 28px;
    color: var(--fontColorRegular);
    font-size: 1.4rem;
  }

  .porporNAME {
    font-weight: normal;
    color: var(--fontColorRegular);
    font-size: 1.2rem;
  }

  .popnrSp2 {
    display: block;
    line-height: 2.5rem;
    color: var(--fontColorSecondary);

    .green {
      color: #8ddb77;
    }

    .orgin {
      color: #e19f53;
    }
  }
}


/deep/ .domain-mode-tab {
  margin: 10px 16px 0;

  .el-tabs__nav-scroll {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .el-tabs__nav {
    width: fit-content;
    display: flex;
    justify-content: center;
  }

  .el-tabs__header {
    margin-bottom: 0 !important;
  }

  .el-tabs__item {
    padding: 0 !important;
    //width: 150px !important;
    //flex: 1;
    justify-content: center;
    text-align: center;
    line-height: 20px;
    height: 20px;
    margin: 10px 0 15px 0;
    border-right: 1px solid var(--border);
    display: inline-flex;
    align-items: center;

    &.is-top:last-child {
      border-right: none;
    }

    &.is-active {
      color: var(--fontColorTitle) !important;
      font-weight: normal !important;
    }
  }

}

.tree-tab-icon {
  height: 14px;
  width: 14px;
  margin-right: 5px;
}
/deep/.el-tabs__header{
  margin: 0!important;
}
</style>

