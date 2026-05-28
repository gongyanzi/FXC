<template>
  <base-card-layout :has-chart="true" :title="title">

    <div slot="header" class="filters">
      <el-tabs v-model="activeTab" class="tabs">
        <el-tab-pane v-for="(tab, i) in tabs" :key="i" :label="tab" :name="i + ''"/>
      </el-tabs>
      <el-select v-if="isTempTab" v-model="location" clearable filterable placeholder="请选择" size="small">
        <el-option v-for="(type, i) in locations" :key="i" :label="type" :value="type"/>
      </el-select>
    </div>

    <template slot="content">
      <el-table :data="tableList" :header-cell-style="{ background: '#F5F9FE', color: '#778CA2', fontSize: '14px' }"
                :height="300" class="fixed-height" highlight-current-row row-class-name="table-row"
                row-key="breakerCode"
                style="width: 100%">
        <el-table-column v-for="(col, i) in tableCols" :key="i" :formatter="formatTableItem" :label="col.label"
                         :prop="col.prop"/>
      </el-table>

    </template>

  </base-card-layout>
</template>

<script>
import api from "api"
import {Table, TableColumn, TabPane, Tabs} from "element-ui"
import http from "http"
import BaseCardLayout from "../monitor/baseCardLayout"

export default {
  name: "temperatureWarningCard",
  components: {
    BaseCardLayout,
    elTabs: Tabs,
    elTabPane: TabPane,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    asset: {}
  },
  data() {
    return {
      tabs: ["温度记录", "历史告警"],
      activeTab: 0,
      location: "母排",
      locations: ["母排", "上触臂", "下触臂", "电缆头"],
      tableList: []
    }
  },
  computed: {
    title() {
      return this.tabs[Number(this.activeTab)]
    },
    isTempTab() {
      return this.activeTab === "0"
    },
    tableCols() {
      return [
        {label: this.isTempTab ? "遥测点" : "告警类型", prop: "refKey"},
        {label: this.isTempTab ? "温度值（℃）" : "告警值", prop: "refValue"},
        {label: "时间", prop: "updateTime"}
      ]
    }
  },
  methods: {
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    loadData() {
      http(api.getHealthDiagnosisTempWarning, {
        flag: !Number(this.activeTab),
        breakerCode: this.asset.electricBreakerCode,
        location: this.location
      }).then(res => this.tableList = res || [])
    }
  },
  watch: {
    location() {
      this.loadData()
    },
    asset() {
      this.loadData()
    },
    activeTab() {
      this.loadData()
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .card-title-wrapper {
  .title {
    display: none;
  }
}

/deep/ .el-tabs {
  .el-tabs__header {
    margin-bottom: 10px;
  }

  .el-tabs__nav-wrap:after {
    background: none;
    height: 0;
  }

  .el-tabs__nav {
    padding-bottom: 10px;
  }

  .el-tabs__header {
    margin-bottom: 0;
  }

  .el-tabs__item {
    height: 20px;
    line-height: 20px;
  }

  .el-tabs__item {
    color: #778CA2;
  }
}

.filters {
  display: flex;
  flex: 1;
  justify-content: space-between;
  margin-right: 20px;
}

/deep/ .el-table {
  flex: unset;
  margin-top: 20px;

  td,
  th {
    text-align: center;
  }

  .el-table__body td {
    padding: 12px 0 !important;
  }
}
</style>
