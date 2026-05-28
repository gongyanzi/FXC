<template>
  <div class="energy-types">
    <el-tooltip v-for="type in energyTypes" :key="type?.energyId" :disabled="Boolean(type?.disabled)"
                content="能源接入中……" placement="top" effect="dark">
      <el-button :class="{'is-active': energyType === type?.value,'is-disabled': !type?.disabled}"
                 @click="updata(type?.value)" :disabled="!Boolean(type?.disabled)"
                 class="energy-type">{{ type?.name }}
      </el-button>
      <!--      <span-->
      <!--          :class="{'is-active': energyType === type.value}" class="energy-type"-->
      <!--         >{{ type.name }}</span>-->
    </el-tooltip>
    <!--    <span v-for="type in energyTypes" :key="type.energyId"-->
    <!--          :class="{'is-active': energyType === type.value}" class="energy-type"-->
    <!--          @click="updata(type.value)">{{ type.name }}</span>-->
    <!--    <el-button v-for="type in energyTypes" :key="type.energyId" :disabled="type.disable"-->
    <!--               :class="{'is-active': energyType === type.value}">-->
    <!--&lt;!&ndash;      {{ type.name }}&ndash;&gt;-->
    <!--      <el-tooltip class="item" effect="dark" content="能源接入中" placement="top-start">-->
    <!--   {{ type.name }}-->
    <!--&lt;!&ndash;      </el-tooltip>&ndash;&gt;-->
    <!--    </el-button>-->
  </div>
</template>
<script>
import {Tooltip} from "element-ui"

export default {
  name: "energyChoose",
  components: {
    elTooltip: Tooltip
  },
  props: {
    energyTypes: Array,
    energyType: String

  },
  methods: {
    updata(value) {
      this.$emit("update:energyType", value)
    }
  }
}
</script>
<style scoped>
/deep/.el-button{
  border: none!important;

}
/deep/.el-button:not(.operation) + .el-button{
  margin-left:0 !important;
}
.is-active{
  color: #fff;
  background: rgba(0, 255, 230, 0.14);
  border-radius: 3px;
  border: 1px solid #00FFE6!important;
}
.energy-type:not(.is-disabled){
  &:hover, &.is-active {
    color: #fff;
    background: rgba(0, 255, 230, 0.14);
    border-radius: 3px;
    border: 1px solid #00FFE6;
  }
}

</style>
