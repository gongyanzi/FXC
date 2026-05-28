import api from "api"
import http from "http"
import {mapGetters} from "vuex"

export const MODAL_TYPE = {
  ADD: {
    action: "新增",
    title: "新增设备"
  },
  EDITE: {
    action: "编辑",
    title: "编辑设备"
  }
}
export default {

  name: "equipmentJs",
  props: {},

  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      isModalVisible: false,
      selectorData: [],
      largeGroups: [],
      modalType: MODAL_TYPE.ADD,
      formData: {}
    }
  },

  methods: {
    getSelectorData() {
      http(api.getBeakerLargeTypeList2)
        .then(res => this.selectorData = res || [])
    },
    getBeakerGroupList() {
      http(api.getBeakerGroupList)
        .then(res => this.largeGroups = res || [])
    },
    openEditeModal(breaker) {
      this.openBreakerModal(breaker, MODAL_TYPE.EDITE)
    },
    openBreakerModal(breaker, modalType) {
      this.formData = breaker
      this.modalType = modalType
      this.isModalVisible = true
    },
    closeBreakerModal() {
      this.isModalVisible = false
    },

    alertSuccess(msg) {
      this.$message({
        type: "success",
        message: msg + "成功"
      })
    }
  },
  mounted() {
    this.getBeakerGroupList()
    this.getSelectorData()
  },
  watch: {}
}
