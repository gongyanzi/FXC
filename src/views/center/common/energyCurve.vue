<template>
  <card-layout title="能耗曲线">
    <dropdown slot="card-title" :options="dateTypes" :selected="dateType" @change="changeDateType"/>
    <div class="energy-curve">
<!--      <div class="energy-types">-->
<!--        <span v-for="type in energyTypes" :key="type.value"-->
<!--              :class="{'is-active': energyType === type.value}" class="energy-type"-->
<!--              @click="energyType = type.value">{{ type.name }}</span>-->
<!--      </div>-->
      <energyChoose class="energy-types" :energyTypes="energyTypes" :energyType.sync="energyType"/>
      <lines v-if="hasData" :color-list="colors" :datas="chartData" :unit="unit" leftng='14%' smooth
             :custom-option="customOption" @legendChanged="legendChanged"/>
      <div v-else class="nodata">暂无数据</div>
    </div>
  </card-layout>
</template>

<script>
import Lines from "./line"
import Dropdown from "./dropdown"
import bus from "../../../components/common/bus"
import api from "api"
import http from "http"
import CardLayout from "./cardLayout"
import {find, keys, orderBy} from "lodash"
import energyChoose from "view/center/common/energyChoose.vue"

export default {
  name: "energyCurve",
  components: {
    energyChoose,
    Lines,
    Dropdown,
    CardLayout
  },
  data() {
    return {
      colors: [
        "rgba(3, 197, 250, 1)",
        "rgba(0, 255, 213, 1)"
      ],
      dateTypes: [
        {value: "3", name: "今日", legends: ["昨日", "今日"]},
        {value: "2", name: "近一月", legends: ["上月", "本月"]},
        {value: "1", name: "近一年", legends: ["去年", "今年"]}
      ],
      dateType: "2",
      chartData: {},
      unit: "",
      stagingUnit: "",
      energyType: "",
      customOption: {
        legend: {
          left: 0
        },
        grid: {left: 8}
      }
    }
  },
  props: {
    energyTypes: Array
  },
  computed: {
    activeDateType() {
      return find(this.dateTypes, ["value", this.dateType])
    },
    hasData() {
      return !!this.chartData.xlist && !!this.chartData.xlist.length
    }
  },
  mounted() {
    bus.$on("refreshCenterCardPer15Min", this.loadData)
  },
  methods: {
    legendChanged(params){
      const keys = Object.values(params)
      let result = keys.some((item)=>{
        return item == true
      })
      if (result) {
        this.unit = this.stagingUnit
      }else{
        this.unit = ""
      }
    },
    changeDateType(dateType) {
      this.dateType = dateType
    },
    loadData() {
      http(api.groupHomeEnergyTrend, {type: this.dateType, energyType: this.energyType}).then(res => {
        const ymap = {}
        orderBy(keys(res.ymap)).forEach((key, i) => ymap[this.activeDateType.legends[i]] = res.ymap[key])
        this.chartData = {...(res || {}), ymap}
        this.unit = res?.unit || ""
        this.stagingUnit = res?.unit
      })
    }
  },
  watch: {
    dateType() {
      this.loadData()
    },
    energyTypes: {
      immediate: true,
      handler() {
        this.energyType = this.energyTypes?.[0]?.value
      }
    },
    energyType: {
      immediate: true,
      handler() {
        if (this.energyType) {
          this.loadData()
        } else {
          this.chartData = {}
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.energy-curve {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.card-header-filters {
  position: absolute;
  right: 20px;
  top: 0;
  margin-top: 4%;
}

.energy-types {
  position: absolute;
  right: 16px;
  z-index: 999;
}
</style>
