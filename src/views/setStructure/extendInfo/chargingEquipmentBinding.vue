<template>
  <div class="phcEquipmentBinding">
    <search-head :chooseType="chargingConnectTypes" 
    :showSearchForm="energySource == 'breaker'" :chooseTypeValue="energySource" :showChooseType="showChooseType"
    @handleChooseType="cbChooseType" @handleEquipment="handleEquipment" :energyType="energyType"
    @getSearchForm="cbSearchForm" :defaultProps="defaultProps"></search-head>
  <equipment-binding :domain="domain" :api-map="apiMap" energy-type="electric" modal-title="数据采集"
  ref="equipment" class="bindingList"
    v-if="energySource == 'breaker'"  :energySource="energySource"  :searchValue="searchValue"/>
  </div>
</template>

<script>
import EquipmentBinding from "view/setStructure/components/equipmentBinding.vue"
import api from "api"
import searchHead from "./searchHead.vue"

export default {
  name: "chargingEquipmentBinding",
  props: {
    domain: {},
    chargeEnergySource: {},
    chargingConnectTypes: {}
  },
  components: {
    EquipmentBinding,
    searchHead
  },
  data() {
    return {
      energySource: "",
      showSearchForm: false,
      showChooseType: true,
      searchValue: {
        select: "electric",
        input: ""
      },
      energyType: "electric",
      defaultProps: {
        label: "dictValue",
        value: "dictKey"
      },
      apiMap: {
        queryBinds: api.queryBoundBreakerCharging,
        queryUnbinds: api.queryUnbindBreakerCharging,
        bathBind: api.batchBindCharging,
        batchUnbind: api.batchUnbindCharging
      }
    }
  },
  watch: {
    chargeEnergySource(val){
      this.energySource = val
    }
  },
  mounted(){
    this.energySource = this.chargeEnergySource
  },
  methods: {
    cbChooseType(val){
      this.energySource = val
      this.$emit("getChargeEnergySource", val)
    },
    handleEquipment(){
      if(this.$refs.equipment){
        this.$refs.equipment.dialogVisible = true
      }
    },
    cbSearchForm(val){
      this.searchValue = JSON.parse(JSON.stringify(val))
    }
  }
}
</script>

<style scoped lang="less">
.phcEquipmentBinding {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

</style>
