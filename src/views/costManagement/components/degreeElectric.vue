<template>
  <div class="degreeElectric">
    <iw-tree-collapse class="assets-tree">
      <assetsTree ref="assetsTree" showTopChecked class="searchTree" :data="sysdomainList" :defaultExpandAll="true"
                  :checkStrictly="true" :default-check-keys="defaultCheckList" :showCheckbox="true"
                  @getCheckeds="handleCheckChange"/>
    </iw-tree-collapse>
    <div class="degreeElectric-right">
      <div class="degreeElectric-right-top" ref="dianduFeeTrend">
        <title-card :titles="'电度电费'" class="top-title" :amplify="false" @onDownload="onDownloadChart"/>
        <div class="tips" v-if="showTips">
          <svg-icon icon-class="basicElectricleafs" class-name="leafIcon"/>
          <div class="tips_text">
            <span class="tips_text1">移峰填谷建议：</span>
            <span class="tips_text2">
              当前能源费用构成中，峰时段费用占比较高，将峰时段的10%能耗移至谷时段，每年预计可减少
              <span class="tips_text3">8,353</span>
                元
            </span>
          </div>
        </div>
        <div class="degreeElectric-right-top-content">
          <div class="degreeElectric-right-top-content-left">
            <div class="time-period-title">
              <div class="flex-normal">
                <span>时间段</span>
              </div>
              <div class="flex-spec">
                用电量(kW·h) | 占比
              </div>
              <div class="flex-mid">
                电价(元/kW·h)
              </div>
              <div class="flex-mid">
                电费(元)
              </div>
            </div>
            <template v-if="periodList.length > 0">
              <div class="time-period-list" v-for="(item, index) in periodList" :key="index">
                <div class="flex-normal">
                  <span class="list-name" :style="cssVar(item.periodType)">{{ item.periodTypeName[0] }}</span>
                </div>
                <div class="flex-spec flex-spec-ratio">
                  <iw-tooltip
                      :content="$formatUiValue(item.electricityFee.toString())"
                      placement="top-start">
                    <span class="progress-box-label">{{ $formatUiValue(item.powerConsumption) }}</span>
                  </iw-tooltip>
                  <div class="progress-box" style="color: #aff1eb;">
                    <el-progress :text-inside="true" color="#09D9C5" :text-color="textColor" define-back-color="#aff1eb"
                                 :stroke-width="18"
                                 :percentage="item.ratio"></el-progress>
                  </div>
                </div>
                <div class="flex-mid">
                  {{ $formatUiValue(item.electricityPrice) }}
                </div>
                <div class="flex-mid">
                  <iw-tooltip
                      :content="$formatUiValue(item.electricityFee.toString())"
                      placement="top-start">
                    <span class="progress-box-label">{{ $formatUiValue(item.electricityFee) }}</span>
                  </iw-tooltip>
                </div>
              </div>
            </template>
            <div class="nodata" v-else>暂无数据</div>
          </div>
          <div class="degreeElectric-right-top-content-right">
            <solid-bar-chart get-item-style-type v-if="hasData" :grid="grid" :dataZooms="true" :totalLineLabelRotate="1"
                             :showLabel="false" :showLabelHover="false" :chart-data="chartData" :colors="barColors"
                             :bar-width="15" class="charts1" :symbolSize="5"/>
            <div v-else class="nodata">暂无数据</div>
          </div>
        </div>
      </div>
      <div class="degreeElectric-right-bottom">
        <degree-electric-table :time-data="timeData" :filter-data="filterData"></degree-electric-table>
      </div>
    </div>
  </div>
</template>

<script>
import assetsTree from "view/common/tree/commonEquipmet/assetsTree.vue"
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"
import DegreeElectricTable from "view/costManagement/components/degreeElectricTable.vue"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import {isNull, map} from "lodash"
import TitleCard from "view/energyStatistics/components/energyCard.vue"
import {Progress} from "element-ui"
import SolidBarChart from "components/charts/stackSolidBarChart.vue"
import {screenshotDomToPng} from "utils/exports"
import {TOTAL_COLOR_MAP} from "../js/colorMap.js"
import IwTooltip from "components/iw/iwTooltip.vue"


export default {
  name: "degreeElectric",
  components: {
    IwTooltip,
    SolidBarChart,
    TitleCard,
    IwTreeCollapse,
    DegreeElectricTable,
    assetsTree,
    elProgress: Progress
  },
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    }
  },
  data() {
    return {
      showTips: false,
      sysdomainList: [],   // 系统域列表
      defaultCheckList: [], // 默认选中的列表,
      periodList: [],     // 时间段列表
      hasData: false,
      barColors: [],
      chartData: {
        xList: [],
        yList: []
      },
      textColor: document.documentElement.style.getPropertyValue("--background1stLvContainer"),
      grid: {
        bottom: "14%",
        left: "3%",
        right: 10,
        containLabel: true
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"])
  },
  mounted() {
    this.getTree()
  },
  watch: {
    getTheme() {
      console.log("触发了")
      this.drawData()
      this.textColor = document.documentElement.style.getPropertyValue("--background1stLvContainer")
    },
    filterData: {
      deep: true,
      handler(val) {
        this.periodList = []
        this.chartData = {}
        this.hasData = false
        if (val.domainList?.length > 0 && val.startTimeStr) {
          console.log("请求上面接口", val)
          this.getTimePeriod()
          this.drawData()
        }
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    getTimePeriod() {
      this.cancelRequest(api.getDegreeRatio.url)
      let params = {
        projectId: this.getStationCode,
        domainCodeList: this.filterData.domainList,
        time: this.filterData.startTimeStr
      }
      http(api.getDegreeRatio, params).then((res) => {
        this.periodList = res
      })
    },
    onDownloadChart() {
      let times = typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + " - " + this.timeData?.[1]
      let title = times + " " + this.getStationInfo.projectName + "电度电费图表"
      screenshotDomToPng(this.$refs.dianduFeeTrend, title, {scale: 1.5})
    },
    drawData() {
      this.cancelRequest(api.getDegreeBarChart.url)
      let params = {
        projectId: this.getStationCode,
        domainCodeList: this.filterData.domainList,
        time: this.filterData.startTimeStr
      }
      http(api.getDegreeBarChart, params).then((res) => {
        const yList = []
        const legends = []
        const barColorsList = []
        const yaxisData = res.yaxis
        const result = []
        yaxisData.forEach(item => {
          yList.push(item.data)
          legends.push(TOTAL_COLOR_MAP[item.type].nameLegend)
          barColorsList.push(TOTAL_COLOR_MAP[item.type].colorList)
          result.push(item.data.every(x => isNull(x)))
        })
        if (yList.length > 0) {
          result.every((x) => x == true) ? this.hasData = false : this.hasData = true
        } else {
          this.hasData = false
        }
        this.barColors = barColorsList
        this.chartData = {
          xList: res.xaxis,
          yList,
          legends,
          "totalName": "总电费",
          "unit": "元",
          "drawTotalLine": true,
          "drawTotalLineColor": this.getTheme == "white" ?
            document.documentElement.style.getPropertyValue("--lineBorder") :
            document.documentElement.style.getPropertyValue("--backgroundotherTransparent40"),
          "drawTotalTextColor": document.documentElement.style.getPropertyValue("--fontColorTitle"),
          "axisLine": {
            "show": true,
            "lineStyle": {
              "color": document.documentElement.style.getPropertyValue("--fontColorTitle")
            }
          },
          "legend": {
            "left": "center",
            "itemHeight": 12,
            "itemWidth": 14
          }
        }
      }).catch(() => {
        this.hasData = false
      })
    },
    cssVar(type) {
      return {
        "color": TOTAL_COLOR_MAP[type]["colorList"][2],
        "background": TOTAL_COLOR_MAP[type]["colorList"][0],
        "border-radius": "16px"
      }
    },
    getTree() {
      let params = {
        projectId: this.getStationCode,
        energyId: ""//this.filterData.energyId
      }
      http(api.getBaseTree, params).then((res) => {
        this.sysdomainList = res
        this.$refs.assetsTree.keywords = ""
        if (res.length == 0) {
          this.$emit("checkChange", [])
        }
        this.defaultCheckList = this.$refs.assetsTree.treeCheckStrictly ?
          this.getAllKeysNew(res) : this.getAllKeys(res) || []
        this.$emit("checkChange", this.defaultCheckList)
      })
    },
    getAllKeysNew(res) {
      const ids = this.flatten(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.cateDomainTreeVoList) ? this.flatten(item.cateDomainTreeVoList) : []
        )
      }, [])
    },
    getAllKeys(res) {
      const ids = this.flattenNew(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    flattenNew(arr, result = [], cateDomainTreeVoList) {
      for (let item of arr) {
        result.push(item)
        if (Array.isArray(item[cateDomainTreeVoList])) {
          for (let ite of item[cateDomainTreeVoList]) {
            result.push(ite)
          }
        }
      }
      return result
    },
    handleCheckChange(checkedKeys) {
      const domainCodeList = map(checkedKeys, "domainCode")
      this.$emit("checkChange", domainCodeList)
    }
  }
}
</script>


<style scoped lang="less">
.degreeElectric {
  width: 100%;
  height: calc(100% - 72px);
  display: flex;
  justify-content: space-between;
  overflow: hidden;

  &-left {
    width: 340px;
    height: 100%;
    background: var(--background1stLvContainer);
    border-radius: 8px;
    margin-right: 16px;
    border-top: 1px solid var(--border);
    border-right: 1px solid var(--border);
    overflow: hidden;

  }

  .assets-tree {
    width: 340px;
    box-sizing: border-box;
    height: 100%;
    flex-shrink: 0;
    margin-right: 16px;
    border-radius: 8px;
    border-top: 1px solid var(--border);
    border-right: 1px solid var(--border);

    .tree {
      border-right: 1px solid var(--border);
    }
  }

  &-right {
    flex: 1;
    margin: 0 16px 16px 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    overflow-y: scroll;
    border-radius: 8px;

    &::-webkit-scrollbar {
      display: none;
    }

    &-top {
      height: 374px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: var(--background1stLvContainer);
      margin-bottom: 16px;
      border-radius: 8px;
      flex-shrink: 0;
      padding: 16px;
      display: flex;
      flex-direction: column;

      &-content {
        display: flex;
        justify-content: space-between;
        flex: 1;
        overflow: hidden;

        &-left {
          width: 560px;
          background: var(--background2ndLvContainer);
          padding: 16px;
          border-radius: 8px;

          .time-period-title {
            display: flex;
            align-items: center;
            background: var(--backgroundWhole);
            padding: 8px;
            color: var(--fontColorSecondary);
            margin-bottom: 8px;
          }

          .time-period-list {
            display: flex;
            align-items: center;
            padding: 8px 8px 2px 8px;
            color: var(--fontColorTitle);
            font-size: 14px;
            width: 100%;

            & + .time-period-list {
              padding-top: 8px;
            }

            .list-name {
              width: 28px;
              height: 28px;
              display: flex;
              justify-content: center;
              align-items: center;
              margin-left: 5px;
            }
          }

          .flex-normal {
            flex: .1
          }

          .flex-spec {
            flex: .4;
          }

          .flex-mid {
            flex: .25;
          }

          .flex-spec-ratio {
            display: flex;
            align-items: center;
            justify-content: space-between;
            overflow: hidden;


            .progress-box-label {
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .progress-box {
              flex-shrink: 0;
              width: 100px;
              margin-left: 16px;
              margin-right: 40px;

              /deep/ .el-progress-bar__inner {
                text-align: left
              }
            }
          }

        }

        &-right {
          width: calc(100% - 560px);
          display: flex;
          flex-direction: column;

          .charts1 {
            width: 100%;
            //height: 270px;
            height: 100%;
            flex: 1;
          }
        }
      }
    }

    &-bottom {
      border-radius: 8px;
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 14px;
      color: var(--text-color);
      background: var(--background1stLvContainer);
      text-align: center;
      //height: calc(100% - 406px);
      border: 1px solid var(--border);
    }
  }
}

.tips {
  width: 100%;
  height: 48px;
  background: rgba(242, 162, 48, 0.1);
  border-radius: 8px;
  border: 1px solid #F2A230;
  padding: 8px 24px;
  line-height: 48px;
  display: flex;
  align-items: center;
  margin-bottom: 16px;

  .leafIcon {
    width: 32px;
    height: 32px;
  }

  .tips_text {
    color: #F2A230;

    .tips_text1 {
      font-size: 16px;
      font-weight: 500;
    }

    .tips_text2 {
      font-size: 14px;
      font-weight: 400;

      .tips_text3 {
        font-size: 18px;
        font-weight: 600;
      }
    }
  }
}

.nodata {
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--fontColorDisabled);
  font-size: 12px;
  width: 100%;
  height: 100%;
}
</style>
