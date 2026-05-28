import InfoLayout from "./infoLayout"
import ImageUpload from "../../common/imgUp/ImageUpload"
import api from "api"
import http from "http"
import {cloneDeep, forEach, get} from "lodash"
import {mapMutations} from "vuex"

export default {
  components: {
    InfoLayout,
    ImageUpload
  },
  props: {
    domain: {
      type: Object,
      default: () => ({})
    },
    tabValue: String,
    currentSystem: {}
  },
  mounted() {
    this.loadInfo()
  },
  data() {
    return {
      form: {},
      detail: {},
      energyOptions: []
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    loadInfo() {
      const {currentSystem: {systemCode, systemId}, tabValue} = this
      if (!this.domain.domainCode || !tabValue) {
        return
      }
      this.cancelRequest(api.queryTabDetail.url)
      http(api.queryTabDetail, {domainCode: this.domain.domainCode, systemCode, tabValue, systemId})
        .then(res => {
          if (res) {
            this.detail = {...(res || {})}
            const form = {...cloneDeep(this.form), ...this.domain, ...(res || {})}
            forEach(res.paramList, param => {
              this.$set(form, param.paramKey, param.paramValue)
              if(param.paramKey == "voltageLevel"){
                form.voltageLevel =  param.paramValue.split("/").map(String)
              }
            })
            this.form = form
          } else {
            this.form = {...this.form, ...this.domain}
          }
        })
        .catch(() => this.form = {...this.form, ...(this.domain || {})})
    },
    handleSubmit(completeCallback) {
      if (this.$refs.form) {
        this.$refs.form.validate(isValid => {
          if (isValid) {
            forEach(this.form.paramList, param => {
              param.paramValue = this.form[param.paramKey]
              if(param.paramKey == "voltageLevel"){
                param.paramValue =  param.paramValue.join("/")
              }
            })
            //学校组态链接若无前端新增
            if(!this.form.paramList.find(item => item.paramKey === "schoolUrl" && this.form.schoolUrl)){
              const {currentSystem: {systemId}} = this
              this.form.paramList.push({
                paramCode: null,
                paramKey: "schoolUrl",
                paramType: "2",
                paramUnit: null,
                paramValue: this.form.schoolUrl,
                systemId: systemId
              })
            }
            Object.keys(this.detail).forEach(key => {
              this.detail[key] = this.form[key]
            })
            http(api.saveTabDetail, this.detail)
              .then(isSuccess => {
                let messageHigt = ""
                let messageLow = ""
                if (this.showHigh) {
                  messageHigt = "查看" + this.higtBYQObj.targetTreeDeviceDomainName + "," + this.higtBYQObj.targetDeviceLevel + "配置的设备被清空"
                }
                if (this.showLow) {
                  messageLow = "查看" + this.lowBYQObj.targetTreeDeviceDomainName + "," + this.lowBYQObj.targetDeviceLevel + "配置的设备被清空"
                }
                if (isSuccess) {
                  this.$message.success("保存成功" + (this.showHigh ? "," : "") + messageHigt + (this.showLow ? "," : "") + messageLow)
                  this.$nextTick(() => {
                    this.saveSuccess?.()
                  })

                  this.$emit("saveSuccess")
                }
              }).finally(completeCallback)
          } else {
            completeCallback()
            this.$nextTick(() => {
              let error = this.$refs.form.$el.getElementsByClassName("el-form-item is-error")
              if (error && error[0]) {
                error[0].scrollIntoView()
              }
            })
          }
        })
      } else {
        completeCallback()
      }
    },
    handleImgChange(img, key = "pic") {
      this.form[key] = img
    },
    handleDomainChange() {
    },
    loadDictTypes(dictCode, dataKey) {
      http(api.queryDictSubList, {dictCode})
        .then(res => this[dataKey] = res || [])
        .catch(() => this[dataKey] = [])
    }
  },
  watch: {
    domain() {
      if (this.domain.domainCode) {
        this.loadInfo()
        this.handleDomainChange()
      }
    },
    "form.equipment"(newV, oldV) {
      if (get(newV, "breakerCode") !== get(oldV, "breakerCode")) {
        this.form = {...this.form, ...(this.form.equipment || {})}
      }
    },
    "form.breakerLargeType"() {
      if (this.form?.breakerLargeType) {
        http(api.typeSystems, {breakerLargeType: this.form.breakerLargeType}).then(res => {
          this.energyOptions = res
          // 子系统匹配不到不显示
          if (!(this.energyOptions.find(item => item.systemId == this.form.systemId))) {
            this.form.systemId = null
          } else {
            this.form.systemId = this.energyOptions.find(item => item.systemId == this.form.systemId)?.systemId
          }
        })
      }
    },
    "form.systemId"() {
      if (this.form.systemId && this.energyOptions.length) {
        if (!(this.energyOptions.find(item => item.systemId == this.form.systemId))) {
          this.form.systemId = null
        } else {
          this.form.systemId = this.energyOptions.find(item => item.systemId == this.form.systemId)?.systemId
        }
      }
    }
  }
}
