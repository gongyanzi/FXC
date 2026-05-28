<template>
  <health-temp :change-asset="changeAsset">
    <div>
      <div class="top">
        <mechanicalCard class="flexx small" title="机械特性检测">
          <template slot="info">
            <AssetPic :asset="asset" :data="data" :showS="true" popover-label="机械健康度"/>
          </template>
        </mechanicalCard>
        <mechanicalCard class="flexx big" title="实时数据">
          <template slot="info">
            <infoList :analysisData="analysisData"></infoList>
          </template>
        </mechanicalCard>
      </div>
      <div class="midlle2">
        <mechanicalCard class="flexx middle" title="分闸曲线">
          <template slot="info">
            <lineChart v-if="chartDateOpen.xList && chartDateOpen.xList.length > 0" :chartDate="chartDateOpen"
                       :colors="colors"></lineChart>
          </template>
        </mechanicalCard>
        <mechanicalCard class="flexx middle" title="合闸曲线">
          <template slot="info">

            <lineChart v-if="chartDateClose.xList && chartDateClose.xList.length > 0" :chartDate="chartDateClose"
                       :colors="colors2"></lineChart>
          </template>
        </mechanicalCard>
      </div>
      <div class="buttom">
        <mechanicalCard class="flexx middle" title="机械特性检测与趋势">
          <template slot="info">
            <el-button-group class="mode-btn-group">
              <el-button v-for="(mode, index) in rangeList" :key="index" @click="changeModeDate(mode)"
                         :class="{ 'is-active': otherActive === mode }" class="data-mode" plain size="mini">
                {{ mode }}
              </el-button>
            </el-button-group>
            <lineChart v-if="chartDateButtom.xList && chartDateButtom.xList.length > 0" :chartDate="chartDateButtom"
                       :colors="colors3">
            </lineChart>

          </template>
        </mechanicalCard>
      </div>
    </div>
  </health-temp>

</template>

<script>
import api from "api"
import http from "http"
import AssetPic from "../components/health/assetPic"
import HealthTemp from "../components/health/healthTemp"
import infoList from "../components/health/infoList.vue"
import lineChart from "../components/health/lineChart.vue"
import mechanicalCard from "../components/health/mechanicalCard.vue"

export default {
  name: "mechanicalProperties",
  components: {
    HealthTemp,
    mechanicalCard,
    lineChart,
    AssetPic,
    infoList
  },
  provide() {
    return {
      domain: this.domain
    }
  },
  data() {
    return {
      chartDateClose: {},
      chartDateOpen: {},
      chartDateButtom: {},
      colors: [
        "#FAA13C", "#3584FF"
      ],
      colors2: [
        "#FF5050", "#3584FF"
      ],
      colors3: [
        "#38CCBA", "#3584FF"
      ],
      data: "",
      asset: {},
      analysisData: {},
      list: [
        "currentList",
        "travelList"
      ],
      rangeList: ["合闸", "分闸"],
      otherActive: "分闸",
      domain: {name: ""}
    }
  },
  mounted() {

  },
  methods: {
    getBaseChartData(currentUnit = "A", travelUnit = "mm") {
      return {
        xList: [],
        yList: [
          {
            type: "电流",
            unit: currentUnit,
            list: [1, 20, 30, 40]
          },
          {
            type: "行程",
            unit: travelUnit,
            list: [10, 20, 3, 40]
          }
        ],
        legends: [{name: "电流", unit: currentUnit}, {name: "行程", unit: travelUnit}]
      }
    },
    changeAsset(asset) {
      this.asset = asset
      this.domain.name = asset.domainName

      this.getCurveData()
      this.getSmartRealTimeData()
      this.getCurveData2()
      this.getSmarMechanicalCurve()
    },
    getSmartRealTimeData() {
      let obj = {
        actionTypeList: ["分闸", "合闸"],
        iedId: this.asset.electricBreakerCode
      }
      http(api.getSmartRealTimeData, obj)
        .then(res => {
          this.analysisData = res.analysisData
          this.data = this.analysisData["机械特性当前健康值"]
        })
    },
    getCurveData() {
      let obj = {
        actionType: "合闸",
        iedId: this.asset.electricBreakerCode
      }
      http(api.getSmartCurveData, obj)
        .then(res => {
          this.chartDateClose = this.getBaseChartData(res.currentUnit, res.travelUnit)
          this.chartDateClose.xList = res.xlist
          this.chartDateClose.yList[0].list = res.currentList
          this.chartDateClose.yList[1].list = res.travelList
        })
    },
    getCurveData2() {
      let obj = {
        actionType: "分闸",
        // actionTypeList: ['分闸', '合闸'],
        iedId: this.asset.electricBreakerCode
      }
      http(api.getSmartCurveData, obj)
        .then(res => {
          this.chartDateOpen = this.getBaseChartData(res.currentUnit, res.travelUnit)
          this.chartDateOpen.xList = res.xlist
          this.chartDateOpen.yList[0].list = res.currentList
          this.chartDateOpen.yList[1].list = res.travelList
        })
    },
    getSmarMechanicalCurve() {
      let obj = {
        actionType: this.otherActive,
        iedId: this.asset.electricBreakerCode
      }
      http(api.getSmarMechanicalCurve, obj)
        .then(res => {
          this.chartDateButtom = this.getBaseChartData()
          this.chartDateButtom.legends = []
          this.chartDateButtom.yList = []
          this.chartDateButtom.xList = []
          this.chartDateButtom.legends.push({name: "健康度", unit: "%"})
          this.chartDateButtom.legends.push({name: "操作次数", unit: "次"})
          this.chartDateButtom.yList[0] = {
            type: "健康度",
            unit: "%",
            list: res.healthList
          }
          this.chartDateButtom.yList[1] = {
            type: "操作次数",
            unit: "次",
            list: res.countList
          }
          this.chartDateButtom.xList = res.xlist
        })

    },
    changeModeDate(mode) {
      this.otherActive = mode
      this.getSmarMechanicalCurve()
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .title-mark {
  display: none;
}

/deep/ .health-content {
  padding: 0
}

.top {
  height: 350px;
  display: flex;
}

.midlle2 {
  height: 500px !important;
  display: flex;
}

.buttom {
  height: 500px;

  /deep/ .info {
    height: calc(100% - 40px);
  }
}

.flexx {
  border-bottom: 10px solid var(--backgroundWhole);
  padding: 20px;
  border-right: 10px solid var(--backgroundWhole);
  background: var(--background1stLvContainer) !important;
}

.small {
  flex: 0.3;
  width: 30%;
}

.big {
  flex: 0.7;
  width: 70%;
}

.middle {
  flex: 0.5;
  height: 100%;
}

/deep/ .health-popover {
  bottom: 20px !important;
  background: #fff !important;
}

/deep/ .asset-pic {
  margin: 5px auto auto !important;
  height: 280px !important;
}

.mode-btn-group {
  // float: right;
  position: relative;
  z-index: 100000;
  width: 100%;
  text-align: right;

}

.data-mode {
  color: #747A7F;
  border-radius: 3px !important;
  float: right;
  // width: 49% !important;
  // margin-left: 10px !important;

  &.is-active {
    color: var(--themeColor);
    background: var(--themeColorAlpha10Per) !important;
    border: 1px solid var(--themeColor);
  }
}
</style>
