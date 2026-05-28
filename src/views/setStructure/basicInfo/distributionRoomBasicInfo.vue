<template>
  <info-layout @submit="handleSubmit">
    <el-form :model="form" size="small" label-width="100px" :rules="rules" ref="form">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="配电室名称" prop="nodeName">
          <el-input v-model="form.nodeName" :maxlength="30"/>
        </el-form-item>
        <div class="position-wrapper">
          <el-form-item prop="position" label-width="0" class="position2">
            <el-col :span="12">
              <el-form-item label="经度">
                <el-input v-model="form.positionX"/>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="纬度">
                <el-input v-model="form.positionY"/>
              </el-form-item>
            </el-col>
          </el-form-item>
          <el-tooltip class="item" effect="dark" content="打点" placement="top">
            <i class="el-icon-location-outline" @click="handlePositionClick"/>
          </el-tooltip>
          <location-modal :visible.sync="positionModalVisible" title="配电室打点" @submit="handleLocationChange"
                          :position="position" address-disabled/>
        </div>

        <el-form-item label="图片" prop="area">
          <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950"/>
        </el-form-item>
      </div>

      <div class="field-group inline">
        <span class="title">配置参数</span>
        <el-form-item label="电压等级" prop="voltageLevel">
          <el-select v-model="form.voltageLevel" placeholder="请选择" filterable multiple collapse-tags>
            <el-option v-for="level in voltageLevels" :key="level" :label="`${level} kV`" :value="level"/>
          </el-select>
        </el-form-item>
        <el-form-item label="申报需量" prop="declareDemand">
          <iw-input-with-unit v-model="form.declareDemand" type="number" unit="kW" :max-length="10"/>
        </el-form-item>
      </div>

      <div class="field-group">
        <span class="title">单线图</span>
        <el-form-item label="系统总线图" prop="systemBusImage">
          <el-input v-model="form.systemBusImage" :maxlength="200"/>
        </el-form-item>
        <el-form-item label="中压系统图" prop="systemMediumImage">
          <el-input v-model="form.systemMediumImage" :maxlength="200"/>
        </el-form-item>
        <el-form-item label="低压系统图" prop="systemLowImage">
          <el-input v-model="form.systemLowImage" :maxlength="200"/>
        </el-form-item>
      </div>

      <div class="field-group inline">
        <span class="title">安装信息</span>
        <el-form-item label="安装公司" prop="installCompany">
          <el-input v-model="form.installCompany" :maxlength="30" disabled/>
        </el-form-item>
        <el-form-item label="安装日期" prop="installDate">
          <el-date-picker v-model="form.installDate" type="date" value-format="yyyy-MM-dd" placeholder="选择日期"/>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import {DatePicker, Tooltip} from "element-ui"
import basicInfo from "./basicInfoScript"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import {REGEX_POSITIVE_NUMBER} from "utils/rules"
import LocationModal from "view/setStructure/basicInfo/locationModal.vue"

export default {
  name: "DistributionRoomBasicInfo",
  mixins: [basicInfo],
  components: {
    IwInputWithUnit,
    elDatePicker: DatePicker,
    elTooltip: Tooltip,
    LocationModal
  },
  data() {
    return {
      rules: {
        nodeName: [{required: true, trigger: "blur", message: "请输入建筑名称"}],
        voltageLevel: [{required: true, trigger: "blur", message: "请输入电压等级"}],
        declareDemand: [{pattern: REGEX_POSITIVE_NUMBER, message: "申报需量须为正数", trigger: "blur"}]
      },
      voltageLevels: ["0.4", "10", "35"],
      positionModalVisible: false
    }
  },
  computed: {
    position() {
      return [this.form.positionX, this.form.positionY]
    }
  },
  methods: {
    handlePositionClick() {
      this.positionModalVisible = true
    },
    handleLocationChange(position) {
      this.form.positionX = position?.positionX
      this.form.positionY = position?.positionY
      this.positionModalVisible = false
    }
  }
}
</script>

<style scoped lang="less">
.position-wrapper {
  display: flex;
  align-items: center;

  i.el-icon-location-outline {
    font-size: 28px;
    line-height: 32px;
    margin-left: 12px;
    margin-bottom: 18px;
    cursor: pointer;
  }
}

.el-col .el-form-item {
  width: 100% !important;
}
</style>
