<template>
  <equipment-binding :api-map="apiMap" :domain="domain" modal-title="编辑用能单元"
  @tableDataChange="handleDataChange" ref="equipment" :searchValue="searchValue"/>
</template>

<script>
import api from "api"
import EquipmentBinding from "view/setStructure/components/equipmentBinding.vue"

export default {
  name: "energyCollection",
  components: {
    EquipmentBinding
  },
  props: {
    domain: {},
    searchValue: {}
  },
  data() {
    return {
      apiMap: {
        queryBinds: api.queryBoundEnergyBreaker,
        queryUnbinds: api.queryUnbindEnergyBreaker,
        bathBind: api.batchBindEnergyBreaker,
        batchUnbind: api.batchUnbindEnergyBreaker
      }
    }
  },
  computed: {
    tableList() {
      return this.$refs.bindingComponent?.tableList
    }
  },
  methods: {
    handleDataChange(data) {
      // 节点的能耗绑定标识与已绑能耗设备情况不一致时，更新左侧拓扑树
      if (!(this.domain.energyFlag && data?.length)) {
        this.$parent.updateTreeNode?.(this.domain.domainCode)
      }
    },
    handleEquipment(){
      if(this.$refs.equipment){
        this.$refs.equipment.dialogVisible = true
      }
    }
  },
  watch: {
  }
}
</script>

<style scoped lang="less">
</style>
