<template>
  <center-modal :page-no="pageNo" :page-size="pageSize" :table-list="tableList" :total="total" :visible="visible"
                :default-sort="defaultSort" has-table title="能耗同环比分析" @changePage="handleCurrentChange"
                @changeSize="handleSizeChange" @close="close">
    <div slot="filter-slot" class="filters-content">
      <energyChoose class="energy-types" :energyTypes="energyTypes" :energyType.sync="filter.energyType"></energyChoose>
      <span class="border"/>

      <el-date-picker v-model="filter.time" :append-to-body="false" :clearable="false" format="yyyy-MM"
                      placeholder="选择月"
                      popper-class="center-page-picker" size="mini" type="month" value-format="yyyy-MM"/>
      <el-input v-model="projectName" clearable placeholder="项目名称" size="mini" suffix-icon="el-icon-search"
                maxlength="30"/>

    </div>
    <template slot="table-items">
      <el-table-column fixed label="序号" type="index" width="90px"/>
      <el-table-column label="项目名称" prop="projectName"/>
      <el-table-column :label="energyColName" prop="energy" width="220px">
        <span slot-scope="{row}">{{ $formatUiValue(row?.energy) }}</span>
      </el-table-column>
      <el-table-column label="环比" prop="circleCombine" sortable width="150px" class-name="compare-col"
                       :sort-method="(a, b) => sortMethod(a, b, 'circleCombine')">
        <template slot-scope="scope">
          <div class="compare-cell">
            <div class="arrow-wrapper">
              <img :src="getCompareIcon(scope.row.circleCombine)"/>
            </div>
            <span>{{ formatCompareValue(scope.row.circleCombine) }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="同比" prop="sameCombine" sortable width="150px" class-name="compare-col">
        <template slot-scope="scope">
          <div class="compare-cell">
            <div class="arrow-wrapper">
              <img :src="getCompareIcon(scope.row.sameCombine)"/>
            </div>
            <span>{{ formatCompareValue(scope.row.sameCombine) }}</span>
          </div>
        </template>
      </el-table-column>
    </template>
  </center-modal>
</template>
<script>
import {DatePicker, TableColumn} from "element-ui"
import {replace} from "lodash"
import {mapGetters} from "vuex"
import CenterModal from "./centerModal"
import http from "http"
import api from "api"
import {ENERGY_NAME, ENERGY_UNIT} from "utils/constants"
import energyChoose from "view/center/common/energyChoose.vue"

export default {
  name: "energyCompareModal",
  components: {
    energyChoose,
    CenterModal,
    elTableColumn: TableColumn,
    elDatePicker: DatePicker
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    defaultSort() {
      return {prop: this.compare, order: "descending"}
    },
    isElectric() {
      return this.filter?.energyType === "electric"
    },
    energyColName() {
      return `${this.filter.time}用${ENERGY_NAME[this.filter.energyType]}量（${ENERGY_UNIT[this.filter.energyType]}）`
    }
  },
  props: {
    visible: Boolean,
    date: String,
    compare: String,
    energyTypes: Array,
    energyType: String
  },
  data() {
    return {
      index: 0,
      pageNo: 1,
      pageSize: 10,
      total: 100,
      projectName: "",
      filter: {
        time: "",
        energyType: "electric"
      },
      tableList: []
    }
  },
  methods: {
    getCompareIcon(value) {
      const num = replace(value, ",", "")
      if (num > 0) {
        return this.$loadImg("/center/red-arrow-up.svg")
      } else if (num < 0) {
        return this.$loadImg("/center/green-arrow-down.svg")
      }
    },
    sortMethod(a, b, prop) {
      return Number(replace(a?.[prop], ",", "")) - Number(replace(b?.[prop], ",", ""))
    },
    formatCompareValue(value) {
      const formatted = this.$formatUiValue(value)
      return formatted === "--" ? formatted : (formatted + "%")
    },
    close() {
      this.$emit("close")
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
      this.loadData()
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
      this.loadData()
    },
    loadData() {
      if (this.visible && this.isElectric) {
        const {filter, projectName} = this
        http(api.groupHomCompareModal, {...filter, projectName})
          .then(res => {
            this.tableList = res
          })
      } else {
        this.tableList = []
      }
    }
  },
  mounted() {
    this.filter.time = this.date
  },
  watch: {
    visible() {
      if (this.visible) {
        this.filter.time = this.date
        // this.filter.compareType = this.compare
        this.filter.energyType = this.energyType
      } else {
        this.filter.time = ""
      }
    },
    filter: {
      handler() {
        this.pageNo = 1
        this.loadData()
      },
      deep: true
    },
    projectName() {
      // this.pageNo = 1
      this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
.filters-content {
  display: flex;
  align-items: center;
  height: fit-content;
  line-height: 24px;

  .border {
    width: 1px;
    height: 16px;
    background: #979797;
    margin: 0 20px;
  }

  .el-date-editor {
    width: 150px;
    flex-shrink: 0;
    margin-right: 20px;

    /deep/ input {
      height: 28px !important;
      padding-right: 10px;
      text-align: start;
      padding-left: 30px;
    }
  }

  /deep/ .el-radio-group {
    display: flex;
    margin-right: 20px;

    .el-radio__inner {
      border: 1px solid #829099;
    }

    .el-radio__input.is-checked {
      .el-radio__inner {
        background: transparent !important;
        border: 1px solid #55DFCF !important;

        &::after {
          background: #55DFCF !important;
        }
      }
    }
  }
}

.energy-types {
  line-height: 22px;
  text-align: end;
  margin: 0 20px 0 0 !important;

  .energy-type {
    height: 22px;
    line-height: 22px;
    font-size: 14px;
    padding: 0 11px;
    color: #829099;
    cursor: pointer;
    margin: 0 5px;
    text-shadow: 0px 2px 20px #00FFCE;
    display: flex;
    align-items: center;
    flex-shrink: 0;

    img {
      width: 12px;
      object-fit: contain;
      margin-right: 6px;
    }

    &:hover, &.is-active {
      color: #fff;
      background: rgba(0, 255, 230, 0.14);
      border-radius: 3px;
      border: 1px solid #00FFE6;
    }
  }
}

.compare-cell {
  display: flex;
  align-items: center;

  .arrow-wrapper {
    width: 16px;
    margin-right: 2px;
    display: flex;
    align-items: baseline;
    margin-bottom: 2px;
  }
}

/deep/ th.compare-col {
  .cell {
    padding-left: 28px;
  }
}
</style>
