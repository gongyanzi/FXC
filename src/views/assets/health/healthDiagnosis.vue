<template>
  <health-temp :change-asset="changeAsset">
    <div class="row top">
      <asset-pic :asset="asset" :data="action.score" class="column asset-pic" popover-label="综合健康度"/>
      <analysis-operation-card :data="data" class="column flex-1"/>
      <smart-health-status :healthy-status="healthStatus" class="column smart-health-status"/>
    </div>
    <div class="row bottom">
      <characteristic-curve-card :file-list="data.fileList" :ied-id="iedId" class="column flex-2"/>
      <temperature-warning-card v-if="iedId" :asset="asset" class="column flex-2"/>
    </div>
  </health-temp>
</template>

<script>
import api from "api"
import http from "http"
import AnalysisOperationCard from "../components/health/analysisOperationCard"
import AssetPic from "../components/health/assetPic"
import CharacteristicCurveCard from "../components/health/characteristicCurveCard"
import HealthTemp from "../components/health/healthTemp"
import SmartHealthStatus from "../components/health/smartHealthStatus"
import TemperatureWarningCard from "../components/health/temperatureWarningCard"

export default {
  name: "healthDiagnosis",
  components: {
    HealthTemp,
    AssetPic,
    AnalysisOperationCard,
    SmartHealthStatus,
    CharacteristicCurveCard,
    TemperatureWarningCard
  },
  provide() {
    return {
      domain: this.domain
    }
  },
  data() {
    return {
      data: {},
      asset: {},
      domain: {name: ""},
      iedId: ""
    }
  },
  mounted() {
  },
  computed: {
    action() {
      return this.data.action || {}
    },
    healthStatus() {
      const analysisData = this.data.analysisData || {}
      return {
        open: analysisData["分闸当前健康值"],
        close: analysisData["合闸当前健康值"]
      }
    },
    fileList() {
      return this.data.fileList || []
    }
  },
  methods: {
    loadData() {
      this.data = {}
      http(api.getSmartRealTimeData, {iedId: this.iedId, actionTypeList: ["分闸", "合闸"]})
        .then(res => this.data = res || [])
    },
    changeAsset(asset) {
      this.asset = {...asset}
      this.iedId = this.asset.electricBreakerCode
      this.domain.name = asset.domainName
      this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
.row {
  flex: 1;
  display: flex;
  width: 100%;
  margin-bottom: 10px;
  overflow: hidden;
  max-height: 700px;
  min-height: 350px;

  .column {
    height: 100%;
    flex-shrink: 0;
    //background: #fff;
    margin-right: 10px;
    padding: 20px;
    overflow: hidden;
    background: var(--background1stLvContainer) !important;

    &.flex-1 {
      flex: 1;
    }

    &.flex-2 {
      flex: 2;
    }
  }
}

/deep/ .title-mark {
  display: none;
}

.asset-pic {
  width: 380px;
}

.smart-health-status {
  width: 380px;
}
</style>
