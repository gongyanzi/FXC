<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="110px" ref="form" :rules="rules">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="设备名称" prop="equipment.breakerName">
          <el-select v-model="form.equipment" placeholder="请选择" filterable value-key="breakerCode">
            <el-option v-for="(eq, i) in equipments" :key="i" :label="eq.breakerName" :value="eq"/>
          </el-select>
        </el-form-item>
        <el-form-item label="设备总称" prop="breakerLargeTypeName">
          <el-input v-model="form.breakerLargeTypeName" disabled/>
        </el-form-item>
        <el-form-item label="SN序列号" prop="propertyNumber">
          <el-input v-model="form.propertyNumber" disabled/>
        </el-form-item>
        <el-form-item label="设备型号" prop="model">
          <el-input v-model="form.model" disabled/>
        </el-form-item>
        <el-form-item label="是否重点设备" prop="isImportant">
          <el-radio-group v-model="form.isImportant">
            <el-radio label="1">是</el-radio>
            <el-radio label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="设备图片" prop="pic">
          <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950"/>
        </el-form-item>
      </div>
<!--      <span class="title">分接设置</span>-->
<!--      <div class="field-group inline groupFlex">-->
<!--        <div>-->
<!--          <el-form-item label="高压侧" prop="highTap">-->
<!--            <iw-select-tree-with-tags :tree-data="treeData" :tree-props="treePropsHight" @checkChange="updateHighTap"-->
<!--                                      :default-selected="defaultTapping.high" ref="highSideTree"/>-->

<!--          </el-form-item>-->
<!--          <div class="warnInfo" v-if="showHigh">-->
<!--            <i class="el-alert__icon el-icon-warning"></i>-->
<!--            <div>-->
<!--              <span>{{ higtBYQObj.targetPdgDomainName }}</span> 已被-->
<!--              <span>{{ higtBYQObj.targetTreeDeviceDomainName }}</span>-->
<!--              {{ higtBYQObj.targetDeviceLevel }}绑定-->
<!--            </div>-->

<!--          </div>-->

<!--        </div>-->
<!--        <div>-->
<!--          <el-form-item label="低压侧" prop="lowTap">-->
<!--            <iw-select-tree-with-tags :tree-data="treeData" :tree-props="treePropsLow" @checkChange="updateLowTap"-->
<!--                                      :default-selected="defaultTapping.low" ref="lowSideTree"/>-->

<!--          </el-form-item>-->
<!--          <div class="warnInfo" v-if="showLow">-->
<!--            <i class="el-alert__icon el-icon-warning"></i>-->
<!--            <div>-->
<!--              <span>{{ lowBYQObj.targetPdgDomainName }}</span> 已被-->
<!--              <span>{{ lowBYQObj.targetTreeDeviceDomainName }}</span>-->
<!--              {{ lowBYQObj.targetDeviceLevel }}绑定-->
<!--            </div>-->

<!--          </div>-->
<!--        </div>-->
<!--      </div>-->

      <div class="field-group inline">
        <span class="title">安装信息</span>
        <el-form-item label="安装公司" prop="installCompany">
          <el-input v-model="form.installCompany" :maxength="30" disabled/>
        </el-form-item>
        <el-form-item label="安装日期" prop="installDate">
          <el-date-picker v-model="form.installDate" type="date" value-format="yyyy-MM-dd" placeholder="选择日期"/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"
import {mapGetters} from "vuex"
import api from "api"
import http from "http"
import {find} from "lodash"
// import IwSelectTreeWithTags from "../../../components/iw/iwSelectTreeWithTags"
import {DOMAIN_CATEGORY, EQUIPMENT_TYPE} from "../../../utils/constants"
import {DatePicker} from "element-ui"
import {isCabinet, isLoop} from "utils/breakers"

const disableTypeNodes = [
  DOMAIN_CATEGORY.PROJECT.type, DOMAIN_CATEGORY.BUILDING.type, DOMAIN_CATEGORY.FLOOR.type, DOMAIN_CATEGORY.ROOM.type,
  DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type, EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type, EQUIPMENT_TYPE.LOOP.type
]

export default {
  name: "transformerBasicInfo",
  mixins: [basicInfo],
  components: {
    // IwSelectTreeWithTags,
    elDatePicker: DatePicker
  },
  data() {
    return {
      rules: {
        "equipment.breakerName": [{required: true, trigger: "blur", message: "请选择设备"}],
        "breakerLargeTypeName": [{required: true, trigger: "blur", message: "请输入设备总称"}],
        isImportant: [{required: true, trigger: "blur", message: "请选择是否重点设备"}]
      },
      equipments: [],
      form: {equipment: {}},
      treeData: [],
      defaultTapping: {high: "", low: ""},
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainName"
      },
      higtBYQList: [],
      lowBYQList: [],
      higtBYQObj: {},
      lowBYQObj: {},
      currentHighCabinet: {},
      currentLowCabinet: {}
    }
  },
  mounted() {
    this.loadEquipments()
    this.loadAssetsTree()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    treePropsLow() {
      return {
        ...this.treeProps,
        disabled: (data) => {
          return disableTypeNodes.includes(data.domainType) || this.higtBYQList.includes(data?.domainCode)
        }
      }
    },
    treePropsHight() {
      return {
        ...this.treeProps,
        disabled: (data) => {
          return disableTypeNodes.includes(data.domainType) || this.lowBYQList.includes(data?.domainCode)
        }
      }
    },
    showHigh() {
      return Boolean(this.higtBYQObj.targetTreeDeviceDomainCode)
          && !(this.higtBYQObj?.targetTreeDeviceDomainCode === this.domain?.domainCode)
    },
    showLow() {
      return Boolean(this.lowBYQObj.targetTreeDeviceDomainCode)
          && !(this.lowBYQObj?.targetTreeDeviceDomainCode === this.domain?.domainCode)
    }
  },
  methods: {
    saveSuccess() {
      this.higtBYQObj = {}
      this.lowBYQObj = {}
    },
    updateHighTap(option) {
      this.form.highVoltage = option?.domainCode
      if (!option) {
        this.higtBYQObj = {}
      } else {
        let info = {
          domainCode: this.domain.domainCode,
          highVoltage: this.form.highVoltage
        }
        this.voltagecheck(info, "higtBYQObj")
      }

    },
    faterCode(list, domain) {
      if (domain) {
        list.push(domain.domainCode)
        domain.cateDomainTreeVoList?.forEach(child => this.faterCode(list, child))
      }
    },
    voltagecheck(info, name) {
      http(api.voltagecheck, info)
        .then(res => {
          this[name] = res[0] || {}
        }).catch(() => this[name] = {})
    },
    updateLowTap(option) {
      this.form.lowVoltage = option?.domainCode
      if (!option) {
        this.lowBYQObj = {}
      } else {
        let info = {
          domainCode: this.domain.domainCode,
          lowerVoltage: this.form.lowVoltage
        }
        this.voltagecheck(info, "lowBYQObj")
      }
    },
    loadAssetsTree() {
      http(api.queryTransformerTappingTree, {projectId: this.getStationCode})
        .then(res => this.treeData = res || [])
        .catch(() => this.treeData = [])
    },
    loadEquipments() {
      http(api.queryNodeEquipments, {domainCode: this.domain.domainCode})
        .then(res => this.equipments = res || [])
        .catch(() => this.equipments = [])
        .finally(() => {
          const equipment = find(this.equipments, ["breakerCode", this.domain.breakerCode]) || {}
          this.$set(this.form, "equipment", equipment)
        })
    },
    handleDomainChange() {
      this.loadEquipments()
    },
    getParentCabinet(breakerNode) {
      const parentNodeData = breakerNode?.parent?.data
      const grandParentNodeData = breakerNode?.parent?.parent?.data
      if (isCabinet(parentNodeData?.domainType)) {
        return parentNodeData
      } else if (isLoop(parentNodeData?.domainType) && isCabinet(grandParentNodeData?.domainType)) {
        return grandParentNodeData
      }
      return {}
    },
    currentLowCabinetFun() {
      this.currentLowCabinet = this.getParentCabinet(this.$refs?.lowSideTree?.getNode(this.form?.lowVoltage))
      const lowDisabled = []
      if (this.currentLowCabinet) {
        this.faterCode(lowDisabled, this.currentLowCabinet)
      }
      this.lowBYQList = lowDisabled
    },
    currentHigtCabinetFun() {
      let highNode = this.$refs?.highSideTree?.getNode(this.form?.highVoltage)
      this.currentHighCabinet = this.getParentCabinet(highNode)
      const highDisabled = []
      if (this.currentHighCabinet) {
        this.faterCode(highDisabled, this.currentHighCabinet)
      }
      this.higtBYQList = highDisabled
    }
  },
  watch: {
    treeData() {
      this.$nextTick(() => {
        this.currentHigtCabinetFun()
        this.currentLowCabinetFun()
      })
    },
    form() {
      this.defaultTapping = {high: this.form.highVoltage || "", low: this.form.lowVoltage || ""}
    },
    "form.highVoltage"() {
      this.$nextTick(() => {
        this.currentHigtCabinetFun()
      })
    },
    "form.lowVoltage"() {
      this.$nextTick(() => {
        this.currentLowCabinetFun()
      })
    }
  }
}
</script>

<style scoped lang="less">
.groupFlex {
  display: flex;

  > div {
    flex: 0.33;

  }

  .el-form-item {
    width: 100% !important;
    margin-bottom: 5px;
  }
}

.warnInfo {
  display: flex;
  align-items: baseline;

  > i {
    color: var(--warn);
    margin-right: 5px;
  }

  span {
    color: var(--themeColor);
  }

  margin-left: 35px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  color: var(--fontColorTitle);
  line-height: 18px;
  margin-bottom: 24px;
  margin-top: 16px;
  display: block
}
</style>
