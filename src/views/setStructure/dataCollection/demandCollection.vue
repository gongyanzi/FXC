<template>
  <equipment-binding :api-map="apiMap" :domain="domain" modal-title="最大需量采集" 
  energy-type="electric" ref="equipment" :searchValue="searchValue"/>
</template>

<script>
import EquipmentBinding from "view/setStructure/components/equipmentBinding.vue"
import api from "api"

export default {
  name: "demandCollection",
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
        queryBinds: api.queryBoundDemandBreaker,
        queryUnbinds: api.queryUnbindDemandBreaker,
        bathBind: api.batchBindDemandBreaker,
        batchUnbind: api.batchUnbindDemandBreaker
      }
    }
  },
  methods: {
    handleEquipment(){
      if(this.$refs.equipment){
        this.$refs.equipment.dialogVisible = true
      }
    }
  }
}
</script>

<style scoped lang="less">
</style>
