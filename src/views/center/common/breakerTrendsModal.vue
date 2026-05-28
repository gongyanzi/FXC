<template>
  <center-modal :page-no="pageNo" :page-size="pageSize" :table-list="tableList" :total="total" :visible="visible"
                has-pagination has-table title="设备趋势" @cellClick="handleCellClick" @changePage="handleCurrentChange"
                @changeSize="handleSizeChange" @close="close">
    <div slot="filter-slot" class="filters-wrapper">
      <el-input v-model="keywords" class="project-name-input" placeholder="项目名称" size="mini"
                clearable suffix-icon="el-icon-search" maxlength="30"/>
      <!--      <el-date-picker v-model="date" :append-to-body="false" class="center-page" format="yyyy-MM-dd" placeholder="选择日期"-->
      <!--                      popper-class="center-page-picker" size="mini" type="date" value-format="yyyy-MM-dd"/>-->
      <div class="energy-types">
        <span v-for="type in options" :key="type.value"
              :class="{'is-active': selected === type.value}" class="energy-type"
              @click=" selected = type.value">
          {{ type.name }}
        </span>
      </div>
    </div>
    <template slot="table-items">
      <el-table-column fixed label="序号" type="index" width="80px">
        <template slot-scope="scope">
          <span :class="['index', scope.row.faultCount && 'fault', scope.row.warningCount && 'warning']">
            {{ indexAdd(scope.$index) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" prop="projectName"/>
      <el-table-column class-name="fault-column" label="故障" prop="faultCount"/>
      <el-table-column class-name="warning-column" label="预警" prop="warningCount"/>
    </template>
  </center-modal>
</template>

<script>
import CenterModal from "./centerModal"
import {TableColumn} from "element-ui"
import api from "api"
import http from "http"
import {find} from "lodash"
import {mapGetters, mapMutations} from "vuex"

export default {
  name: "breakerTrendsModal",
  components: {
    CenterModal,
    elTableColumn: TableColumn
  },
  props: {
    visible: Boolean,
    defaultDate: String,
    options: []
    // selected: String
  },
  data() {
    return {
      pageNo: 1,
      pageSize: 10,
      total: 0,
      keywords: "",
      tableList: [],
      date: "",
      selected: "1"

    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    index() {
      return (this.pageNo - 1) * this.pageSize
    }
  },
  methods: {
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    indexAdd(index) {
      return index + 1 + this.index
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
      if (!this.visible) {
        this.tableList = []
      } else {
        http(api.deviceTrendPage, {
          type: this.selected,
          pageNum: this.pageNo,
          pageSize: this.pageSize,
          projectName: this.keywords
        })
          .then(res => {
            const {records, total} = res || {}
            this.tableList = records || []
            this.total = total
          })
      }
    },
    handleCellClick({stationCode}, {property}) {
      if (property === "fault" || property === "warning") {
        this.setStationCode(stationCode)
        const station = find(this.getStations, ["stationCode", stationCode])
        this.setStationInfo(station)
        const activeName = Number(property === "warning")
        this.$router.push({path: "/faultMag", query: {activeName, from: this.date, to: this.date}})
      }
    }
  },
  watch: {
    visible() {
      if (this.visible) {
        this.date = this.defaultDate
      } else {
        this.date = ""
      }
    },
    keywords() {
      this.pageNo = 1
      this.loadData()
    },
    date() {
      this.pageNo = 1
      this.loadData()
    },
    selected() {
      this.pageNo = 1
      this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
.filters-wrapper {
  display: flex;

  .project-name-input {
    margin-right: 10px;
  }

  .energy-types {
    width: auto;
    flex-shrink: 0;
    .energy-type{
      cursor: pointer;
    }
    .energy-type:hover{
 color: #fff;
    }
    .is-active{
      color: #fff;
      background: rgba(0, 255, 230, 0.14);
      border-radius: 3px;
      border: 1px solid #00FFE6;
    }
  }
}

.index {
  color: #00FFE6;
  min-width: 28px;
  text-align: center;
  background-image: url("../../../assets/white/center/listiconCenter5.png");
  height: 29px;
  line-height: 29px;
  display: inline-block;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;

  &.warning {
    background-image: url("../../../assets/white/center/listiconCenter2.png");
    color: #EDDF31;
  }

  &.fault {
    background-image: url("../../../assets/white/center/listiconCenter1.png");
    color: #F72929;
  }
}

/deep/ .fault-column, /deep/ .warning-column {
  cursor: pointer;
}
</style>
