<template>
  <card-layout title="总能耗">
    <dropdown slot="card-title" :options="dateTypes" :selected="filter.type" @change="changeDateType"/>
    <div class="total-energy">
<!--      <div class="energy-types">-->
<!--          <span v-for="type in energyTypes" :key="type.energyId"-->
<!--                :class="{'is-active': filter.energyType === type.value}" class="energy-type" :disabled="type.disabled"-->
<!--                @click="filter.energyType = type.value">{{ type.name }}</span>-->
<!--      </div>-->
      <energyChoose :energyTypes="energyTypes" :energyType.sync="filter.energyType"></energyChoose>
      <div class="main-content">
        <img :src="$loadImg('/center/total-energy.png')" class=""/>
        <div class="total-value-wrapper">
          <div class="value-wrapper">
            <span class="value">{{ (totalEnergy.thisEnergyVal || {}).value }}</span>
            <span class="unit">{{ (totalEnergy.thisEnergyVal || {}).name }}</span>
          </div>
          <span class="label">{{ label }}</span>
        </div>
      </div>
      <div class="compare-wrapper">
        <span class="compare label">环比：</span>
        <img v-if="totalEnergy.ringRatio" :class="{down: totalEnergy.ringRatio < 0}"
             :src="$loadImg('/center/arrow-up.svg')"/>
        <span class="compare">{{ totalEnergy.ringRatio ?? "--" }}%</span>
      </div>
    </div>
  </card-layout>
</template>

<script>
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import api from "api"
import http from "http"
import Dropdown from "./dropdown"
import {ENERGY_NAME} from "utils/constants"
import energyChoose from "./energyChoose.vue"
export default {
  name: "totalEnergy",
  components: {
    Dropdown,
    CardLayout,
    energyChoose
  },
  props: {
    energyTypes: Array
  },
  computed: {
    label() {
      return `总用${ENERGY_NAME[this.filter.energyType]}量`
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  data() {
    return {
      totalEnergy: {},
      dateTypes: [
        {value: "3", name: "今日"},
        {value: "4", name: "近一周"},
        {value: "2", name: "近一月"},
        {value: "5", name: "本季度"},
        {value: "1", name: "近一年"}
      ],
      filter: {
        energyType: "",
        type: "2"
      }
    }
  },
  methods: {
    loadData() {
      if (this.filter.energyType) {
        http(api.groupHomeMoonEnergy, this.filter).then(res => this.totalEnergy = res || {})
      } else {
        this.totalEnergy = {}
      }
    },
    changeDateType(type) {
      this.filter.type = type
    }
  },
  watch: {
    filter: {
      deep: true,
      immediate: true,
      handler() {
        this.loadData()
      }
    },
    energyTypes: {
      immediate: true,
      handler() {
        this.filter.energyType = this.energyTypes?.[0]?.value
      }
    }
  }
}
</script>

<style lang="less" scoped>
.total-energy {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  padding-right: 40px;
  position: relative;

  .energy-types {
    position: absolute;
    right: 0;
    top: 0;
    z-index: 2;
  }

  .main-content {
    position: relative;
    color: #fff;
    height: 100%;

    img {
      height: 100%;
      object-fit: contain;
    }

    .total-value-wrapper {
      display: flex;
      flex-direction: column;
      position: absolute;
      left: 50%;
      margin-left: 10px;
      top: 30px;
      justify-content: flex-start;
      text-align: left;

      .value {
        font-size: 32px;
      }

      .unit {
        font-size: 16px;
        margin-left: 8px;
      }

      .label {
        font-size: 14px;
        line-height: 16px;
      }
    }
  }

  .value-wrapper {
    width: max-content;
  }

  .compare-wrapper {
    display: flex;
    bottom: 20px;
    right: 10px;
    position: absolute;
    align-items: center;

    img {
      width: 28px;
      object-fit: contain;

      &.down {
        transform: rotate(180deg);
      }
    }

    .compare {
      color: #fff;
      font-size: 14px;
      margin-left: 10px;
      line-height: normal;
      text-shadow: 0 0 5px #50e3c2;

      &.label {
        margin-right: 8px;
      }
    }
  }

}
</style>
