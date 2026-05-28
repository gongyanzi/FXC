<template>
  <div class="energy-collection">
    <el-table class="fixed-height" :height="200" :data="tableList"  row-key="indexs" v-loading="isOperating">
      <el-table-column label="序号" width="90px" type="index"
        :index="index => (pagination.pageNo - 1) * pagination.size + index + 1"/>
      <el-table-column label="SN序列号" prop="propertyNumber" width="220px"/>
      <el-table-column label="设备名称" prop="breakerName"/>
      <el-table-column label="安装位置" prop="cascadeName"/>
      <el-table-column v-if="modalTitle != '光伏' && modalTitle != '数据采集'" 
      label="能源类型" prop="energyTypeName" width="150px"/>
      <el-table-column label="操作" width="150px">
        <span class="operation-button red" slot-scope="{row}"
              @click="handleUnbind(row, () => handleOperateSuccess(row), queryType)">解除绑定</span>
      </el-table-column>
    </el-table>
    <el-pagination :current-page="pagination.pageNo" :page-size="pagination.size" :page-sizes="[10, 20, 50]"
                   :total="pagination.total" layout="total,sizes,prev, pager, next, jumper" background
                   @current-change="handleCurrentChange" @size-change="handleSizeChange"
                   />
    <equipment-binding-modal :visible.sync="dialogVisible" :domain="domain" :energy-types="energyTypes" :api-map="apiMap"
                             :energy-type="energyType" :title="modalTitle" :query-type="queryType"/>
  </div>
</template>

<script>
import {Pagination, Table, TableColumn} from "element-ui"
import EquipmentBindingModal from "./equipmentBindingModal.vue"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import bindScript from "./bindScript"

export default {
  name: "equipmentBinding",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elPagination: Pagination,
    EquipmentBindingModal

  },
  mixins: [bindScript],
  props: {
    domain: {},
    energyType: String,
    modalTitle: String,
    searchValue: {},
    gridConnectType: {},
    phcTypeValue: {},
    showGYRadios: {},
    queryType: {},
    apiMap: {} // {queryBinds, queryUnbinds, bathBind, batchUnbind}
  },
  data() {
    return {
      
      phcType: "",
      showRadios: false,
      dialogVisible: false,
      energyTypes: [],
      pagination: {
        size: 10,
        pageNo: 1,
        total: 0
      },
      tableList: [],
      // searchValue: {
      //   select: "",
      //   input: ""
      // },
      dataGatherArr: [],
      basicDataGatherArr: [],
     
      isOperating: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.loadTableList()
    this.$nextTick(() => {
      this.phcType = parseInt(this.phcTypeValue)
    })
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    handleCurrentChange(pageNo) {
      this.pagination.pageNo = pageNo
      this.loadTableList()
    },
    handleSizeChange(size) {
      this.pagination.size = size
      this.pagination.pageNo = 1
      this.loadTableList()
    },
    loadEnergyTypes() {
      http(api.queryEnergyTypeList, {projectId: this.getStationCode})
        .then(res => this.energyTypes = res?.map(type => ({...type, value: type.energyType, label: type.energyName})))
    },
    loadTableList() {
      this.cancelRequest(this.apiMap.queryBinds.url)
      const {pageNo: pageNum, size: pageSize} = this.pagination
      const {input: breakerCodeOrName, select: energyType} = this.searchValue
      const {getStationCode: projectId, domain: {domainCode}} = this
      const params = {pageNum, pageSize, projectId, breakerCodeOrName, energyType, domainCode}
      this.isOperating = true
      http(this.apiMap.queryBinds, this.gridConnectType ? {...params, ...{queryType: this.queryType}} : params)
        .then(res => {
          this.tableList = res?.records
          this.pagination.total = res?.total
          this.isOperating = false
        }).catch(error => {
          this.isOperating = false
          if (!error?.isCancel) {
            this.tableList = []
            this.pagination.total = 0
          }
        })
    },
    handleOperateSuccess(breaker) {
      this.tableList = this.tableList.filter(item => item === breaker)
      this.pagination.size = 10
      this.pagination.pageNo = 1
      this.loadTableList()
    }
  },
  watch: {
    tableList() {
      this.$emit("tableDataChange", this.tableList)
    },
    queryType() {
      this.loadTableList()
    },
    searchValue: {
      deep: true,
      handler(){
        this.loadTableList()
      }
    },
    phcTypeValue() {
      this.$nextTick(() => {
        this.phcType = parseInt(this.phcTypeValue)
        if (this.phcType == 1) {
          this.loadTableList()
        }
      })
    },
    dialogVisible(val){
      if(val){
        this.loadEnergyTypes()
      }
    }

  }
}
</script>

<style scoped lang="less">
.energy-collection {
  padding: 0 16px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: calc(100% - 42px)!important;
  .typeRadios {
    margin-left: 20px;
  }

  /deep/ .el-radio-group {
    height: 16px;
  }

  .operation-row {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    justify-content: left;

    .searchAndHandle {
      display: flex;

      .operation {
        margin-left: 16px;
      }
    }

    /deep/ .el-select {
      width: 110px;
    }

    .operation-icon {
      height: 14px;
      width: 14px;
      margin-right: 4px;
    }
  }

  .showGYRadios {
    justify-content: space-between;
  }

  .phcType {
    margin: 16px 0;
  }

  .fixed-height {
    margin: 16px 0;
  }

  .operation-button {
    margin: 4px 0;
  }
}
</style>
