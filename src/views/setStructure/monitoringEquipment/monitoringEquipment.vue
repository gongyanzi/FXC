<template>
  <div class="monitoring-equipment">
    <div class="operation-row">
      <el-input placeholder="请输入设备名称或序列号检索" v-model="filters.input" clearable v-if="noEnergy" class="search-input"
                suffix-icon="el-icon-search"/>
      <iw-input-with-select :options="energyTypes" v-model="filters" clearable :select-disabled="!!energyType"
                            input-placeholder="请输入设备名称或序列号检索" v-else/>
      <div class="operations" v-if="isMultiSelect">
        <el-button class="operation" @click="handleBatchBind">批量绑定</el-button>
        <el-button class="operation" @click="handleBatchUnbind">批量解绑</el-button>
      </div>
    </div>
    <el-table :data="equipments" @selection-change="handleEquipmentSelect" class="fixed-height" :height="200">
      <el-table-column type="selection" width="55" v-if="isMultiSelect" fixed/>
      <el-table-column label="序号" type="index" :index="i => i + 1 + page.pageSize * (page.pageNum - 1)"
         width="70" fixed/>
      <el-table-column label="SN序列号" prop="propertyNumber"/>
      <el-table-column label="设备名称" prop="breakerName"/>
      <el-table-column label="绑定状态" prop="isBindMonitoring" :formatter="formatterBindStatusText" width="120px"/>
      <el-table-column label="安装位置" prop="domainStr" min-width="200px"/>
      <el-table-column label="能源类型" prop="energyName" width="120px" v-if="!noEnergy"/>
      <el-table-column label="操作">
        <span slot-scope="{row}" :class="['operation-button', row?.isBindMonitoring ? 'red' : 'green']"
              @click="handleOperate(row)">
          {{ row?.isBindMonitoring ? "解绑" : "绑定" }}
        </span>
      </el-table-column>
      <el-table-column v-if="isShowControl" label="控制">
        <template slot-scope="scope">
          <el-switch :value="scope.row.isControl" :active-value="0" :inactive-value="1" active-text="是"
                     inactive-text="否" @change="changeIsControl(scope.row)" :disabled="isControlDisabled"/>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :current-page="page.pageNum" :page-size="page.pageSize" :page-sizes="[10, 20, 50]"
                   :total="total" layout="total,sizes,prev, pager, next, jumper" background
                   @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
  </div>
</template>

<script>
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"
import {Pagination, Table, TableColumn} from "element-ui"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {isCabinet, isDJ, isMiddlePowerCircuit} from "utils/breakers"
import {EQUIPMENT_TYPE} from "utils/constants"

const BREAKER_API = {
  list: api.queryMidVoltageBreakerMonitors,
  operate: {
    bind: api.bindMidVoltageBreakerMonitor,
    unbind: api.unbindMidVoltageBreakerMonitor
  },
  switch: api.bindUnbindMidVoltageBreakerControl
}

export default {
  name: "monitoringEquipment",
  components: {
    IwInputWithSelect,
    elTable: Table,
    elTableColumn: TableColumn,
    elPagination: Pagination
  },
  props: {
    domain: {}
  },
  data() {
    return {
      total: 0,
      page: {
        pageNum: 1,
        pageSize: 10
      },
      equipments: [],
      selectedEquipments: [],
      energyTypes: [],
      filters: {
        input: "",
        select: undefined
      },
      equipmentListApi: {
        [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: api.queryPDGBreakers,
        [EQUIPMENT_TYPE.ZYDLQ.type]: BREAKER_API.list,
        [EQUIPMENT_TYPE.NDM.type]: BREAKER_API.list,
        [EQUIPMENT_TYPE.NDB.type]: BREAKER_API.list,
        [EQUIPMENT_TYPE.NDW.type]: BREAKER_API.list,
        [EQUIPMENT_TYPE.DJ.type]: api.queryDjBreakerMonitors
      },
      operateApi: {
        [EQUIPMENT_TYPE.ZYDLQ.type]: BREAKER_API.operate,
        [EQUIPMENT_TYPE.NDM.type]: BREAKER_API.operate,
        [EQUIPMENT_TYPE.NDB.type]: BREAKER_API.operate,
        [EQUIPMENT_TYPE.NDW.type]: BREAKER_API.operate,
        [EQUIPMENT_TYPE.DJ.type]: {
          bind: api.bindDjBreakerMonitor,
          unbind: api.unbindDjBreakerMonitor
        },
        [EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type]: {
          bind: api.bindMonitoringBatch,
          unbind: api.unbindMonitoringBatch
        }
      },
      switchApi: {
        [EQUIPMENT_TYPE.ZYDLQ.type]: BREAKER_API.switch,
        [EQUIPMENT_TYPE.NDM.type]: BREAKER_API.switch,
        [EQUIPMENT_TYPE.NDB.type]: BREAKER_API.switch,
        [EQUIPMENT_TYPE.NDW.type]: BREAKER_API.switch,
        [EQUIPMENT_TYPE.DJ.type]: api.bindUnbindDjBreakerControl
      }
    }
  },
  mounted() {
    this.filters.select = this.energyType
    this.loadEnergyTypes()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isMultiSelect() {
      return isCabinet(this.domain.domainType)
    },
    noEnergy() {
      return isDJ(this.domain.domainType)
    },
    energyType() {
      return this.isMidVoltageBreaker ? "electric" : ""
    },
    isMidVoltageBreaker() {
      return isMiddlePowerCircuit(this.domain.domainType)
    },
    isShowControl() {
      return !!this.switchApi[this.domain.domainType]
    },
    isControlDisabled() {
      return isDJ(this.domain.domainType)
    }
  },
  methods: {
    changeIsControl(equipment) {
      const {isControl, breakerCode} = equipment || {}
      const operateType = Number(!isControl)
      const params = {operateType, breakerCode, domainCode: this.domain.domainCode, projectId: this.getStationCode}
      http(this.switchApi[this.domain.domainType], params)
        .then(() => {
          this.loadEquipments()
          this.$message.success(`${operateType ? "解绑" : "绑定"}控制设备成功`)
        })
    },
    handleOperate(equipment) {
      if (equipment.isBindMonitoring) {
        this.isMultiSelect ? this.batchUnbind([equipment]) : this.handleUnbind(equipment)
      } else {
        this.isMultiSelect ? this.batchBind([equipment]) : this.handleBind(equipment)
      }
    },
    loadEnergyTypes() {
      if (!this.noEnergy) {
        http(api.queryEnergyTypeList, {projectId: this.getStationCode})
          .then(res => this.energyTypes = res?.map(type => ({...type, value: type.energyType, label: type.energyName})))
      }
    },
    handleBind(equipment) {
      const params = {domainCode: this.domain?.domainCode, breakerCode: equipment?.breakerCode}
      http(this.operateApi[this.domain.domainType]?.bind, params)
        .then(() => {
          this.page.pageNum = 1
          this.loadEquipments()
          this.$message.success("绑定监测设备成功")
        })
    },
    handleUnbind(equipment) {
      const params = {domainCode: this.domain?.domainCode, breakerCode: equipment?.breakerCode}
      http(this.operateApi[this.domain.domainType]?.unbind, params)
        .then(() => {
          this.page.pageNum = 1
          this.loadEquipments()
          this.$message.success("解绑监测设备成功")
        })
    },
    handleCurrentChange(pageNo) {
      this.page.pageNum = pageNo
      this.loadEquipments()
    },
    handleSizeChange(size) {
      this.page.pageSize = size
      this.page.pageNum = 1
      this.loadEquipments()
    },
    formatterBindStatusText(row, column, isBind) {
      return isBind ? "已绑定" : "未绑定"
    },
    handleEquipmentSelect(selection) {
      this.selectedEquipments = selection
    },
    loadEquipments() {
      const {input: breakerName, select: energyType} = this.filters
      const params = {...this.page, domainCode: this.domain.domainCode, breakerName, energyType}
      http(this.equipmentListApi[this.domain.domainType], params)
        .then(res => {
          this.total = res?.total
          this.equipments = res?.records || []
        })
    },
    handleBatchUnbind() {
      if (this.selectedEquipments?.length) {
        this.batchUnbind(this.selectedEquipments)
      } else {
        this.$message.warning("请选择设备")
      }
    },
    batchUnbind(equipments) {
      const breakerCodes = equipments?.map(({breakerCode}) => breakerCode)?.join(",")
      http(this.operateApi[this.domain.domainType]?.unbind, {breakerCodes})
        .then(() => {
          this.page.pageNum = 1
          this.loadEquipments()
          this.$message.success("解绑监测设备成功")
        })
    },
    handleBatchBind() {
      if (this.selectedEquipments?.length) {
        this.batchBind(this.selectedEquipments)
      } else {
        this.$message.warning("请选择设备")
      }
    },
    batchBind(equipments) {
      const breakerCodes = equipments?.map(({breakerCode}) => breakerCode)?.join(",")
      const params = {breakerCodes, domainCode: this.domain.domainCode, projectId: this.getStationCode}
      http(this.operateApi[this.domain.domainType]?.bind, params)
        .then(() => {
          this.page.pageNum = 1
          this.loadEquipments()
          this.$message.success("绑定监测设备成功")
        })
    }
  },
  watch: {
    filters: {
      handler() {
        this.loadEquipments()
      },
      deep: true
    }
  }
}
</script>


<style scoped lang="less">
.monitoring-equipment {
  display: flex;
  flex-direction: column;
  padding: 0 16px 16px;
  overflow: hidden;

  .operation-row {
    display: flex;

    .search-input {
      width: 240px;
    }

    .operations {
      display: flex;
      margin: 0 0 0 auto;

      .operation + .operation {
        margin-left: 16px;
      }
    }
  }

  .el-table {
    margin: 16px 0;
  }
}

/deep/ .input-with-select {
  width: 350px;

  .el-select {
    width: 110px;
  }
}
</style>
