<template>
  <div class="box">
    <el-table v-if="tableList.length" :class="[type]" :data="tableList"
              :header-cell-style="{ background: 'none', fontSize: '14px' }" :height="300" class="fixed-height"
              highlight-current-row row-class-name="table-row" row-key="breakerCode" style="width: 100%">
      <el-table-column v-for="(column, index) in tHeader" :key="column.key" :label="column.label" :prop="column.key">
        <template slot-scope="scope">
          <template v-if="isObj(scope.row[column.key])">
            <div>
              <span class="column-label">
                <span v-if="tHeader.length == 3 && !isTransformer" class="name-ring"
                      :style="{ '--color': colors[scope.$index + 1] }"></span>
                <span v-if="tHeader.length != 3 && !isTransformer" class="name-ring"
                      :style="{ '--color': colors[scope.$index] }"></span>
                {{ $formatUiValue(scope.row[column.key].name) }}
              </span>
              <span class="column-value">
                {{ $formatUiValue(scope.row[column.key].value) }}
                {{ scope.row[column.key].unit ? $formatUiValue(scope.row[column.key].unit) : '' }}
              </span>
            </div>
          </template>
          <span v-else :class="[column.key]">
            <span v-if="index == 0 && !isTransformer" class="name-ring"
                  :style="{ '--color': colors[scope.$index] }"></span>
            {{ $formatUiValue(scope.row[column.key]) }}
          </span>
        </template>
      </el-table-column>
    </el-table>

    <empty class="empty" v-else/>
    <div v-if="isCurrentVoltageCard" :class="['num_' + frequencies.length]" class="frequencies">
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
  </div>
</template>

<script>
import {Table, TableColumn} from "element-ui"
import {find, get} from "lodash"
import {mapGetters} from "vuex"
import {isCabinet, isDb, isDYDLQ, isNdb, isNdm, isNdw, isTransformer} from "../../../../utils/breakers"
import Empty from "../../../common/empty"
import {CARD} from "../../utils/monitor"

export default {
  name: "transformerElectricalMidCard",
  inject: ["domain", "historyActiveTab", "getWhitchChart"],
  // provide() {
  //   return {
  //     showHisChart: () => this.showHisChart()
  //   }
  // },
  props: {
    title: {
      type: String
    },
    type: {
      type: String
    },
    transformerData: {}
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    Empty
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isCurrentVoltageCard() {
      return (
        this.type === CARD.CURRENT_VOLTAGE.i ||
          this.type === CARD.NDQ_VOLTAGE.i ||
          this.type === CARD.NDQ_LINE_VOLTAGE.i
      )
    },
    isThdCard() {
      return this.type === CARD.THD.i
    },
    isTransformer() {
      return this.type == "transformerEleParams"
    },
    isTwoPowerNdq() {
      return this.domain.largeType === "NDQ3"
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
    frequencies() {
      if (this.isTwoPowerNdq && this.type === CARD.NDQ_VOLTAGE.i) {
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
      } else if (isNdw(this.domain.type) || isDb(this.domain.type) || isDYDLQ(this.domain.type)) {
        return [{label: "系统频率", value: this.frequency}]
      } else if (isNdm(this.domain.type) || isNdb(this.domain.type)) {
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
        return [{label: "频率", value: this.frequency}]
      }
      return []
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
      tHeader: [],
      colors: ["#A3B8CC", "#F2A230", "#00D8C3", "#D92B38", "#5252cc"]
    }
  },
  watch: {
    transformerData: {
      immediate: true,
      handler() {
        if (isTransformer(this.domain.type)) {
          this.handleTableData(this.transformerData, "header", "list")
        }
      }
    }
  },
  methods: {
    showHisChart() {
      console.log("其他点击了历史曲线", this.type)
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
    handleTableData(data, headerKey = "header", listKey = "list") {
      this.tableList = get(data, listKey) || []
      const header = get(data, headerKey) || {}
      this.tHeader = Object.keys(header).map((key) => ({
        key,
        label: header[key]
      }))
      this.frequency = data.frequency
      this.frequencyLineVoltageA = data.frequencyLineVoltageA
      this.frequencyLineVoltageB = data.frequencyLineVoltageB
      this.frequencyLineVoltageC = data.frequencyLineVoltageC
    }
  }
}
</script>

<style lang="less" scoped>
.box{
  display: flex;
  flex-direction: column;
}
/deep/ .el-table {
  // margin-top: 8px;
  flex: unset;
  // border: none !important;
  .el-table__header{
    &-wrapper{
      background: var(--background2ndLvContainer);
    }
    background: var(--background2ndLvContainer);
  }
  thead tr {
    background: var(--border) !important;
  }
  .th{
    
  }
  .el-table__body td {
    padding: 0.3rem 0 !important;
  }

  &.currentVoltage {
    flex: unset;
  }
}

.column-label {
  margin-right: 16px;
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
  margin-top: 1.8rem;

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
  font-size: 14px;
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
}

.column-name {
  color: var(--fontColorTitle);
}

.empty {
  flex: 1;
  height: 100%;
}

/deep/ .el-table {
  th.el-table__cell {
    height: 46px !important;
    line-height: 46px !important;
    background: var(--background2ndLvContainer) !important;
    &.gutter{
      width: 0!important;
    }
  }
}
</style>
