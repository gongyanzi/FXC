<template>
  <div class="filter-box">
    <div class="padTop">
      <lazy-tree-search-input style="width: 100%" @select="handleSearchSelect" :auth="true"
        :apiUrl="'fuzzyQueryDomainList'" />
    </div>
     <virtual-assets-tree ref="assetsTree" hideStatusMark :lazys="lazys" :breaks="true" :showCheckbox="true"
          @loadNode="loadNode" :default-expanded-keys="defaultExpandedKeys" v-loading="domainTreeLoading" class="tree"
                          @getCheckeds="changeAsset" @locateToDomainSuccess="lazys = true" />
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import virtualAssetsTree from "./lazyAssetsTree.vue"
import LazyTreeSearchInput from "view/common/tree/commonSet/lazyTreeSearchInput.vue"
export default {
  components: {
    virtualAssetsTree,
    LazyTreeSearchInput 
  },
  data() {
    return {
      domainTreeLoading: false,
      lazys: true,
      ProjectSubList: [],
      domainList: [],
      filter: {
        energySubIdList: [],
        isFaultList: [],
        lockStatusList: [],
        onLineList: []
      },
      faultNum: 0,

      defaultExpandedKeys: [],
      closeNum: 0,
      openNum: 0,
      energySubMameList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    http(api.queryEnergyProjectSub, {projectId: this.getStationCode}).then((res) => {
      this.ProjectSubList = res
    })
  },
  methods: {
    handleSearchSelect(domain) {
      this.lazys = false
      this.$nextTick(() => {
        http(api.controlLocateTree, {domainCode: domain.domainCode, projectId: this.getStationCode, auth: true})
          .then(res => {
            this.getDisabled(res)
            this.$refs.assetsTree.locateToDomain(res, domain.domainCode)
            this.defaultExpandedKeys = [domain.domainCode]
          })
      })
      this.$refs.assetsTree.locateToDomain( domain.domainCode)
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
      http(api.queryCacheBreakerControlDomainTreeLazy, params).then(res => {
        this.areaAssetStations = res
        for (let i in res) {
          if (!res[i].isOnLine) {
            res[i].disabled = true
          }
        }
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
        http(api.queryCacheBreakerControlDomainTreeLazy, params).then(res => {
          if (res?.length == 0) {
            assets.isLeaf = false
          }
          for (let i in res) {
            if (!res[i].isOnLine) {
              res[i].disabled = true
            }
          }
          assets.cateDomainTreeVoList = res
          return resolve(res)
        }).finally(() => {
          this.loadingInstance.close()
        })
      }
    },
    getDisabled(res){
      res.forEach(item=>{
        if (item.isOnLine) {
          item.disabled = false
        }else{
          item.disabled = true
        }
        if (item?.cateDomainTreeVoList?.length){
          this.getDisabled(item.cateDomainTreeVoList)
        }
      })
    },
    changeAsset(item) {
      this.faultNum = 0
      this.openNum = 0
      this.closeNum = 0
      this.energySubMameList = []
      let arr = []
      for (let i in item) {
        if (item[i].domainCategory == "D06" && item[i].domainType != "HL") {
          arr.push(item[i].breakerCode)
        }
        if (item[i].isFault) {
          this.faultNum++
        }
        if (item[i].lockStatus == 1) {
          this.closeNum++
        } else if (item[i].lockStatus == 0) {
          this.openNum++
        }
        if (item[i].energySubMame) {
          this.energySubMameList.push(item[i].energySubMame)
        }
      }
      let params = {
        domainList: arr,
        faultNum: this.faultNum,
        closeNum: this.closeNum,
        openNum: this.openNum,
        energySubMameList: this.energySubMameList
      }
      this.$emit("changeDomain", params)
    }
  }
}
</script>

<style lang="less" scoped>
.filter-box {
  width: 100%;
  height: 100%;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  .padTop {
      padding: 0 16px;
      margin-top: 16px;
    }
  .searchTop {
    padding: 0 16px;
    padding-top: 16px;

    .item {
      display: flex;
      align-items: center;
      flex-direction: column;
      justify-content: flex-start;

      .label {
        width: 100%;
        padding-left: 16px;
        margin-right: 16px;
        font-size: 14px;
        line-height: 14px;
        margin-bottom: 16px;
        color: var(--fontColorRegular);
      }

      .date-types {
        width: 100%;
        margin-bottom: 24px;
      }
    }
  }
  .tree {
    overflow: auto;
  }
}
</style>


