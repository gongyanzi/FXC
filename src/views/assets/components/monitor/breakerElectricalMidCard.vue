<template>
  <base-card-layout
    :title="showTitle"
    has-chart
    has-more
    :hasHistory="!isThdCard"
    @getClick="showHisChart"
  >
    <template slot="content">
      <el-table
        v-if="tableList.length"
        :class="[type]"
        :data="tableList"
        :header-cell-style="{ background: 'none', fontSize: '14px' }"
        :height="300"
        class="fixed-height"
        highlight-current-row
        row-class-name="table-row"
        row-key="breakerCode"
        style="width: 100%"
      >
        <el-table-column
          v-for="(column, index) in tHeader"
          :key="column.key"
          :label="column.label"
          :prop="column.key"
        >
          <template slot-scope="scope">
            <template v-if="isObj(scope.row[column.key])">
              <div>
                <span class="column-label">
                  <span
                    v-if="tHeader.length == 3 && !isTransformer"
                    class="name-ring"
                    :style="{ '--color': colors[scope.$index + 1] }"
                  >
                  </span>
                  <span
                    v-if="tHeader.length != 3 && !isTransformer"
                    class="name-ring"
                    :style="{ '--color': colors[scope.$index] }"
                  >
                  </span>
                  {{ $formatUiValue(scope.row[column.key].name) }}
                </span>
                <span class="column-value">
                  <!-- <br v-if="$formatUiValue(scope.row[column.key].name).length>2" /> -->
                  {{ $formatUiValue(scope.row[column.key].value) }}
                  {{
                    scope.row[column.key].unit
                      ? $formatUiValue(scope.row[column.key].unit)
                      : ""
                  }}
                </span>
              </div>
            </template>
            <span v-else class="column-value">
              <span
                v-if="index == 0 && !isTransformer"
                class="name-ring"
                :style="{ '--color': isNDW && $formatUiValue(scope.row[column.key]) == '总电能' ?
                '#D92B38' : colors[scope.$index] }"
              >
              </span>
              {{ $formatUiValue(scope.row[column.key]) }}
              {{ scope.row[column.key + "Unit"] ? $formatUiValue(scope.row[column.key + "Unit"]) : "" }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <empty v-else />
      <div
        v-if="isCurrentVoltageCard"
        :class="['num_' + frequencies.length]"
        class="frequencies"
      >
        <template v-for="frequency in frequencies">
          <!-- <span v-if="i !== 0" :key="'border' + i" class="fre-border" /> -->
          <div :key="frequency.label" class="frequency">
            <!-- <img :src="$loadImg(frequency.icon || '/icon/sys-frequency.png')" class="frequency-icon"/> -->
            <div class="fre-content">
              <span class="label">{{ frequency.label }}</span>
              <span class="value" :style="`color:${frequency.color}`">
                {{ $formatUiValue(frequency.value) }} Hz
              </span>
            </div>
          </div>
        </template>
      </div>
      <div
        v-if="isVoltageCard && isPSTZB"
        :class="['num_' + totalFrequency.length]"
        class="frequencies"
      >
        <template v-for="frequency in totalFrequency">
          <div :key="frequency.label" class="frequency">
            <div class="fre-content">
              <span class="label">{{ frequency.label }}</span>
              <span class="value" :style="`color:${frequency.color}`">
                {{ $formatUiValue(frequency.value) }} Hz
              </span>
            </div>
          </div>
        </template>
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import {Table, TableColumn} from "element-ui"
import {find, get, some} from "lodash"
import {mapGetters} from "vuex"
import bus from "../../../../components/common/bus"
import {EQUIPMENT_TYPE} from "../../../../utils/constants"
import {
  isCabinet,
  isDb,
  isDYDLQ,
  isMiddlePowerCircuit,
  isNdb,
  isNdm,
  isNdq,
  isNdw,
  isTransformer
} from "../../../../utils/breakers"
import Empty from "../../../common/empty"
import {CARD} from "../../utils/monitor"
import BaseCardLayout from "./baseCardLayout"

export default {
  name: "breakerElectricalMidCard",
  inject: ["domain", "historyActiveTab", "getWhitchChart"],
  props: {
    title: {
      type: String
    },
    activeTab: {
      type: String
    },
    type: {
      type: String
    },
    transformerData: {},
    realTimes: {}
  },
  components: {
    BaseCardLayout,
    elTable: Table,
    elTableColumn: TableColumn,
    Empty
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isNDW() {
      return isNdw(this.domain.type)
    },
    isCurrentVoltageCard() {
      return (
        this.type === CARD.CURRENT_VOLTAGE.i ||
        this.type === CARD.NDQ_VOLTAGE.i ||
        this.type === CARD.NDQ_LINE_VOLTAGE.i
      )
    },
    isVoltageCard() {
      return this.type === CARD.CURRENT_VOLTAGE.i
    },
    isThdCard() {
      return this.type === CARD.THD.i
    },
    isTransformer() {
      return this.type == "transformerEleParams"
    },
    isTwoPowerNdq() {
      return this.domain.largeType === "NDQ3" || this.domain.largeType === "Q3C" || this.domain.largeType === "Q3D"
    },
    isThreePowerNdq() {
      return this.domain.largeType === "NDQ5"
    },
    hasLineVoltage() {
      return !!find(this.tHeader, ["key", "lineVoltage"])
    },
    isCabinet() {
      return isCabinet(this.domain.type)
    },
    isDb() {
      return isDb(this.domain.type)
    },
    isDYDLQ() {
      return isDYDLQ(this.domain.type)
    },
    isMiddlePowerCircuit(){
      return isMiddlePowerCircuit(this.domain.type)
    },
    isNdq() {
      return isNdq(this.domain.type)
    },
    isPSTZB(){
      return this.domain.type == EQUIPMENT_TYPE.ZHJDBHQ.type
    },
    frequencies() {
      if (this.isTwoPowerNdq && (this.type === CARD.NDQ_VOLTAGE.i || this.type === "currentVoltage")) {
        return [
          {label: "常用电源频率", value: this.frequency},
          {
            label: "备用电源频率",
            value: this.frequencyLineVoltageA
          }
        ]
      } else if (this.isThreePowerNdq && this.type === CARD.NDQ_VOLTAGE.i) {
        return [
          {label: "S1电源频率", value: this.frequency},
          {
            label: "S2电源频率",
            value: this.frequencyLineVoltageA
          },
          {label: "S3电源频率", value: this.frequencyLineVoltageA}
        ]
        //  else if (isNdw(this.domain.type) || isDb(this.domain.type)) {
        //   return [{label: "系统频率", value: this.frequency}]
        // }
      } else if (
        isNdm(this.domain.type) ||
        isNdb(this.domain.type) ||
        isNdw(this.domain.type) ||
        isCabinet(this.domain.type) || isMiddlePowerCircuit ||
        this.isPSTZB
      ) {
        const labelA = this.hasLineVoltage ? "A相/AB线电压频率" : "A相电压频率"
        const labelB = this.hasLineVoltage ? "B相/BC线电压频率" : "B相电压频率"
        const labelC = this.hasLineVoltage ? "C相/CA线电压频率" : "C相电压频率"
        return [
          {
            label: labelA,
            icon: "/icon/monitor-frequency-a.png",
            value: this.frequencyLineVoltageA,
            color: this.colors[1]
          },
          {
            label: labelB,
            icon: "/icon/monitor-frequency-b.png",
            value: this.frequencyLineVoltageB,
            color: this.colors[2]
          },
          {
            label: labelC,
            icon: "/icon/monitor-frequency-c.png",
            value: this.frequencyLineVoltageC,
            color: this.colors[3]
          }
        ]
      } else if (this.isCabinet) {
        // return [{label: "频率", value: this.frequency}]
      }
      return []
    },
    totalFrequency() {
      const labelA = "系统频率"
      return [
        {
          label: labelA,
          icon: "/icon/monitor-frequency-a.png",
          value: this.commonPowerFrequency,
          color: this.colors[1]
        }
      ]
    }
  },
  data() {
    return {
      showTitle: this.title,
      tableList: [],
      frequency: "",
      frequencyLineVoltageA: "",
      frequencyLineVoltageB: "",
      frequencyLineVoltageC: "",
      commonPowerFrequency: "",
      tHeader: [],
      colors: ["#A3B8CC", "#F2A230", "#00D8C3", "#D92B38", "#5252cc"]
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.loadData()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  watch: {
    transformerData: {
      immediate: true,
      handler() {
        if (isTransformer(this.domain.type)) {
          this.handleTableData(this.transformerData, "header", "list")
        }
      }
    },
    realTimes: {
      immediate: true,
      handler() {
        this.searchPdg()
      }
    }
  },
  methods: {
    showHisChart() {
      switch (this.type) {
        case "currentVoltage":
          this.getWhitchChart(0)
          break
        case "power":
          this.getWhitchChart(1)
          break
        case "electricEnergy":
          this.getWhitchChart(0)
          break
        case "transformerEleParams":
          this.getWhitchChart(0)
          break
        default:
          break
      }
    },
    refresh() {
      this.loadData()
    },
    isObj(value) {
      return typeof value === "object" && value !== null
    },
    resetData() {
      this.tableList = []
      this.tHeader = []
      this.frequency = ""
      this.frequencyLineVoltageA = ""
      this.frequencyLineVoltageB = ""
      this.frequencyLineVoltageC = ""
    },
    searchPdg() {
      // 如果是谐波畸变率
      if (this.isThdCard) {
        const list = this.realTimes.harmonic?.list
        const isHasBalance = some(list, "name", (item) => {
          item.name == "不平衡度"
        })
        this.showTitle = isHasBalance && list?.length == 1 ? "不平衡度" :
          isHasBalance ? "谐波畸变率与不平衡度" : "谐波畸变率"
        this.realTimes?.harmonic
          ? this.handleTableData(this.realTimes.harmonic, "header", "list")
          : ""
      } else if (this.type === CARD.POWER.i) {
        this.realTimes?.power
          ? this.handleTableData(this.realTimes.power, "header", "list")
          : ""
      } else if (this.type === CARD.CURRENT_VOLTAGE.i) {
        this.realTimes?.valtage
          ? this.handleTableData(this.realTimes?.valtage, "header", "list")
          : ""
      } else if (this.type === CARD.ELECTRIC_ENERGY.i) {
        this.realTimes?.energy
          ? this.handleTableData(this.realTimes.energy, "header", "list")
          : ""
      }
    },
    loadData() {
      if (this.isCabinet || this.isNdq || this.isDb || this.isMiddlePowerCircuit || this.isPSTZB || this.isDYDLQ 
      || isNdm(this.domain.type) || isNdb(this.domain.type) || isNdw(this.domain.type)) {
        this.searchPdg()
      }
    },
    handleTableData(data, headerKey = "header", listKey = "list") {
      this.tableList = get(data, listKey) || []
      const header = get(data, headerKey) || {}
      this.tHeader = Object.keys(header).map((key) => ({
        key,
        label: header[key]
      }))
      this.frequency = data?.frequency ?? data?.commonPowerFrequency
      this.frequencyLineVoltageA = data?.frequencyLineVoltageA ?? data?.standbyPowerFrequency
      this.frequencyLineVoltageB = data?.frequencyLineVoltageB
      this.frequencyLineVoltageC = data?.frequencyLineVoltageC
      this.commonPowerFrequency = data?.commonPowerFrequency
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-table {
  margin-top: 10px;
  flex: unset;
  border: none !important;

  .el-table__header{
    &-wrapper{
      background: var(--background2ndLvContainer);
    }
    background: var(--background2ndLvContainer);
  }

  thead tr {
    background: var(--background1stLvContainer) !important;
  }

  .el-table__body td {
    padding: 1rem 0 !important;
  }

  &.currentVoltage {
    flex: unset;
  }
}

.column-label {
  margin-right: 5px;
}
.name-ring {
  display: inline-block;
  width: 6px;
  height: 6px;
  border: 2px solid var(--color);
  border-radius: 50%;
}

.frequencies {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.6rem;

  &.num_2 {
    justify-content: flex-start;

    .fre-border {
      margin: 0 30px;
    }
  }
}

.fre-border {
  background-color: var(--border);
  height: 24px;
  width: 2px;
  margin: auto 12px;
}

.frequency {
  font-size: 13px;
  display: flex;
  flex-direction: row;
  align-items: start;
  color: var(--fontColorTitle);
  flex: 1;

  .fre-content {
    display: flex;
    flex-direction: column;
    margin-left: 6px;
  }

  img {
    width: 16px;
    height: 16px;
    object-fit: contain;
    margin-top: 2px;
  }

  .label {
    color: var(--fontColorRegular);
    margin-bottom: 2px;
  }
}

.name,
.column-label {
  color: var(--fontColorRegular);
  font-size: 13px;
}
.column-name {
  color: var(--fontColorTitle);
  font-size: 13px;
}
.column-value {
  font-size: 13px;
}

.empty {
  flex: 1;
}

.card-layout /deep/ .el-table {
  th.el-table__cell {
    color: var(--fontColorRegular) !important;
    background: var(--background2ndLvContainer) !important;
    font-weight: 600 !important;
  }
}
</style>
