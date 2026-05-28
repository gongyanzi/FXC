<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="110px" ref="form" :rules="rules">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="设备名称" prop="equipment.breakerName">
          <el-select v-model="form.equipment" placeholder="请选择" filterable value-key="breakerCode">
            <el-option v-for="(eq, i) in equipments" :key="i" :label="eq.breakerName" :value="eq" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备总称" prop="breakerLargeTypeName">
          <el-input v-model="form.breakerLargeTypeName" disabled />
        </el-form-item>
        <el-form-item label="SN序列号" prop="propertyNumber">
          <el-input v-model="form.propertyNumber" disabled />
        </el-form-item>
        <el-form-item label="设备型号" prop="model">
          <el-input v-model="form.model" disabled />
        </el-form-item>
        <el-form-item label="设备地址" v-if="isCanCommunicate">
          <el-input :value="form?.equipment?.breakerAddress" :maxlength="30" placeholder="请输入设备地址" disabled/>
        </el-form-item>
        <el-form-item label="网关地址" v-if="isCanCommunicate">
          <el-input :value="gatewayAddress" disabled></el-input>
        </el-form-item>
        <el-form-item label="是否重点设备" prop="isImportant">
          <el-radio-group v-model="form.isImportant">
            <el-radio label="1">是</el-radio>
            <el-radio label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <!--        <el-form-item label="额定功率" prop="ratedPower" v-if="hasRatedPower">-->
        <!--          <iw-input-with-unit unit="kW" type="number" :max-length="30" v-model="form.ratedPower"/>-->
        <!--        </el-form-item>-->
        <el-form-item v-if="hasEnergyType" label="能源类型" prop="energyType">
          <el-select v-model="form.energyType" placeholder="请选择" disabled>
            <el-option v-for="type in energyTypes" :key="type.energyId" :label="type.energyName" :value="type.energyCode" />
          </el-select>
        </el-form-item>

        <el-form-item label="子系统" prop="systemId">
          <el-select v-model="form.systemId" style="width: 100%">
            <el-option v-for="option in energyOptions" :key="option.systemId" :value="option.systemId" :label="option.systemName" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <iw-input-with-unit v-model="form.sort" type="number"/>
        </el-form-item>
        <el-form-item label-width="0" class="pics">
          <div class="images-wrapper">
            <el-form-item label="设备图片" prop="pic">
              <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950" />
            </el-form-item>
            <el-form-item v-if="hasOpenClosePic" label="分闸图片" prop="openPic" label-width="80px">
              <image-upload :pic="form.openPic" size="small" @change="handleOpenImgChange" :img-size="950" hide-size-text />
            </el-form-item>
            <el-form-item v-if="hasOpenClosePic" label="合闸图片" prop="closePic" label-width="80px">
              <image-upload :pic="form.closePic" size="small" @change="handleCloseImgChange" :img-size="950" hide-size-text />
            </el-form-item>
          </div>
        </el-form-item>
      </div>

      <div class="field-group inline">
        <span class="title">配置参数</span>
        <el-form-item label="一级设备" prop="primaryEquipmentByq" v-if="hasPrimaryEquipmentByq">
          <iw-select-tree-with-tags :tree-data="treeData" :tree-props="treePropsCNX" @checkChange="updateTap" :default-selected="defaultTapping" ref="byqTree" />
        </el-form-item>
        <el-form-item label="负荷线路" prop="loadType" v-if="hasLoadType">
          <el-select v-model="form.loadType" placeholder="请选择" filterable value-key="value" clearable>
            <el-option v-for="type in loadTypes" :key="type.energyProjectSubId" :label="type.energySubName" :value="type.energyProjectSubId" />
          </el-select>
        </el-form-item>
        <el-form-item label="负荷等级" prop="burdenType" v-if="hasBurdenType">
          <el-select v-model="form.burdenType" placeholder="请选择" filterable value-key="value">
            <el-option v-for="type in burdenTypes" :key="type.dictKey" :label="type.dictValue" :value="type.dictKey" />
          </el-select>
        </el-form-item>
      </div>

      <div class="field-group inline">
        <span class="title">安装信息</span>
        <el-form-item label="安装公司" prop="installCompany">
          <el-input v-model="form.installCompany" :maxlength="30" disabled/>
        </el-form-item>
        <el-form-item label="安装日期" prop="installDate">
          <el-date-picker v-model="form.installDate" type="date" value-format="yyyy-MM-dd" placeholder="选择日期" />
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"
import {DISABLED_PARENT_COMBINE_NODE, EQUIPMENT_TYPE, SUPPORT_OPEN_CLOSE_DOMAINS, DOMAIN_CATEGORY} from "utils/constants"
import {DatePicker} from "element-ui"
import api from "api"
import http from "http"
import {find, includes} from "lodash"
import {mapGetters} from "vuex"
import IwSelectTreeWithTags from "../../../components/iw/iwSelectTreeWithTags"
import IwInputWithUnit from "../../../components/iw/iwInputWithUnit"
import {REGEX_POSITIVE_INT} from "utils/rules"
const disableTypeNodes = [
  DOMAIN_CATEGORY.PROJECT.type, DOMAIN_CATEGORY.BUILDING.type, DOMAIN_CATEGORY.FLOOR.type, DOMAIN_CATEGORY.ROOM.type,
  DOMAIN_CATEGORY.DISTRIBUTION_ROOM.type, EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type, EQUIPMENT_TYPE.LOOP.type
]

export default {
  name: "equipmentBasicInfo",
  mixins: [basicInfo],
  components: {
    elDatePicker: DatePicker,
    IwSelectTreeWithTags,
    IwInputWithUnit
  },
  data() {
    return {
      rules: {
        "equipment.breakerName": [{required: true, trigger: "blur", message: "请选择设备"}],
        breakerLargeTypeName: [{required: true, trigger: "blur", message: "请输入设备总称"}],
        isImportant: [{required: true, trigger: "blur", message: "请选择是否重点设备"}],
        energyType: [{required: true, trigger: "blur", message: "请选择能源类型"}],
        // loadType: [{required: true, trigger: "blur", message: "请选择负荷线路"}],
        burdenType: [{required: true, trigger: "blur", message: "请选择负荷等级"}],
        ratedPower: [{required: true, trigger: "blur", message: "请输入额定功率"}],
        parentCombineCode: [{required: true, trigger: "blur", message: "请选择父连接区域"}],
        sort: [{pattern: REGEX_POSITIVE_INT, message: "排序须为正整数", trigger: "blur"}]
      },
      equipments: [],
      loadTypes: [],
      burdenTypes: [],
      enableBurdenEq: [
        EQUIPMENT_TYPE.ZYDLQ.type, EQUIPMENT_TYPE.NDM.type, EQUIPMENT_TYPE.NDB.type,
        EQUIPMENT_TYPE.NDW.type, EQUIPMENT_TYPE.ZHJDBHQ.type, EQUIPMENT_TYPE.DB.type
      ],
      form: {equipment: {}},
      energyTypes: [],
      treeProps: {
        children: "cateDomainTreeVoList",
        label: "domainName",
        disabled: (data) => DISABLED_PARENT_COMBINE_NODE.includes(data.domainType)
          || data.domainCode === this.domain.domainCode
      },
      treeData: [],
      defaultTapping: "",
      treePropsCNX: {
        children: "cateDomainTreeVoList",
        label: "domainName",
        disabled: (data) => {
          return disableTypeNodes.includes(data.domainType)
        }
      },
      defaultParentCombine: ""
    }
  },
  computed: {
    hasOpenClosePic() {
      return includes(SUPPORT_OPEN_CLOSE_DOMAINS, this.domain.domainType)
    },
    hasBurdenType() {
      return includes(this.enableBurdenEq, this.domain.domainType)
    },
    hasPrimaryEquipmentByq() {
      return !!this.form?.equipment?.primaryEquipmentByqEnable
    },
    hasLoadType() {
      return !!this.form?.equipment?.loadTypeConfig && EQUIPMENT_TYPE.CNX.type != this.form?.equipment?.domainType
    },
    hasEnergyType() {
      return !!this.form.equipment && !!this.form.energyType
    },
    isCanCommunicate() {
      return !!this.form?.equipment?.communicationFlag
    },
    gatewayAddress() {
      const {topicPrefix, gatewayAddress} = this.form?.equipment || {}
      return (topicPrefix || "-- ") + ": " + (gatewayAddress || "--")
    },
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.loadEnergyTypes()
    this.loadEquipments()
    this.loadAssetsTree()
  },
  methods: {
    loadAssetsTree() {
      http(api.queryByqDomainTree, {projectId: this.getStationCode})
        .then(res => this.treeData = res || [])
        .catch(() => this.treeData = [])
    },
    updateTap(option) {
      console.log(option)
      this.form.primaryEquipmentByq = option?.domainCode
    },
    handleParentCombineCodeChange(option) {
      if (this.form.parentCombineCode !== option.domainCode) {
        const params = {domainCode: this.form.domainCode, parentCode: option.domainCode, projectId: this.getStationCode}
        http(api.verifyParentCombine, params)
          .then(data => {
            if (data?.verify) {
              this.form.parentCombineCode = option.domainCode
            } else {
              this.defaultParentCombine = this.form.parentCombineCode
              this.$refs.parentNodeSelect.initDefaultSelected()
              this.$message.error("父连接区域不可循环设置")
            }
            this.$refs.form.validateField("parentCombineCode")
          })
      }
    },
    loadEnergyTypes() {
      http(api.getBeakerLargeTypeEnergyList, {breakerLargeType: this.domain.breakerLargeType}).then(res => {
        this.energyTypes = res || []
      }).catch(() => this.energyTypes = [])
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
    handleOpenImgChange(img) {
      this.handleImgChange(img, "openPic")
    },
    handleCloseImgChange(img) {
      this.handleImgChange(img, "closePic")
    },
    handleDomainChange() {
      this.loadEquipments()
    },
    loadLoadTypes() {
      if (this.hasEnergyType) {
        const {getStationCode: projectId, domain: {domainCode}} = this
        http(api.findDomainEnergySubTypes, {projectId, domainCode})
          .then(res => this.loadTypes = res || [])
      }
    }
  },
  watch: {
    hasBurdenType: {
      handler() {
        if (!this.burdenTypes.length && this.hasBurdenType) {
          this.loadDictTypes("burden_type", "burdenTypes")
        }
      },
      immediate: true
    },
    "form.paramList"() {
      this.defaultParentCombine = find(this.form?.paramList, ["paramKey", "parentCombineCode"])?.paramValue
    },
    "form.energyType"() {
      this.loadLoadTypes()
    },
    "form.primaryEquipmentByq"() {
      if (this.form?.primaryEquipmentByq) {
        this.defaultTapping = this.form.primaryEquipmentByq
      }
    }
  }
}
</script>

<style scoped lang="less">
.images-wrapper {
  display: flex;
  width: 66.6%;
  justify-content: space-between;

  .el-form-item {
    width: fit-content !important;
  }
}

.field-group:has(.title:only-child) {
  display: none;
}
</style>
