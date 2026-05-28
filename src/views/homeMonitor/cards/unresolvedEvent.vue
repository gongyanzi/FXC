<template>
  <card-layout title="最新10条未解除报警记录">
    <template slot="rightTitle">
      <p class="more" @click="goEventList">更多<i class="el-icon-arrow-right"></i></p>
    </template>
    <div class="situation_box_right" :class="resData.length > 0 ? 'hide_empty' :'show_empty'">
      <el-table :class="resData.length > 0 ? 'hide_empty' :'show_empty'"  >
        <el-table-column label="设备名称" width="150" />
        <el-table-column label="报警级别" width="100"/>
        <el-table-column label="报警原因"/>
        <el-table-column label="区域"/>
        <el-table-column  label="发生时间" width="180"/>
      </el-table>
      <vue-seamless-scroll style="overflow: hidden;" :data="resData" :class-option="defaultOption">
        <el-table :data="resData" v-if="resData.length > 0" :show-header="false" class="fixed-height" >
          <el-table-column prop="breakerName" label="设备名称" width="150" show-overflow-tooltip/>
          <el-table-column prop="levelDesc" label="报警级别" width="100">
            <template slot-scope="scope">
              <div v-if="scope.row.levelDesc === '高'" class="red">{{ scope.row.levelDesc }}</div>
              <div v-else-if="scope.row.levelDesc === '中'" class="origin">{{ scope.row.levelDesc }}</div>
              <div v-else-if="scope.row.levelDesc === '低'" class="blue">{{ scope.row.levelDesc }}</div>
              <div v-else>--</div>
            </template>
          </el-table-column>
          <el-table-column prop="alarmReason" label="报警原因" show-overflow-tooltip/>
          <el-table-column label="区域" prop="breakerPath">
            <template slot-scope="scope">
              <el-tooltip v-tipsDisplay placement="top">
                <div style="max-width:480px" v-html="scope.row.breakerPath" slot="content" ></div>
                <span class="overHiddlen">{{ scope.row.breakerPath }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="发生时间" width="180"/>
        </el-table>
      </vue-seamless-scroll>
    </div>
  </card-layout>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import vueSeamlessScroll from "vue-seamless-scroll"
import {Table, TableColumn} from "element-ui"
import cardLayout from "./cardLayout"
export default {
  name: "unresolvedEvent",
  components: {
    elTable: Table,
    elTableColumn: TableColumn, 
    vueSeamlessScroll,
    cardLayout
  },
  data() {
    return {
      resData: []
    }
  },
  mounted() {
    this.loadData()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    defaultOption () {
      return {
        step: .3, // 数值越大速度滚动越快
        limitMoveNum: this.resData.length, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        autoPlay: this.resData.length > 3 ? true : false
      }
    }
  },
  methods: {
    loadData() {
      http(api.eventList, {
        projectId: this.getStationCode, 
        eventStats: "0",
        pageNo: 1,
        pageSize: 10,
        sortingFields: [{field: "createTime", order: "desc"}]
      }).then(res => {
        this.resData = res.records || []
      })
    },
    goEventList() {
      this.$router.push("/faultMag")
    }
  }
}
</script>

<style scoped lang="less">
.red,.origin,.blue{
  font-size: 14px;
  width: 32px;
  height: 32px;
  line-height: 32px;
  border-radius: 32px;
  text-align: center;
  background: var(--errorAlpha10Per);
  color: var(--error);
  border: 1px solid var(--error);
}
.origin{
  background: var(--warnAlpha10Per);
  color: var(--warn);
  border: 1px solid var(--warn);
}
.blue{
  background: var(--blue10Per);
  color: var(--blue);
  border: 1px solid var(--blue);
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}

// ::v-deep .show_empty.el-table .el-table__empty-block {
//   display: block;
// }
::v-deep .hide_empty.el-table .el-table__empty-block {
  display: none;
}
::v-deep .el-table {
  background: none !important;
  border-bottom: 1px solid var(--border);

  .el-table__header-wrapper {
    background: linear-gradient( 180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 100%);
  }

  .el-table__body-wrapper,
  .el-table__empty-block,
  tr {
    background: none !important;
    border: none !important;
  }

  th {
    text-align: start;
    font-size: 14px !important;
    font-weight: normal !important;
    line-height: 12px !important;
    height: 20px !important;
    background: transparent !important;
    color: var(--fontColorSecondary) !important;
  }

  td {
    text-align: start;
    font-size: 14px !important;
    font-weight: 500;
    line-height: 50px;
    background: none !important;
  }
}
.hide_empty.situation_box_right {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
}
.show_empty.situation_box_right {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.more{
  cursor: pointer;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  font-size: 16px;
  color: var(--fontColorTitle);
}
.overHiddlen {
  cursor: pointer;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}
::v-deep .el-table__empty-text {
  padding-top: 76px;
  line-height: 50px !important;
}
::v-deep .el-table .el-table__header-wrapper {
  background: linear-gradient(180deg, var(--centerTableHeadStart) 0%, var(--centerTableHeadEnd) 100%) !important;
}
</style>
