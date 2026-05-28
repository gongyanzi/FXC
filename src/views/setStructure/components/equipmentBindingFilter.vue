<template>
  <div class="energy-collection-filter">
    <select-tree-with-tags placeholder="安装位置" :default-selected="domain" :tree-data="treeData"
                           @checkChange="handleInstallAddressChange" class="install-address"/>
    <el-select :value="filters.energyType" placeholder="能源类型" filterable @change="handleEnergyTypeChange"
               class="energy-type" clearable :disabled="!!energyType">
      <el-option v-for="(type, i) in energyTypes" :key="i" :label="type.energyName" :value="type.energyType"/>
    </el-select>
    <el-input suffix-icon="el-icon-search" placeholder="请输入设备名称或编号" :value="filters.breakerCodeOrName"
              @input="handleInput" class="breaker-name" clearable :maxlength="64"/>
  </div>
</template>

<script>
import SelectTreeWithTags from "components/iw/iwSelectTreeWithTags.vue"
import {trim} from "lodash"

export default {
  name: "equipmentBindingFilter",
  components: {
    SelectTreeWithTags
  },
  props: {
    treeData: Array,
    filters: Object, // {installAddress: [], energyType: "", breakerCodeOrName: ""}
    energyTypes: Array,
    domain: {},
    energyType: String
  },
  model: {
    prop: "filters",
    event: "change"
  },
  methods: {
    handleInstallAddressChange(options) {
      this.$emit("change", {...this.filters, installAddress: options})
    },
    handleInput(input) {
      this.$emit("change", {...this.filters, breakerCodeOrName: trim(input)})
    },
    handleEnergyTypeChange(energyType) {
      this.$emit("change", {...this.filters, energyType})
    }
  }
}
</script>

<style scoped lang="less">
.energy-collection-filter {
  display: flex;

  .install-address, .energy-type {
    width: 160px !important;
    margin-right: 16px;
    flex-shrink: 0;
  }
}
</style>
