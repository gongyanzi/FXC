<template>
  <div class="assets-info scrollWarrp">
    <template v-if="domain.type">
      <div class="top-title">{{basicInfoForProps.name}}
        <div class="user-state" v-if="!isArea&&basicInfoForProps.isRunState">
          使用状态：<span :class="['state','state-'+basicInfo.isRunState]">{{stateMap[basicInfoForProps.isRunState]?.name||""}}</span>
        </div>
      </div>
      <basic-info :basic-info="basicInfoForProps" class="basic-info"/>
      <more-info :basic-info="basicInfoForProps" :basic-list='basicList' class="more-info content-bg"/>
    </template>
    <div v-else class="no-data-text">暂无数据</div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import BasicInfo from "./components/info/basicInfo"
import MoreInfo from "./components/info/MoreInfo"
import {AREA_TYPE_LIST} from "../../utils/constants"

export default {
  name: "assetsInfo",
  inject: ["domain"],
  components: {
    BasicInfo,
    MoreInfo
  },
  data() {
    return {
      domainCode: "",
      basicInfo: {},
      // 子组件会监听basicInfo，分批更新basicInfo的字段会引起子组件的多次更新，因此在所有字段更新完成后一次性更新props
      basicInfoForProps: {},
      basicList: [],
      assetStations: [],
      stateMap: {
        "1": {
          name: "入库封存"
        },
        "2": {
          name: "运行中"
        },
        "3": {
          name: "故障中"
        },
        "4": {
          name: "维修中"
        },
        "5": {
          name: "在库中"
        }
      }
    }
  },
  mounted() {
    this.loadData()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isArea(){
      return AREA_TYPE_LIST.includes(this.domain.type)
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadData() {
      this.basicInfo = {}
      if (this.isArea) {
        this.getStationByStationCode()
      } else {
        this.getBasicInfo()
      }
    },
    getBasicInfo() {
      this.getAssertInfo("1")
    },
    getStationByStationCode() {
      this.cancelRequest(api.getCoreNodeDetail.url)
      http(api.getCoreNodeDetail, {domainCode: this.domain.code}).then(res => {
        this.basicInfo = res
        this.basicInfoForProps = {...res, ...this.domain}
      }).catch(() => {
        this.basicInfoForProps = {...this.basicInfo, ...this.domain}
        this.basicList = []
      })
    },
    getAssertInfo(ss) {
      this.cancelRequest(api.getFoundationInfo.url)
      let obj = {}
      if (ss == "-1") {
        obj = {domainCode: "-1", domainType: this.domain.type, stationCode: this.getStationCode}
      } else {
        obj = {
          breakerCode: this.domain.breakerCode
        }
      }
      if(obj.breakerCode){
        http(api.getFoundationInfo, obj).then(res => {
          this.basicInfo = res
          this.basicInfoForProps = {...res, ...this.domain}
          this.basicList = res.breakerNumList
        }).catch(() => {
          this.basicInfoForProps = {...this.basicInfo, ...this.domain}
          this.basicList = []
        })
      }
    }
  },
  watch: {
    "domain.code"() {
      this.domain.type && this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
.assets-info-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
}

.assets-tree {
  width: 330px;
  height: 100%;
  flex-shrink: 0;
}

.assets-info {
  width: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  height: 100%;
  .top-title{
    font-size: 24px;
    font-weight: bold;
    color: var(--fontColorTitle);
    line-height: 24px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    .user-state{
      margin-left: 10px;
      font-size: 16px;
      font-weight: 400;
      border: 1px solid var(--border);
      padding: 2px 5px;
      display: flex;
      align-items: center;
      .state{
        color: var(--fontColorTitle);
        &.state-2{
          color:var(--decideButton)
        }
        &.state-3{
          color:var(--error)
        }
        &.state-4{
          color:var(--warn)
        }
      }
    }
  }
}

.basic-info {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.more-info {
  flex: 1;
  overflow: hidden;
  // min-height: 200px;
  border-radius: 10px;
}
.content-bg{
  border: 1px solid var(--border);
}
.no-data-text {
  font-size: 16px;
  color: var(--fontColorSecondary);
  width: 100%;
  height: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
