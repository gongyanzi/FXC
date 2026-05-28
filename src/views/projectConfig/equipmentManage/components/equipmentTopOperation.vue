<template>
  <div class="equipment-header">
    <div class="filters">
      <el-input v-model.trim="input" clearable :maxlength="30" placeholder="请输入设备名称/网关SN"
        @input="handleSearchInput" suffix-icon="el-icon-search"/>
    </div>
    <div class="btn-group">
      <el-button icon="el-icon-download" @click="importModalVisible = true">批量导入</el-button>
      <el-button type="primary" @click="addModalVisible" icon="el-icon-plus">新增</el-button>
    </div>
    <import-modal v-if="importModalVisible" @success="handleImportSuccess" @close="importModalVisible = false"
      :template-href="templateHref" :action="action" :uploadApi="uploadApi"
      :exportEquipmentError="exportEquipmentError"/>
  </div>
</template>

<script>
import api from "api"
import importModal from "./importModal"
import bus from "components/common/bus"

export default {
  name: "equipmentTopOperation",
  components: {
    importModal
  },
  props: {
    activeType: String,
    cabinetTypes: Object,
    sensorTypes: Array,
    nodeData: Object
  },
  data() {
    return {
      importModalVisible: false,
      input: "",
      action: api.importEquipment.url, // 导入设备接口
      uploadApi: api.importEquipment.url, // 导入设备接口
      templateHref: api.exportEquipmentTemplate, // 导出设备模板
      exportEquipmentError: api.exportEquipmentError // 导出设备错误信息
    }
  },
  computed: {},
  watch: {
    activeType() {
      this.input = ""
      this.selected = []
      this.gatewayAddress = ""
    },
    nodeData() {
      this.input = ""
    }
  },
  methods: {
    handleSearchInput() {
      const filters = {keyLike: this.input}
      this.$emit("onSearch", filters)
      // bus.$emit("refreshLazyTree")
    },
    addModalVisible() {
      if(this.nodeData.bottom){
        this.$emit("onCreateClicked")
      }else{
        this.$message.warning("请先选择末级区域")
      }
    },
    handleImportSuccess() {
      this.importModalVisible = false
      this.handleSearchInput()
      bus.$emit("refreshLazyTree")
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
::v-deep .el-button {
  border-radius: 8px;
}
</style>
