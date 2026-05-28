<template>
  <div class="env-tree-wrapper">
    <div class="select-tree-wrapper">
      <div class="tree-header">
        <span>所在区域</span>
      </div>
      <select-tree-with-tags :checkStrictly="false" :default-selected="defaultSelected" :tree-data="domainTreeData"
                             @checkChange="handleChange" multiple/>
    </div>
    <div v-if="assetGroupKeys.length > 1" class="asset-group-btn-wrapper">
      <el-button v-for="group in assetGroupKeys" :key="group" :class="{'is-active': assetGroup === group}"
                 @click="assetGroup = group">
        {{ assetGroupNameMap[group] }}
      </el-button>
    </div>

    <el-input v-model.trim="keywords" maxlength="30" class="assets-search" placeholder="请输入搜索内容"
              prefix-icon="el-icon-search" clearable/>
      <ul v-loading="hasLoad" :key="getTheme" class="assets-list scrollWarrp" v-if="visibleAssets.length">
        <li v-for="asset in visibleAssets" :key="asset.domainCode"
            :class="{
              'is-active': $route.query.domainCode === asset.domainCode,
              'has-error':asset && asset.status,'is-warning':asset.status
            }"
            class="asset-item"
            @click="changeAsset(asset)">
          <img :src="$imageUrls + asset.pic" class="asset-pic" @error="handleDomainPicError"/>
          <div class="mid-wrapper">
            <iw-tooltip class="item asset-name" effect="dark" :content="asset.domainName" placement="top-start">
              {{asset.domainName}}
            </iw-tooltip>
            <div class="asset-path">
              <svg-icon icon-class="locationSolid" class-name="location-icon"/>
              <p class="path">{{ asset.namePath }}</p>
            </div>
          </div>
          <svg-icon v-if="asset.status" icon-class="env-warn" class-name="el-icon-warn"></svg-icon>
          <!-- <i class="el-icon-success"/> -->
        </li>
      </ul>
      <div class="nodata" v-else>
        暂无数据
      </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {cloneDeep, isEmpty, keys, uniq} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import SelectTreeWithTags from "../../../components/iw/iwSelectTreeWithTags"
import IwTooltip from "components/iw/iwTooltip.vue"

export default {
  name: "envTree",
  components: {
    IwTooltip,
    SelectTreeWithTags
  },
  props: {
    domain: {
      type: Object
    }
  },
  data() {
    return {
      assetGroup: "",
      domains: [],
      keywords: "",
      assetStations: [],
      assetGroupKeys: [],
      assetsMap: {roomList: [], cabinetList: [], transformerList: []},
      domainTreeData: [],
      fullMap: {},
      assetGroupNameMap: {roomList: "配电室", cabinetList: "配电柜", transformerList: "变压器"},
      defaultSelected: [],
      selectedDomains: [],
      hasLoad: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    visibleAssets() {
      return this.assetStations?.filter(asset => asset?.domainName?.includes(this.keywords)) || []
    }
  },
  watch: {
    keywords() {
      this.$forceUpdate()
    },
    assetGroup() {
      this.updateAssetStations()
    },
    assetsMap: {
      deep: true,
      handler() {
        // this.updateAssetGroupKeys()
      }
    }
  },
  mounted() {
    this.loadTreeData()
  },
  updated() {
    this.scrollToFirstHighlightLabel()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    scrollToFirstHighlightLabel() {
      if (this.keywords) {
        const element = document.getElementsByClassName("highlight")[0]
        if (element) {
          element.scrollIntoView()
        }
      }
    },
    handleDomainPicError(e) {
      e.target.src = this.$loadImg("/new/env-no-img.svg")
      e.target.onerror = null
    },
    loadTreeData() {
      this.hasLoad = true
      this.cancelRequest(api.getDomainEnvTree.url)
      http(api.getDomainEnvTree, {projectId: this.getStationCode})
        .then(res => {
          this.domainTreeData = cloneDeep(res)
          this.defaultSelected = cloneDeep(res)
        }).finally(()=>{
          this.hasLoad = false
        })
    },
    loadAssetMap() {
      http(api.getEnvMonitorFindElectricRoomList, {projectId: this.getStationCode, domainCodes: []})
        .then(res => {
          this.assetsMap.roomList = {...res}
          this.fullMap.roomList = {...res}
        })
    },
    updateAssetStations() {
      this.assetStations = this.assetsMap[this.assetGroup] || []
      this.changeAsset(this.assetStations[0])
    },
    changeAsset(asset) {
      this.$emit("changeAsset", asset)
    },
    updateAssetGroupKeys() {
      this.assetGroupKeys = keys(this.assetGroupNameMap).filter(key => !isEmpty(this.assetsMap[key]))
      if (this.assetGroupKeys[0] === this.assetGroup) {
        this.updateAssetStations()
      }
      this.assetGroup = this.assetGroupKeys[0]
    },
    formatAssetName(name) {
      return name.replace(this.keywords, `<span class="highlight" style="font-weight: bold">${this.keywords}</span>`)
    },
    handleChange(selectedDomains) {
      if (isEmpty(this.domainTreeData)) {
        return
      } else if (isEmpty(selectedDomains)) {
        // this.assetsMap = {...this.fullMap};
        this.assetsMap = {}
      } else {
        const selectedDomainCodes = uniq(selectedDomains.map(domain => domain.domainCode))
        this.selectedDomains = selectedDomainCodes
        this.loadRoomList(selectedDomainCodes)
      }
    },
    loadRoomList(selectedDomainCodes) {
      http(api.getEnvMonitorFindElectricRoomList, {domainCodeList: selectedDomainCodes})
        .then(res => {
          this.hasLoad = false
          const roomList = res
          this.$set(this.assetsMap, "roomList", roomList)
          this.updateAssetGroupKeys()
          http(api.getEnvMonitorFindElectricRoomsWarningStatus, {domainCodeList: selectedDomainCodes}).then(res => {
            res.forEach(item => {
              this.assetsMap.roomList.forEach(ite => {
                if (ite.domainCode == item.domainCode) {
                  this.$set(ite, "status", item.status)
                }
              })
            })
            // this.$set(this.assetsMap, "roomList", roomList)
          }) 
        }).finally(() => {
          this.hasLoad = false    
        })
    }
  }
}
</script>

<style lang="less" scoped>
.env-tree-wrapper {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  margin-right: 8px;
  background: var(--background1stLvContainer);
  align-items: center;
  padding-top: 20px;
  overflow: hidden;

  & > div {
    width: calc(100% - 40px);
  }

  .assets-tree {
    flex: 1;
    border-right: none;
  }
}

.select-tree-wrapper {
  margin-bottom: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border);

  .tree-header {
    margin-bottom: 14px;
    font-size: 15px;
    font-weight: bold;
    display: flex;
    align-items: center;
    color: var(--fontColorRegular);

    img {
      margin-left: 4px;
      height: 10px;
      object-fit: contain;
    }
  }
}

.assets-list {
  margin-top: 10px;
  margin-left: 20px;
  padding-right: 20px;
  width: calc(100% - 40px);
  list-style: none;
  overflow: auto;
  height: calc(100% - 150px);

  .asset-item {
    margin: 10px 0;
    border-radius: 4px;
    border: 1px solid var(--border);
    padding: 10px;
    display: flex;
    cursor: pointer;
    align-items: center;

    .el-icon-warn {
      width: 16px;
      height: 16px;
      margin-top: 3px;
      align-self: flex-start;
      color: var(--warn);
    }

    &:hover {
      border: 1px solid var(--themeColor);
    }

    &.is-warning {
      background: linear-gradient(90deg, rgba(242, 162, 48, 0) 0%, rgba(242, 162, 48, .2) 100%);
    }

    &.is-active {
      border-color: var(--themeColor);
      border-width: 2px;

      .el-icon-success {
        display: unset;
      }
    }

    &.has-error:not(.is-active) {
      border-color: rgba(243, 168, 82, 0.32);
      -webkit-animation: errorCardAnim 1s infinite; /* Chrome, Safari, Opera */
      animation: errorCardAnim 1s infinite;
    }

    &.has-error.is-active {
      border-color: rgba(243, 168, 82, 1);
      box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
      -webkit-animation: activeErrorCardAnim 1s infinite; /* Chrome, Safari, Opera */
      animation: activeErrorCardAnim 1s infinite;
    }

    .asset-pic {
      width: 48px;
      height: 48px;
      object-fit: contain;
      margin-right: 20px;
      border-radius: 2px;
    }

    .mid-wrapper {
      margin-right: 20px;
      overflow: hidden;
      flex: 1;
    }

    .asset-name {
      //width: 100px;
      overflow: hidden;
      text-overflow: ellipsis; //文本溢出显示省略号
      white-space: nowrap; //文本不会换行
      font-size: 16px;
      margin-bottom: 8px;

      /deep/ .highlight {
        color: var(--themeColor);
      }
    }

    .asset-path {
      display: flex;
      align-items: center;
      overflow: hidden;

      .location-icon {
        height: 14px;
        width: 14px;
        object-fit: contain;
        margin-right: 5px;
        color: var(--themeColor);
      }

      .path {
        line-clamp: 2;
        max-height: 38px;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        text-overflow: -o-ellipsis-lastline;
        overflow: hidden;
        font-size: 14px;
        color: var(--fontColorSecondary);
      }
    }
  }
}
.nodata{
  text-align: center;
  margin-top: 200px;
}

.asset-group-btn-wrapper {
  display: flex;
  padding: 3px;
  background: var(--background1stLvContainer);
  border-radius: 6px;
  border: 1px solid var(--border);
  margin-bottom: 20px;

  .el-button {
    flex: 1;
    border-radius: 3px;
    border: none;
    color: #778CA2;
    font-size: 14px;

    &.is-active {
      background: var(--themeColor);
      color: #fff;
    }
  }
}

.el-icon-success {
  align-self: end;
  font-size: 19px;
  color: var(--themeColor);
  display: none;
}

// .dark-theme {
//   .asset-item.is-active {
//     background: linear-gradient(90deg, rgba(42, 215, 195, 0) 0%, rgba(42, 215, 195, 0.1) 100%);
//   }
// }

// .light-theme {
//   .asset-item.is-active {
//     background: linear-gradient(90deg, rgba(234, 255, 253, 0.25) 0%, #E6FFFC 100%);
//   }
// }
/* Chrome, Safari, Opera */
@-webkit-keyframes errorCardAnim {
  from {
    border-color: rgba(229, 234, 239, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 0.32);
  }
}

/* Standard syntax */
@keyframes errorCardAnim {
  from {
    border-color: rgba(229, 234, 239, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 0.5);
  }
}

/* Chrome, Safari, Opera */
@-webkit-keyframes activeErrorCardAnim {
  from {
    border-color: rgba(243, 168, 82, 0.32);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 1);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
  }
}

/* Standard syntax */
@keyframes activeErrorCardAnim {
  from {
    border-color: rgba(243, 168, 82, 0.32);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 1);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
  }
}
</style>
