<template>
  <card-layout title="节能收益">
    <dropdown slot="card-title" :options="dateTypes" :selected="dateType" @change="changeDateType"/>
    <div class="energy-benefits">
      <div v-for="item in benefits" :key="item.id" class="es-item">
        <span :class="[item.id]" class="value">{{ item.value }}</span>
        <span class="unit">{{ item.unit }}</span>
        <div class="img-wrapper">
          <img :src="$loadImg(item.icon)"/>
        </div>
        <span class="label">{{ item.label }}</span>
      </div>
    </div>
  </card-layout>
</template>

<script>
import Dropdown from "./dropdown"
import CardLayout from "./cardLayout"
import bus from "../../../components/common/bus"
import {mapGetters} from "vuex"
import {mockBenefits} from "../js/mockData"

export default {
  name: "energyBenefits",
  components: {
    Dropdown,
    CardLayout
  },
  data() {
    return {
      dateTypes: [
        {value: "02", name: "上月", legends: ["上月", "本月"]}
        // {value: '03', name: '近一年', legends: ['去年', '今年']},
      ],
      dateType: "02",
      benefits: []
    }
  },
  mounted() {
    this.loadData()
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    stationCodes() {
      return this.getAccountNameCn.stationCodes || []
    }
  },
  methods: {
    changeDateType(dateType) {
      this.dateType = dateType
      this.loadData()
    },
    loadData() {
      // const {stationCodes, dateType} = this
      let response = mockBenefits
      // http(api.getEnergySavingBenefits, {stationCodes, dateType})
      //     .then(res => response = res || {})
      //     .finally(() => {
      this.benefits = [
        {label: "CO₂减排", icon: "/center/es-co2.png", id: "coTwo"},
        {label: "累计节电", icon: "/center/es-ele.png", id: "economize"},
        {label: "累计收益", icon: "/center/es-price.png", id: "income"}
      ].map(({id, icon, label}) => {
        const {value, name} = response[id + "Val"] || {}
        return {value, unit: name, label, icon, id}
      })
      // })
    }
  }
}
</script>

<style lang="less" scoped>
.energy-benefits {
  display: flex;
  justify-content: space-between;
  height: 100%;
  width: 100%;
  align-items: center;
  padding-bottom: 10px;

  .es-item {
    display: flex;
    flex-direction: column;
    flex: 1;
    margin: 0 20px;
    align-items: center;
    padding-top: 10px;

    .value {
      font-size: 20px;
      line-height: 28px;
      font-weight: bold;
      -webkit-background-clip: text !important;
      color: transparent !important;

      &.coTwo {
        background: linear-gradient(180deg, #FFFFFF 0%, #15CC8D 100%);
      }

      &.economize {
        background: linear-gradient(180deg, #FFFFFF 0%, #027DC0 100%);
      }

      &.income {
        background: linear-gradient(180deg, #FFFFFF 0%, #FFBB33 100%);
      }

    }

    .unit {
      color: #FFFFFF;
      font-size: 12px;
      line-height: 12px;
    }

    .img-wrapper {
      width: 100%;
      margin-top: -12px;
    }

    img {
      width: 100%;
      object-fit: contain;
    }

    .label {
      color: #A3BECC;
      font-size: 12px;
      line-height: 12px;
      margin-top: -5px;
    }
  }
}
</style>
