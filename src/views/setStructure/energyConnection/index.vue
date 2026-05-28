<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" ref="form">
      <el-form-item v-if="isEndLoad || isSmallThreeBox || isCircuitBreaker" 
        label="父连接设置" prop="parentCombineCode">
        <iw-select-tree-with-tags :tree-data="parentCombineTree" :tree-props="treeProps" will-close :clearable="true"
          @checkChange="handleParentCombineCodeChange" ref="parentNodeSelect" :default-selected="defaultParentCombine"
          :selectDisabled="false" :default-expand-all="false"/>
      </el-form-item>
      <subConnection ref="sub" v-if="isCircuitBreaker"
      :domain="domain" @customEvent="customEvent" :currentSystem="currentSystem"></subConnection>
    </el-form>
  </info-layout>
</template>

<script>
import {isBreaker, isDistributionRoom, isXsx} from "utils/breakers"
import InfoLayout from "../basicInfo/infoLayout"
import IwSelectTreeWithTags from "components/iw/iwSelectTreeWithTags"
import subConnection from "./subConnection"
import {ENERGY_CONNECTE_CIRCUIT_BREAKER, ENERGY_CONNECTE_TYPE} from "utils/constants"
import {cloneDeep, find, forEach} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import api from "api"
import http from "http"

export default {
  components: {
    InfoLayout,
    IwSelectTreeWithTags,
    subConnection
  },
  props: {
    domain: {
      type: Object,
      default: () => ({})
    },
    tabValue: String,
    currentSystem: {},
    currentNodeDom: {}
  },
  data() {
    return {
      form: {},
      parentCombineTree: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainName",
        disabled: this.isDisabledNode
      },
      defaultParentCombine: "",
      subConList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    // 是否配电室
    isDistributionRoom() {
      return isDistributionRoom(this.domain.domainType)
    },
    // 是否断路器
    isCircuitBreaker() {
      return ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(this.domain.domainType)
    },
    // 末端负载
    isEndLoad() {
      // (是否末端负荷)：0无，1有
      if (this.domain.loadLine == 0) {
        return false
      }
      return true
    },
    // 是否小三箱
    isSmallThreeBox() {
      return this.domain.domainType == "XSX"
    },
    // 能源类型为电、水、天然气、蒸汽设备
    isEnergyType() {
      return this.domain.energyType == null ? false : ENERGY_CONNECTE_TYPE.includes(this.domain?.energyType)
    },
    // 小三箱父节点
    // eslint-disable-next-line vue/return-in-computed-property
    parentXsx() {
      if (isXsx(this.currentNodeDom?.parent?.data?.domainType) && isBreaker(this.domain?.domainType)) {
        return true
      }
    }
  },
  watch: {
    // "form.energyId"() {
    //   this.loadParentCombineTree()
    // },
    "form.paramList"() {
      this.defaultParentCombine = find(this.form?.paramList, ["paramKey", "parentCombineCode"])?.paramValue
    }
  },
  mounted() {
    this.loadInfo()
    this.loadParentCombineTree()
  },
  beforeDestroy() {
    this.cancelAllRequest()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    cancelAllRequest() {
      this.cancelRequest(api.queryParentCombineTree.url)
      this.cancelRequest(api.queryTabDetail.url)
      this.cancelRequest(api.verifyParentCombine.url)
      this.cancelRequest(api.combineCode.url)
    },
    isDisabledNode(data){
      // 父连接（只有断路器（塑壳，小段，框架，中压断路器）可选，其他和自身不可选）
      if (this.parentXsx) {
        // 在小三箱的情况下（把禁用放开）放开
        return !(ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(data.domainType)) && false
        || data.domainCode === this.domain.domainCode 
      }else{
        return !(ENERGY_CONNECTE_CIRCUIT_BREAKER.includes(data.domainType))
        && true || data.domainCode === this.domain.domainCode 
      }
    },
    loadInfo() {
      const {currentSystem: {systemCode, systemId}, tabValue} = this
      if (!this.domain.domainCode || !tabValue) {
        return
      }
      // 配电结构配置-获取节点（根据tabValue）获取tab下信息
      http(api.queryTabDetail, {domainCode: this.domain.domainCode, systemCode, tabValue, systemId})
        .then(res => {
          if (res) {
            const form = {...cloneDeep(this.form), ...this.domain, ...(res || {})}
            forEach(res.paramList, param => {
              this.$set(form, param.paramKey, param.paramValue)
            })
            this.form = form
          } else {
            this.form = {...this.form, ...this.domain}
          }
        })
        .catch(() => this.form = {...this.form, ...(this.domain || {})})
    },
    // 获取父连接的树（配电结构树-查询到指定区域类型的结构树）
    loadParentCombineTree() {
      http(api.queryParentCombineTree, {
        projectId: this.getStationCode,
        systemId: this.currentSystem.systemId,
        parent: 0
      }).then(res => this.parentCombineTree = res || [])
    },
    handleParentCombineCodeChange(option) {
      if (this.form.parentCombineCode !== option.domainCode) {
        const params = {domainCode: this.form.domainCode, parentCode: option.domainCode, projectId: this.getStationCode}
        http(api.verifyParentCombine, params)
          .then(data => {
            if (data?.verify) {
              this.form.parentCombineCode = option.domainCode
              this.defaultParentCombine = option.domainCode
            } else {
              this.defaultParentCombine = this.form.parentCombineCode
              this.$refs.parentNodeSelect.initDefaultSelected()
              this.$message.error("父连接区域不可循环设置")
            }
            this.$refs.form.validateField("parentCombineCode")
          })
      }
    },
    customEvent(data) {
      this.subConList = data
    },
    handleSubmit(callback) {
      const childCombineCodes = []
      this.subConList.map(item=>{
        childCombineCodes.push(item.domainCode)
      })
      let obj = {
        domainCode: this.domain.domainCode, // 当前节点区域编码(必传)
        parentCombineCode: this.defaultParentCombine, // 父连接区域编码
        childCombineCodes, // 子连接区域编码集合
        projectId: this.getStationCode // 项目id(必传)
      }
      http(api.combineCode, obj).then(res => {
        if (res?.length == 0) {
          this.$message({
            type: "success",
            message: "操作成功"
          })
          // this.loadParentCombineTree()
          // this.$refs.sub?.loadParentCombineTree()
          // this.$refs.sub?.getDisabledchildNodes()
        }else{
          this.$message({
            type: "error",
            message: "子连接区域配置错误！错误节点：" + res[0].domainName
          })
        }
      })
      callback()
    }
  }
}
</script>

<style scoped lang="less">
::v-deep .el-form {
  width: auto !important;
}

::v-deep .el-form-item__label {
  font-size: 16px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 600;
  color: var(--fontColorTitle) !important;
  margin-bottom: 10px;
}
</style>
