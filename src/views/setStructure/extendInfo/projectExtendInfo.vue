<template>
  <extend-info-layout :systems="systems" :current-system="currentSystem" class="project-extend-info"
                      @changeSystem="changeSystem" @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="90px" ref="form">

      <!--      配电系统-->
      <electricity-extend-info v-if="isEleSystem" v-model="form"/>

      <!--      光伏系统-->
      <pv-extend-info v-else-if="isPvSystem" v-model="form" :domain="domain" :grid-connect-types="gridConnectTypes"/>

      <!--      储能系统-->
      <storage-extend-info v-else-if="isEnergyStorage" v-model="form" :domain="domain"
                           :storage-connect-types="storageConnectTypes"/>
      <!--      充电桩系统-->
      <charging-extend-info v-else-if="isCharging" v-model="form" :domain="domain"
                            :charging-connect-types="chargingConnectTypes"/>

      <!--      消防系统-->
      <fire-fighting-extend-info v-else-if="isFireSystem" v-model="form"/>

      <!--      政教系统-->
      <education-extend-info v-else-if="isReligionSystem" v-model="form"/>

      <span v-else class="system-not-support">暂无数据</span>

    </el-form>
  </extend-info-layout>
</template>

<script>
import extendInfoScript from "./extendInfoScript"
import {mapGetters} from "vuex"
import ElectricityExtendInfo from "view/setStructure/extendInfo/electricityExtendInfo.vue"
import PvExtendInfo from "view/setStructure/extendInfo/pvExtendInfo.vue"
import StorageExtendInfo from "view/setStructure/extendInfo/storageExtendInfo.vue"
import ChargingExtendInfo from "view/setStructure/extendInfo/chargingExtendInfo.vue"
import FireFightingExtendInfo from "view/setStructure/extendInfo/fireFightingExtendInfo.vue"
import EducationExtendInfo from "view/setStructure/extendInfo/educationExtendInfo.vue"

export default {
  name: "projectExtendInfo",
  mixins: [extendInfoScript],
  components: {
    ElectricityExtendInfo,
    PvExtendInfo,
    StorageExtendInfo,
    ChargingExtendInfo,
    FireFightingExtendInfo,
    EducationExtendInfo
  },
  data() {
    return {
      pvTypes: [],
      gridConnectTypes: [],
      chargingConnectTypes: [],
      storageConnectTypes: []
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"])
  },
  methods: {
    loadOptions() {
      if (!this.gridConnectTypes.length) {
        this.loadDictTypes("grid_connect_type", "gridConnectTypes")
      }
    },
    loadOptionscharge() {
      this.loadDictTypes("charge_energy_source", "chargingConnectTypes")
    },
    loadOptionsStorage() {
      this.loadDictTypes("storage_energy_source", "storageConnectTypes")
    }
  },
  watch: {
    currentSystem: {
      handler() {
        if (this.isPvSystem) {
          this.loadOptions()
        } else if (this.isCharging) {
          this.loadOptionscharge()
        } else if (this.isEnergyStorage) {
          this.loadOptionsStorage()
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped lang="less">
.project-extend-info {
  .el-form {
    width: 100% !important;
  }

  &:has(.system-not-support) {
    /deep/ .info-footer {
      display: none;
    }
  }
}

.system-not-support {
  color: var(--fontColorSecondary);
  padding: 128px;
  display: block;
  font-size: 16px;
}

/deep/ .field-group {
  position: relative;
  width: 975px;

  &.phc {
    width: 100%;

    &.addPd {
      padding-bottom: 40px;
    }

    .bindingList {
      padding: 0 !important;
    }

    span.title {
      font-size: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      line-height: 18px;
      margin-bottom: 24px;
      margin-top: 16px;
      display: block;
    }
  }

  .systems {
    position: absolute;
    padding: 8px 0;
  }

  .el-radio:first-of-type {
    margin-bottom: 8px;
  }
}

.systems {
  display: flex;
  // padding: 8px 32px 8px;

  .system-btn {
    color: var(--fontColorRegular);
    font-size: 16px;
    font-weight: 500;
    line-height: 16px;
    padding: 12px 16px;
    margin-right: 16px;
    cursor: pointer;

    &:hover,
    &.active {
      background: var(--themeColorAlpha10Per);
      border-radius: 8px;
      border: 1px solid var(--themeColorAlpha10Per);
      color: var(--themeColor);
    }
  }
}

.spec-unit {
  margin-left: 5px;
}

//}
</style>
