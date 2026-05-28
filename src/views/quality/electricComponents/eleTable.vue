<template>
  <div class="lectric-content">
    <electric-table-tem v-if="monitorType == '0'" :monitorType="monitorType" :tableKey="'1'"
      :showTableSummary="false" @getPdfActive="getPdfActive">
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="状态" width="120" prop="status" sortable>
          <template slot-scope="scope">
            <svg-icon v-if="scope.row.status == 0" icon-class="qualified" class-name="stautsBtnNormal"></svg-icon>
            <img v-else class="stautsBtn" :src="$loadImg('/electric/unqualified.png')" alt="">
            <!-- <img v-if="scope.row.status == 0" class="stautsBtn" :src="$loadImg('/electric/qualified.png')"/> -->
          </template>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="监测回路" prop="hlName"
          width="160">
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column v-if="pdfActive == ''" label-class-name="border-title" label="所在区域" prop="domainName"
          width="120">
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="电压偏差">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="deviation" class-name="icon"/>
              <span>电压偏差</span>
            </section>
          </template>
          <el-table-column label-class-name="border-title" label="A相" prop="mismatchVoltageA"
            width="120">
          </el-table-column>
          <el-table-column label-class-name="border-title" label="B相" prop="mismatchVoltageB"
            width="120">
          </el-table-column>
          <el-table-column label-class-name="border-title" label="C相" prop="mismatchVoltageC"
            width="120">
          </el-table-column>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" prop="three" width="175">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="three" class-name="icon"/>
              <span>电压三相不平衡(%)</span>
            </section>
          </template>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" prop="frequency" width="175">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="frequency" class-name="icon"/>
              <span>频率偏差(Hz)</span>
            </section>
          </template>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="allHarmonic" class-name="icon"/>
              <span>电压总谐波</span>
            </section>
          </template>
          <el-table-column label-class-name="border-title" label="A相" prop="voltageWaveA"
                           width="120"></el-table-column>
          <el-table-column label-class-name="border-title" label="B相" prop="voltageWaveB"
                           width="120"></el-table-column>
          <el-table-column label-class-name="border-title" label="C相" prop="voltageWaveC"
                           width="120"></el-table-column>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" width="120">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="decline" class-name="icon"/>
              <span>电压暂降</span>
            </section>
          </template>
          <template slot-scope="scope">
            {{ scope.row.status == 0 ? "合格" : "不合格" }}
          </template>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" width="130">
          <template slot="header">
            <section class="header-them">
              <svg-icon icon-class="interrupt" class-name="icon"/>
              <span>电压短时中断</span>
            </section>
          </template>
          <template slot-scope="scope">
            {{ scope.row.status == 0 ? "合格" : "不合格" }}
          </template>
        </el-table-column>
      </template>
      <template slot="itemBtn">
        <el-table-column width="80" label-class-name="year-title" header-align="center" align="center"
                         fixed="right">
          <template slot="header">
            <section class="header-them">
              <span>操作</span>
            </section>
          </template>
          <template slot-scope="scope">
            <div class="operation-col">
              <el-button class="operation" size="medium" type="text" @click="getDetail(scope.row)">详情</el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </electric-table-tem>
    <electric-table-tem v-else :monitorType="monitorType" :showTableSummary="false"
      :tableKey="'2'">
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" type="index" label="序号" min-width="90"></el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="发生时间" prop="eventTime"
          min-width="180">
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="设备名称" prop="breakerName"
          min-width="180">
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="区域" prop="domainPath" min-width="230"
          show-overflow-tooltip>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="动作类型" prop="actionType" min-width="100">
          <template slot-scope="scope">
            {{ scope.row.actionType == 0 ? '动作开始' : '动作结束' }}
          </template>
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="报警类型" prop="eventType"
          min-width="100">
        </el-table-column>
      </template>
      <template slot="tableItems">
        <el-table-column label-class-name="border-title" label="报警信息" prop="pointInfo"
          min-width="100">
        </el-table-column>
      </template>
      <template slot="itemBtn">
        <el-table-column label-class-name="border-title" header-align="center" align="center" fixed="right">
          <template slot="header">
            <section class="header-them">
              <span>操作</span>
            </section>
          </template>
          <template slot-scope="scope">
            <div class="operation-col">
              <el-button class="operation" size="medium" type="text" @click="getDetail(scope.row)">详情</el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </electric-table-tem>
    <iwDrawer :modal="false" :visible.sync="isShowDetail" title="" size="1200px"
      :class="monitorType == '1' ? 'notHeader' : ''">
      <template slot="header">
        <div v-if="monitorType == '0'" class="detail_head">
          <div class="title">{{ detailRow.hlName }}</div>
          <el-tabs v-model="detailType" class="tabs">
            <el-tab-pane label="实时数据" name="0"></el-tab-pane>
            <el-tab-pane label="参数曲线" name="1"></el-tab-pane>
          </el-tabs>
        </div>
        <div v-else>
          <div class="event_head">
            <div class="icon">
              <svg-icon icon-class="eventHeadIcon" class-name="img-icon"></svg-icon>
              <!-- <img :src="$loadImg('/electric/eventHeadIcon.png')"/> -->
            </div>
            <div class="titleBox">
              <div class="title">报警详情</div>
              <div class="subtitle">发生时间 <span>{{ detailRow.createTime }}</span></div>
            </div>
          </div>
        </div>
      </template>
      <electricDetail v-if="isShowDetail" :detailType="detailType" :monitorType="monitorType"
        :detailRow="detailRow">
      </electricDetail>
    </iwDrawer>
  </div>
</template>

<script>

import {TableColumn, TabPane, Tabs} from "element-ui"
import iwDrawer from "components/iw/iwDrawer.vue"
import electricDetail from "./electricDetail.vue"
import electricTableTem from "./electricTableTem.vue"

export default {
  name: "analysisTable",
  components: {
    elTableColumn: TableColumn,
    elTabs: Tabs,
    elTabPane: TabPane,
    electricTableTem,
    iwDrawer,
    electricDetail
  },
  props: {
    powerParamType: String
  },
  data() {
    return {
      monitorType: "0",
      isShowDetail: false,
      detailType: "0",
      detailRow: {},
      pdfActive: ""
    }
  },
  watch: {
    isShowDetail(newVal){
      if(!newVal){
        this.detailType = "0"
      }
    }
  },
  methods: {
    getPdfActive(pdfActive){
      this.pdfActive = pdfActive
    },
    // 切换 实时监测(0) 事件记录(1)
    changeMonitorType(name) {
      this.monitorType = name
    },
    // 详情 实时监测(0) 事件记录(1)
    getDetail(row) {
      this.detailRow = row
      this.isShowDetail = true
    }
  }
}
</script>

<style lang="less" scoped>
.lectric-content {
  width: 100%;
  height: 100%;
  display: flex;
}

.operation-col{
  width: 100%;
}

.notHeader /deep/ .el-drawer__header {
  height: 104px;
}

/deep/ .el-drawer__body {
  .iw-drawer-body {
    padding-top: 0;
  }
}

.stautsBtn {
  width: auto;
  height: 28px;
}
.stautsBtnNormal{
  width: 48px;
  height: 28px;
}

.header-them {
  display: flex;
  align-items: center;

  .icon {
    width: 16px;
    height: 16px;
    margin: 4px 4px 0 0;
  }
}

.header-them:nth-child(1) {
  justify-content: center;
}

.header-them:nth-last-child(1) {
  justify-content: center;
}

.detail_head {
  width: 100%;
  height: 65px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .title {
    font-size: 18px;
    color: var(--fontColorTitle);
    font-weight: bold;
  }

  .tabs {
    /deep/ .el-tabs__header {
      margin-bottom: 8px;
    }

    /deep/ .el-tabs__nav-wrap:after {
      background: none;
      height: 0;
    }

    /deep/ .el-tabs__item {
      width: 96px;
      height: 30px;
      border: 1px solid transparent;
      border-radius: 8px;
      line-height: 28px;
      font-size: 16px;
      text-align: center;
      padding: 0 !important;
      margin: 8px 0 0 4px;
      color: var(--fontColorRegular) !important;
    }

    /deep/ .el-tabs__item:hover {
      color: var(--themeColor) !important;
      background: var(--themeColorAlpha10Per) !important;
      border-color: var(--themeColorAlpha10Per);
    }

    /deep/ .el-tabs__item.is-active {
      color: var(--themeColor) !important;
      background: var(--themeColorAlpha10Per) !important;
      border-color: var(--themeColorAlpha10Per);
    }

    /deep/ .el-tabs__active-bar {
      display: none;
    }
  }
}

.event_head {
  width: 100%;
  height: 104px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .icon {
    width: 56px;
    height: 56px;
    background: var(--themeColorAlpha10Per);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;

    .img-icon {
      width: 32px;
      height: 32px;
    }
  }

  .titleBox {
    flex: 1;
    height: 56px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .title {
      color: var(--fontColorTitle);
      font-size: 24px;
      font-weight: bold;
    }

    .subtitle {
      color: var(--fontColorSecondary);
      font-size: 16px;

      span {
        color: var(--fontColorRegular);
        margin-left: 8px;
      }
    }
  }
}
</style>
