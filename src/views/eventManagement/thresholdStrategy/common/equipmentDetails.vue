<template>
  <iw-drawer @close="handleClose" :title="equipmentRow.strategyName" :visible="visible" size="50%">
    <div class="header-left">
      <el-select v-model="searchObj.breakerLargeType" clearable @change="breakerLargeTypeChange" placeholder="设备型号">
        <el-option v-for="item in selectorData" :key="item.breakerLargeType" :value="item.breakerLargeType" 
          :label="`${item.breakerLargeTypeName}（${item.model}）`"/>
      </el-select>
      <el-select v-model="searchObj.energyType" clearable @change="energyTypeChange" placeholder="用电类型">
        <el-option v-for="item in energyOptions" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue"/>
      </el-select>
      <el-input v-model="searchObj.cascadeName" placeholder="区域" suffix-icon="el-icon-search"
        clearable @input="cascadeNameSearch"></el-input>
      <el-input v-model="searchObj.breakerName" placeholder="设备名称" suffix-icon="el-icon-search"
        clearable @input="breakerNameSearch"></el-input>
    </div>
    <el-table ref="table" :data="tableList" class="fixed-height" width="100%" max-height="750">
      <el-table-column label="设备名称" prop="breakerName" width="120">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.breakerName" slot="content" ></div>
            <span class="overHiddlen">{{ scope.row.breakerName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="区域" prop="cascadeName">
        <template slot-scope="scope">
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="scope.row.cascadeName" slot="content" ></div>
            <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="设备型号" prop="breakerLargeTypeName" width="140"/>
      <el-table-column label="设备类型" prop="breakerLargeGroupName" width="100"/>
      <el-table-column label="用电类型" prop="energyName" width="100"/>
    </el-table>
    <el-pagination background :current-page="paginationData.pageNo" :page-size="paginationData.pageSize"
        :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper" 
      @size-change="handlePageSizeChange" @current-change="handleCurrentPageChange"/>
  </iw-drawer>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {Table, TableColumn} from "element-ui"
import iwDrawer from "components/iw/iwDrawer.vue"

export default {
  name: "equipmentDetails",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    iwDrawer
  },
  props: {
    visible: Boolean,
    equipmentRow: Object
  },
  data() {
    return {
      searchObj: {},
      selectorData: [],
      energyOptions: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      tableList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableData: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {},
  watch: {
    visible(value) {
      if (value) {
        this.searchObj = {}
        this.paginationData.pageNo = 1
        this.getSelectorData()
        this.loadLargeTypeEnergyList()
        this.getEquipmentList()
      }
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    // 获取设备型号下拉框数据
    getSelectorData() {
      http(api.breakerLargeTypeList).then(res => this.selectorData = res || [])
    },
    // 获取用电类型下拉框数据
    loadLargeTypeEnergyList() {
      http(api.queryDictList, {dictCode: "electric_type"}).then(res => this.energyOptions = res || [])
    },
    breakerLargeTypeChange(value) {
      this.searchObj.breakerLargeType = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    energyTypeChange(value) {
      this.searchObj.energyType = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    cascadeNameSearch(value) {
      this.searchObj.cascadeName = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    breakerNameSearch(value) {
      this.searchObj.breakerName = value
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    },
    getEquipmentList() {
      http(api.strategyBreakerList, {
        projectId: this.getStationCode,
        strategyId: this.equipmentRow.strategyId,
        ...this.paginationData,
        ...this.searchObj
      }).then((res) => {
        this.tableList = res.records
        this.total = res.total
      })
    },
    handleCurrentPageChange(current) {
      this.paginationData.pageNo = current
      this.getEquipmentList()
    },
    handlePageSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getEquipmentList()
    }
  }
}
</script>

<style lang="less" scoped>
.header-left {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  width: 100%;
  gap: 10px;
  .el-input {
    width: 200px;
  }
  .el-select {
    width: 200px;
  }
}
.el-pagination{
  margin-top: 16px;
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
</style>
