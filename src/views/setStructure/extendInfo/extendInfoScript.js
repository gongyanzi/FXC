import ExtendInfoLayout from "./extendInfoLayout"
import basicInfoScript from "../basicInfo/basicInfoScript"

export default {
  components: {ExtendInfoLayout},
  props: {
    domain: {
      type: Object,
      default: () => ({})
    },
    systems: []
  },
  mixins: [basicInfoScript],
  computed: {
    isEleSystem() {
      return this.currentSystem?.systemKey === "electric"
    },
    isPvSystem() {
      return this.currentSystem?.systemKey === "phc"
    },
    isCharging() {
      return this.currentSystem?.systemKey === "charging"
    },
    isWaterSystem() {
      return this.currentSystem?.systemKey === "water"
    },
    isEnergyStorage(){
      return this.currentSystem?.systemKey === "storage"
    },
    isFireSystem() {
      return this.currentSystem?.systemKey === "fire"
    },
    isReligionSystem() {
      return this.currentSystem?.systemKey === "religion"
    }
  },
  methods: {
    changeSystem(system) {
      this.$emit("changeSystem", system)
    }
  },
  watch: {
    currentSystem() {
      this.loadInfo()
    }
  }
}
