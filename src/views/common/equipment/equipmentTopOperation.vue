<template>
  <div class="equipment-header">
    <div class="filters">
      <el-input v-model.trim="input" clearable :maxlength="30" placeholder="请输入搜索内容"
                @change="search" suffix-icon="el-icon-search"/>
      <el-cascader v-if="showCascade" v-model="selected" :options="cascadeOptions" :props="{ expandTrigger: 'hover' }"
                   clearable/>
      <el-input v-if="!isCabinet" clearable v-model="gatewayAddress" suffix-icon="el-icon-search" @change="search"
                placeholder="请输入网关地址"/>
    </div>
    <div class="btn-group">
      <el-button v-if="showBatchImport" type="primary" @click="importModalVisible = true">批量导入</el-button>
      <el-button type="primary" @click="$emit('onCreateClicked')" icon="el-icon-plus">新增</el-button>
    </div>
    <import-modal v-if="importModalVisible" @success="handleImportSuccess" @close="importModalVisible = false"
                  :upload-api="uploadApi" :template-href="templateHref" :action="checkUploadApi.url"/>
  </div>
</template>

<script>
import ImportModal from "./importModal"
import {Cascader} from "element-ui"
import {isCabinet, isSensor} from "../../../utils/breakers"
import {VOLTAGE_TYPES} from "../../../utils/constants"
import {isEmpty, map} from "lodash"
import api from "api"

export default {
  name: "equipmentTopOperation",
  components: {
    ImportModal,
    elCascader: Cascader
  },
  props: {
    showBatchImport: Boolean,
    activeType: String,
    cabinetTypes: Object,
    sensorTypes: Array
  },
  data() {
    return {
      input: "",
      importModalVisible: false,
      selected: [],
      uploadApi: api.importBreakerInfo,
      templateHref: api.exportBreakerInfoTemplate.url,
      checkUploadApi: api.checkImportBreakerInfo,
      gatewayAddress: ""
    }
  },
  computed: {
    cascadeOptions() {
      if (isCabinet(this.activeType)) {
        return this.getCabinetTypeOptions()
      } else if (isSensor(this.activeType)) {
        return this.getSensorTypeOptions()
      }
      return []
    },
    showCascade() {
      return this.isCabinet
    },
    isCabinet() {
      return isCabinet(this.activeType)
    }
  },
  methods: {
    handleImportSuccess() {
      this.importModalVisible = false
      this.search()
    },
    getCabinetTypeOptions() {
      if (!isEmpty(this.cabinetTypes)) {
        return Object.values(VOLTAGE_TYPES).map(({name, key}) => {
          const children = map(this.cabinetTypes[key], ({dictValue, dictKey}) => ({value: dictKey, label: dictValue}))
          return {
            value: key,
            label: name,
            children
          }
        })
      }
      return []
    },
    getSensorTypeOptions() {
      return map(this.sensorTypes, ({key, value}) => ({value: key, label: value}))
    },
    search() {
      const filters = {keywords: this.input, gatewayAddress: this.gatewayAddress}
      if (isSensor(this.activeType)) {
        // filters.sensorType = this.selected[0]
      } else if (isCabinet(this.activeType)) {
        filters.voltageType = this.selected[0]
        filters.subType = this.selected[1]
      }
      this.$emit("onSearch", filters)
    }
  },
  watch: {
    selected(newV, oldV) {
      if (newV?.length || oldV?.length) {
        this.search()
      }
    },
    activeType() {
      this.input = ""
      this.selected = []
      this.gatewayAddress = ""
    }
  }
}
</script>

<style lang="less" scoped>
.equipment-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 16px;

  /deep/ .el-button + .el-button {
    margin-left: 20px;
  }
}

.filters {
  display: flex;

  & > div {
    width: 280px !important;
    margin-right: 16px;
  }
}
</style>
