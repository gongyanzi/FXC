<template>
  <card-layout title="总费用">
    <dropdown slot="card-title" :options="dateTypes" :selected="filter.dateType" @change="changeDateType"/>
    <div class="total-price">
      <div class="energy-types">
          <span v-for="type in energyTypes" :key="type.energyId"
                :class="{'is-active': filter.energyType === type.value}" class="energy-type"
                @click="filter.energyType = type.value">{{ type.name }}</span>
      </div>
      <div class="main-content">
        <img :src="$loadImg('/center/total-price.png')" class=""/>
        <div class="total-value-wrapper">
          <div class="value-wrapper">
            <span class="value">{{ (totalPrice.totalElectricityChange || {}).value }}</span>
            <span class="unit">{{ (totalPrice.totalElectricityChange || {}).name }}</span>
          </div>
          <span class="label">{{ label }}</span>
        </div>
      </div>
      <div class="compare-wrapper">
        <!-- <span class="compare label">环比：</span> -->
        <img :class="{down: totalPrice.monthOnMonth < 0}" :src="$loadImg('/center/arrow-up.svg')"/>
        <span class="compare">{{ totalPrice.monthOnMonth }}%</span>
      </div>
    </div>
  </card-layout>
</template>

<script>
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import {mockTotalPrice} from "../js/mockData"
import Dropdown from "./dropdown"

export default {
  name: "totalPrice",
  components: {
    CardLayout,
    Dropdown
  },
  props: {
    energyTypes: Array
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  data() {
    return {
      totalPrice: {},
      dateTypes: [
        {value: "5", name: "今日"},
        {value: "4", name: "近一周"},
        {value: "3", name: "近一月"},
        {value: "2", name: "本季度"},
        {value: "1", name: "近一年"}
      ],
      filter: {
        energyType: "",
        dateType: "3"
      }
    }
  },
  computed: {
    label() {
      return "总费用"//`总${ENERGY_NAME[this.filter.energyType]}费`
    }
  },
  methods: {
    loadData() {
      // http(api.getTotalElectricity).then(res => this.totalPrice = res || {})
      if (this.filter.energyType) {
        this.totalPrice = mockTotalPrice
      } else {
        this.totalPrice = {}
      }
    },
    changeDateType(type) {
      this.filter.dateType = type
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
        this.filter.energyType = this.energyTypes?.[this.energyTypes?.length - 1]?.value
      }
    }
  }
}
</script>

<style lang="less" scoped>
.total-price {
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
      text-shadow: 0 0 5px #50e3c2;

      .value-wrapper {
        width: max-content;
      }

      .value {
        font-size: 32px;
      }

      .unit {
        font-size: 12px;
        margin-left: 8px;
      }

      .label {
        font-size: 14px;
        line-height: 20px;
      }
    }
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
      text-shadow: 0 0 5px #50e3c2;

      &.label {
        margin-right: 8px;
      }
    }
  }
}
</style>
