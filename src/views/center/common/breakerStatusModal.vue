<template>
  <center-modal :page-no="pageNo" :page-size="pageSize" :table-list="fullList" :total="total" :visible="visible"
                has-pagination has-table title="设备状态" @cellClick="handleCellClick" @changePage="handleCurrentChange"
                @changeSize="handleSizeChange" @close="close">
    <div slot="filter-slot">
      <el-input v-model="keywords" placeholder="项目名称" size="mini" suffix-icon="el-icon-search" maxlength="30"/>
    </div>
    <template slot="table-items">
      <el-table-column fixed label="序号" type="index" width="80px">
        <template slot-scope="scope">
          <span :class="['index', scope.row?.faultNum && 'fault', scope.row?.warningNum && 'warning',
                scope.row?.onLineNum && 'online',scope.row?.offLineNum && 'offline']">
            {{ indexAdd(scope.$index) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" prop="projectName"/>
      <el-table-column label="故障" prop="faultNum"/>
      <el-table-column label="预警" prop="warningNum"/>
      <el-table-column label="离线" prop="offLineNum"/>
      <el-table-column label="在线" prop="onLineNum"/>
    </template>
  </center-modal>
</template>

<script>
import CenterModal from "./centerModal"
import {TableColumn} from "element-ui"
import api from "api"
import http from "http"
import {slice} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import routerMenu from "view/center/js/routerMenu"

export default {
  mixins: [routerMenu],
  name: "breakerStatusModal",
  components: {
    CenterModal,
    elTableColumn: TableColumn
  },
  props: {
    visible: Boolean,
    stationCodes: Array
  },
  data() {
    return {
      index: 0,
      pageNo: 1,
      pageSize: 10,
      keywords: "",
      fullList: [],
      total: 0
    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    tableList() {
      return slice(this.fullList, (this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize)
    }
  },
  methods: {
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    close() {
      this.$emit("close")
    },
    indexAdd(index) {
      return index + 1 + this.index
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
      http(api.queryBreakerStatusByCustomId, {
        projectName: this.keywords,
        pageSize: this.pageSize,
        pageNum: this.pageNo
      })
        .then(res => {
          this.fullList = res.records || []
          this.total = res.total
        })
    },
    handleCellClick(row) {
      this.goJump(row, {path: "/monitor/ele/structure", query: {showTree: true}})
      // const {stationCode} = row
      // this.setEntrance("status")
      // this.setStationCode(stationCode)
      // const station = find(this.getStations, ["stationCode", stationCode])
      // this.setStationInfo(station)
      // this.$router.push({path: "/monitor/ele/structure", query: {showTree: true}})
    }
  },
  watch: {
    visible() {
      this.keywords = ""
      if (this.visible) {
        this.loadData()
      }
    },
    keywords() {
      if (this.visible) {
        this.pageSize = 10
        this.pageNo = 1
        this.loadData()
      }
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .filters {
  justify-content: flex-end;
  line-height: 24px;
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

  &.offline {
    background-image: url("../../../assets/white/center/listiconCenter4.png");
    color: #86909C;
  }

  &.warning {
    background-image: url("../../../assets/white/center/listiconCenter2.png");
    color: #EDDF31;
  }

  &.fault {
    background-image: url("../../../assets/white/center/listiconCenter1.png");
    color: #F72929;
  }
}

/deep/ .cell {
  cursor: pointer;
}
/deep/.el-table th.el-table__cell{
  background: transparent !important;
}

</style>
