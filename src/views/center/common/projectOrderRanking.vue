<template>
  <card-layout title="项目工单统计">
    <div class="more" slot="card-title" @click="moreModalVisible = true">
      更多<i class="el-icon-caret-right"/>
    </div>
    <div class="project-orders scrollCenter" v-if="top5?.length">
      <div v-for="(record, i) in top5" :key="i" class="order-record">
        <div class="bar-info">
          <span class="domain-name" @click="goToProjectOrderListPage(record?.projectId)">
            {{ record?.projectName }}
          </span>
          <span class="status-info overdue">
            <span class="label">逾期</span>
            <span class="value">{{ record?.beOverdue }}</span>
          </span>
          <span class="status-info unhandle">
            <span class="label">未解决</span>
            <span class="value">{{ record?.incomplete }}</span>
          </span>
          <!-- <span class="status-info rate">
            <span class="label">完成率</span>
            <span class="value">{{ record.completeRate }}%</span>
          </span> -->
        </div>
        <el-progress :percentage="record.completeRate" :show-text="false" :stroke-width="4" color="#00EEE3"/>
      </div>
    </div>
    <div v-else class="nodata">暂无数据</div>

    <center-modal :page-no="pageNo" :page-size="pageSize" :table-list="tableList" :total="total"
                  :visible="moreModalVisible" @tableSortChange="handleSortChange"
                  has-pagination has-table title="工单统计" @close="moreModalVisible = false"
                  @changePage="handleCurrentChange" @changeSize="handleSizeChange">

      <el-input slot="filter-slot" v-model.trim="keywords" class="project-search" clearable placeholder="请输入项目名称"
                size="mini" suffix-icon="el-icon-search" maxlength="30"/>

      <template slot="table-items">
        <el-table-column :index="indexAdd" fixed label="序号" width="100" type="index"/>
        <el-table-column label="项目" prop="projectName">
          <span class="cell-project-name" slot-scope="{row}" @click="goToProjectOrderListPage(row?.projectId)">
            {{ row?.projectName}}
          </span>
        </el-table-column>
        <el-table-column label="逾期" prop="beOverdue" sortable/>
        <el-table-column label="未解决" prop="incomplete" sortable/>
        <!-- <el-table-column :formatter="formatTableRate" label="完成率" prop="completeRate" sortable/> -->
      </template>
    </center-modal>
  </card-layout>
</template>

<script>
import CardLayout from "./cardLayout"
import bus from "../../../components/common/bus"
import {Progress, TableColumn} from "element-ui"
import CenterModal from "./centerModal"
import api from "api"
import http from "http"
import {orderBy, round} from "lodash"
import routerMenu from "view/center/js/routerMenu"

export default {
  name: "projectOrderRanking",
  mixins: [routerMenu],
  components: {
    CardLayout,
    elProgress: Progress,
    CenterModal,
    elTableColumn: TableColumn
  },
  data() {
    return {
      top5: [],
      moreModalVisible: false,
      pageNo: 1,
      pageSize: 10,
      keywords: "",
      fullList: [],
      sort: {
        prop: "",
        order: ""
      }
    }
  },
  computed: {
    index() {
      return (this.pageNo - 1) * this.pageSize
    },
    total() {
      return this.fullList.length
    },
    tableList() {
      let fullList = [...(this.fullList || [])]
      if (this.keywords) {
        fullList = fullList.filter(({projectName}) => projectName?.includes(this.keywords))
      }
      if (this.sort.order) {
        fullList = orderBy(fullList, [this.sort.prop, this.sort.order === "ascending" ? "asc" : "desc"])
      }
      return fullList.slice(this.index, this.index + this.pageSize)
    }
  },
  mounted() {
    this.loadData(1)
    bus.$on("refreshCenterCardPer5Min", () => this.loadData(1))
  },
  methods: {
    handleSortChange({prop, order}) {
      this.pageNo = 1
      this.sort = {prop, order}
      console.log("this.sort", this.sort)
    },
    formatTableRate(row, column, cellValue) {
      return cellValue + "%"
    },
    loadData(type) {
      const params = {type}
      http(api.getRepairStatisticsByProject, params).then(res => {
        const records = res?.map(item => ({...item, completeRate: round(item.completionRatio * 100)})) || []
        if (type === 2) {
          this.fullList = records
        } else {
          this.top5 = records
        }
      })
    },
    indexAdd(index) {
      return index + 1 + this.index
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
    },
    goToProjectOrderListPage(projectId) {
      this.goJump({projectId}, {path: "/repairMag/repairList"})
    }
  },
  watch: {
    moreModalVisible() {
      this.keywords = ""
      if (this.moreModalVisible) {
        this.loadData(2)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.project-orders {
  width: 100%;
  height: 92%;
  display: flex;
  flex-direction: column;
  overflow-y: scroll;
  padding-left: 3%;
  padding-right: 8px;

  .order-record {
    margin-top: 16px;
    width: 100%;

    /deep/ .el-progress-bar__inner {
      background-image: linear-gradient(to right, #00EEE3, #00D8C3) !important;
    }

    /deep/ .el-progress-bar__outer {
      background-color: rgba(0, 255, 231, 0.2) !important;
    }

    .bar-info {
      margin-bottom: 8px;
      display: flex;
      flex-direction: row;
      text-align: left;
      align-items: flex-end;

      .domain-name {
        font-size: 14px;
        font-weight: 500;
        color: #fff;
        line-height: 14px;
        flex: 2.5 0;
        cursor: pointer;
      }

      .status-info {
        font-size: 12px;
        font-weight: 400;
        line-height: 12px;
        margin-left: 10px;
        text-align: left;

        &.rate {
          flex: 1.5 0;
          min-width: fit-content;

          .value {
            color: #fff;
          }
        }

        &.overdue {
          flex: 1.5 0;
        }

        &.unhandle {
          flex: 1.7 0;
        }

        .label {
          color: rgba(216, 240, 255, 0.6);
        }

        .value {
          color: #FE545B;
          margin-left: 4px;
        }
      }
    }
  }
}

.more {
  font-size: 12px;
  color: #FFFFFF;
  cursor: pointer;
  text-shadow: 0 0 5px #50e3c2;
  background: none !important;

  i {
    margin-left: 4px;
  }
}

.project-search {
  width: auto;
  line-height: 24px;
}

.cell-project-name {
  cursor: pointer;
}
</style>
