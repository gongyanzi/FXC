<template>
  <info-layout @submit="handleRoomSubmit">
    <el-form :model="form" size="small" label-width="120px" ref="form" :rules="rules">
      <div class="field-group">
        <span class="title">基本信息</span>
        <el-form-item label="房间名称" prop="nodeName">
          <el-input v-model="form.nodeName" :maxlength="30"/>
        </el-form-item>
        <el-form-item label="人员数量" prop="peopleNumber">
          <iw-input-with-unit v-model="form.peopleNumber" unit="人" type="number"/>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <iw-input-with-unit v-model="form.sort" type="number"/>
        </el-form-item>
        <el-form-item label="图片" prop="area">
          <image-upload :pic="form.pic" size="small" @change="handleImgChange" :img-size="950"/>
        </el-form-item>
      </div>

      <div class="field-group">
        <span class="title">消防信息</span>
        <el-form-item label="房间类型" prop="roomType">
          <el-select v-model="form.roomType" placeholder="请选择" filterable clearable
                     no-match-text="可在”基础数据”中添加房间类型" no-data-text="可在”基础数据”中添加房间类型">
            <el-option v-for="type in roomTypes" :key="type.domainType" :label="type.domainTypeName"
                       :value="type.domainType"/>
          </el-select>
        </el-form-item>
        <div class="form-item-row-wrapper">
          <el-form-item label="房间坐标">
            <el-form-item label="" prop="positionX">
              <el-input v-model="form.positionX" placeholder="经度"/>
            </el-form-item>
            <el-form-item label="" prop="positionY">
              <el-input v-model="form.positionY" placeholder="纬度"/>
            </el-form-item>
          </el-form-item>
          <el-tooltip class="item" effect="dark" content="地图打点" placement="top">
            <i class="el-icon-location-outline" @click="handlePositionClick"/>
          </el-tooltip>
          <location-modal :visible.sync="showLocationModal" title="房间打点" :position="position"
                          @submit="handleLocationChange" :address="form.roomAddress"/>
          <el-alert v-if="!form.positionX || !form.positionY" title="建议设置房间坐标，否则会影响首页和小程序信息展示"
                    type="warning" :closable="false"/>
        </div>
        <el-form-item label="房间地址" prop="stationAddress">
          <el-input v-model="form.roomAddress"/>
        </el-form-item>
        <div class="form-item-row-wrapper" v-if="firstContactorEnabled">
          <el-form-item >
            <iw-tooltip slot="label" :content="contactorLabel.first" class="label-tooltip">
              <span>{{contactorLabel.first}}</span>
            </iw-tooltip>
            <el-form-item label="">
              <el-input v-model="form.firstContactorName" placeholder="姓名" prefix-icon="el-icon-user"/>
            </el-form-item>
            <el-form-item label="">
              <el-input v-model="form.firstContactorPhone" placeholder="电话" prefix-icon="el-icon-phone-outline"/>
            </el-form-item>
          </el-form-item>
          <el-alert v-if="!form.firstContactorName || !form.firstContactorPhone"
                    title="建议设置负责人姓名和电话，否则会影响首页和小程序信息展示" type="warning" :closable="false"/>
        </div>
        <el-form-item v-if="fireContactorConfig.enableSecond === '1'">
          <iw-tooltip slot="label" :content="contactorLabel.second" class="label-tooltip">
            <span>{{contactorLabel.second}}</span>
          </iw-tooltip>
          <el-form-item label="">
            <el-input v-model="form.secondContactorName" placeholder="姓名" prefix-icon="el-icon-user"/>
          </el-form-item>
          <el-form-item label="">
            <el-input v-model="form.secondContactorPhone" placeholder="电话" prefix-icon="el-icon-phone-outline"/>
          </el-form-item>
        </el-form-item>
        <el-form-item :label="contactorLabel.third" v-if="fireContactorConfig.enableThird === '1'">
          <iw-tooltip slot="label" :content="contactorLabel.third" class="label-tooltip">
            <span>{{contactorLabel.third}}</span>
          </iw-tooltip>
          <el-form-item label="">
            <el-input v-model="form.thirdContactorName" placeholder="姓名" prefix-icon="el-icon-user"/>
          </el-form-item>
          <el-form-item label="">
            <el-input v-model="form.thirdContactorPhone" placeholder="电话" prefix-icon="el-icon-phone-outline"/>
          </el-form-item>
        </el-form-item>
      </div>

      <div class="field-group">
        <span class="title">安全用电设置</span>
        <el-form-item label="启用安全用电" :class="{disabled: !projectElectricSafetyEnable}">
          <el-radio :disabled="!projectElectricSafetyEnable" v-model="form.enableElectricSafety" label="1">
            启用
          </el-radio>
          <el-radio :disabled="!projectElectricSafetyEnable" v-model="form.enableElectricSafety" label="0">
            禁用
          </el-radio>
        </el-form-item>
      </div>

      <div class="field-group inline">
        <span class="title">送电次数</span>
        <el-form-item label="送电次数" prop="resetCount" :class="{disabled: !projectElectricSafetyEnable}">
          <iw-input-with-unit :disabled="!projectElectricSafetyEnable" v-model="form.resetCount"
                              :maxlength="50" unit="次"/>
        </el-form-item>
        <el-form-item label="是否强制断电" :class="{disabled: forcedOutageDisabled}">
          <el-tooltip class="item" effect="dark" placement="bottom-start"
                      content="系统将自动对大于安全用电次数的寝室进行断电操作">
            <el-radio v-model="form.forcedOutage" label="1" :disabled="forcedOutageDisabled">是</el-radio>
          </el-tooltip>
          <el-radio v-model="form.forcedOutage" label="0" :disabled="forcedOutageDisabled">否</el-radio>
        </el-form-item>
      </div>
    </el-form>
  </info-layout>
</template>

<script>
import basicInfo from "./basicInfoScript"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import IwInputWithUnit from "components/iw/iwInputWithUnit.vue"
import {isValidLat, isValidLong, REGEX_POSITIVE_INT} from "utils/rules"
import {DEFAULT_CONTACT_LABEL} from "utils/fireSetting"
import LocationModal from "view/setStructure/basicInfo/locationModal.vue"
import IwTooltip from "components/iw/iwTooltip.vue"
import {Alert} from "element-ui"
import {find} from "lodash"

export default {
  name: "roomBasicInfo",
  components: {LocationModal, IwInputWithUnit, IwTooltip, elAlert: Alert},
  mixins: [basicInfo],
  data() {
    return {
      rules: {
        nodeName: [{required: true, trigger: "blur", message: "请输入房间名称"}],
        roomType: [{required: true, trigger: "change", message: "请选择房间类型"}],
        peopleNumber: [{pattern: REGEX_POSITIVE_INT, message: "人员数量须为正整数", trigger: "blur"}],
        sort: [{pattern: REGEX_POSITIVE_INT, message: "排序须为正整数", trigger: "blur"}],
        resetCount: [{pattern: REGEX_POSITIVE_INT, message: "请输入正整数", trigger: "blur"}],
        positionX: [{validator: this.validatePositionX, trigger: "blur"}],
        positionY: [{validator: this.validatePositionY, trigger: "blur"}]
      },
      roomTypes: [],
      enableFlag: 0,
      showLocationModal: false,
      fireContactorConfig: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    projectElectricSafetyEnable() {
      return this.fireContactorConfig?.enableElectricSafety === "1"
    },
    projectForcedOutage() {
      return this.fireContactorConfig?.forcedOutage === "1"
    },
    position() {
      return [this.form.positionX, this.form.positionY]
    },
    contactorLabel() {
      return {
        first: this.fireContactorConfig?.firstContactPerson || DEFAULT_CONTACT_LABEL.firstContactPerson,
        second: this.fireContactorConfig?.secondContactPerson || DEFAULT_CONTACT_LABEL.secondContactPerson,
        third: this.fireContactorConfig?.thirdContactPerson || DEFAULT_CONTACT_LABEL.thirdContactPerson
      }
    },
    forcedOutageDisabled() {
      return !this.projectForcedOutage || this.electricSafetyDisabled
    },
    electricSafetyDisabled() {
      return this.form.enableElectricSafety !== "1"
    },
    firstContactorEnabled() {
      return this.fireContactorConfig?.enableFirst === "1"
    },
    isFirstContactorNotFilled() {
      return this.firstContactorEnabled && (!this.form.firstContactorName || !this.form.firstContactorPhone)
    }
  },
  mounted() {
    this.loadRoomTypes()
    this.loadFireContactorConfig()
  },
  methods: {
    handleRoomSubmit(completeCallback) {
      this.$refs.form?.validate(isValid => {
        if (isValid) {
          if (this.isFirstContactorNotFilled) {
            this.fillDefaultContactor()
              .then(() => this.handleSubmit(completeCallback))
              .catch(completeCallback)
          } else {
            this.handleSubmit(completeCallback)
          }
        } else {
          completeCallback?.()
        }
      })
    },
    fillDefaultContactor() {
      return http(api.queryDictSubList, {dictCode: "shop_label"})
        .then(res => {
          if (!this.form.firstContactorName) {
            this.form.firstContactorName = find(res, ["dictKey", "name"])?.dictValue
          }
          if (!this.form.firstContactorPhone) {
            this.form.firstContactorPhone = find(res, ["dictKey", "phone"])?.dictValue
          }
        })
    },
    handleLocationChange({positionX, positionY, address}) {
      this.form.positionX = positionX
      this.form.positionY = positionY
      this.form.roomAddress = address
      this.showLocationModal = false
    },
    validatePositionX(rule, value, callback) {
      if (value && !isValidLong(value)) {
        callback(new Error("经度值范围：-180 ~ 180"))
      } else {
        callback()
      }
    },
    validatePositionY(rule, value, callback) {
      if (value && !isValidLat(value)) {
        callback(new Error("纬度值范围：-90 ~ 90"))
      } else {
        callback()
      }
    },
    loadRoomTypes() {
      http(api.queryRoomTypes, {projectId: this.getStationCode})
        .then(res => this.roomTypes = res || [])
        .catch(() => this.roomTypes = [])
    },
    loadFireContactorConfig() {
      http(api.queryFireContactorConfig, {projectId: this.getStationCode})
        .then(res => this.fireContactorConfig = res || {})
    },
    handlePositionClick() {
      this.showLocationModal = true
    }
  },
  watch: {
    forcedOutageDisabled: {
      handler() {
        if (this.forcedOutageDisabled) {
          this.form.forcedOutage = "0"
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped lang="less">
.el-form-item {
  &.disabled {
    /deep/ .el-form-item__label {
      color: var(--fontColorDisabled) !important;
    }
  }

  .el-form-item {
    width: calc(50% - 8px) !important;

    &:first-of-type {
      margin-right: 16px;
    }
  }
}

.form-item-row-wrapper {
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

.el-alert {
  overflow: visible;
  white-space: nowrap;
  margin: 0 0 18px 12px;
  padding: 7px 16px;
  width: fit-content;

  /deep/ .el-alert__content {
    padding: 0;

    .el-alert__title {
      font-size: 12px;
    }
  }
}

.label-tooltip {
  display: -webkit-box;
  // 下面这句用来控制行数
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}
</style>
