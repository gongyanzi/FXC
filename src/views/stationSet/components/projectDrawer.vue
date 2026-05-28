<template>
  <iw-drawer @close="handleClose" :title="isEdit ? '编辑项目' : '新增项目'" :visible="visible" size="40%">
    <div class="project-edit-form scrollWarrp">
      <el-form :model="editForm" ref="editForm" :rules="rules" label-width="120px" inline>
        <!-- <div class="group-label">
          <svg-icon icon-class="customInfo" class-name="proIcon titleStyle"></svg-icon>
          <span class="titleStyle">基本信息</span>
        </div> -->
        <el-row>
          <el-col :span="24">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="editForm.projectName" AUTOCOMPLETE="off" placeholder="请输入项目名称" :maxlength="30"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="项目类型">
              <el-select v-model="editForm.projectType" placeholder="请选择项目类型" filterable clearable>
                <el-option v-for="(item, index) in projectTypes" :key="index" :value="item.dictKey"
                           :label="item.dictValue"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-row>
          <el-col :span="12">
            <el-form-item label="所在地区" prop="stationArea">
              <el-row>
                <el-col :span="8" class="selectSpace">
                  <el-select v-model="editForm.province" clearable placeholder="省" @change="handleProvinceChange"
                             value-key="value">
                    <el-option v-for="(item, index) in provinceList" :key="index" :value="item"
                               :label="item?.label"/>
                  </el-select>
                </el-col>
                <el-col :span="8" class="selectSpace">
                  <el-select v-model="editForm.city" clearable placeholder="市" @change="handleCityChange"
                             value-key="value">
                    <el-option v-for="(item, index) in cityList" :key="index" :value="item" :label="item?.label"/>
                  </el-select>
                </el-col>
                <el-col :span="8">
                  <el-select v-model="editForm.region" clearable placeholder="区" value-key="value">
                    <el-option v-for="(item, index) in regionList" :key="index" :value="item" :label="item?.label"/>
                  </el-select>
                </el-col>
              </el-row>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="详细地址" prop="stationAddress">
              <el-input v-model="editForm.detailsAddress" :maxlength="200" AUTOCOMPLETE="off"
                        placeholder="请输入详细地址"/>
            </el-form-item>
          </el-col>
        </el-row> -->
        <el-row>
           <el-col :span="24">
            <el-form-item label="项目位置" prop="projectLocation">
              <el-input v-model="editForm.projectLocation" :maxlength="200" placeholder="请选择项目位置" readonly>
                <i slot="suffix" class="el-icon-location-outline" @click="goMap"></i>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="区域层级" prop="templateLevel">
              <el-select v-model="editForm.templateLevel" placeholder="请选择区域层级" clearable
                :disabled="isEdit">
                <el-option v-for="(item, index) in regionalLevel" :key="index" :value="item"
                           :label="item"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="项目编码">
              <el-input v-model="editForm.projectCode" placeholder="请输入项目编码" :maxlength="30"/>
            </el-form-item>
          </el-col>
        </el-row>
         <el-row>
          <el-col :span="24">
            <el-form-item label="项目图片" class="project-pic-item">
              <image-upload :img-size="950" :hideSizeText="true" :pic="editForm.projectPic" size="big"
                            @change="(img) => uploadImage(img, 'projectPic')" :image-types="imageTypes"/>
              <div class="size-alert">
                支持格式：
                <p>{{imageTypes.join("、")}}，大小不超过950K</p>
              </div>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="服务开始时间">
              <el-date-picker v-model="editForm.serviceStartTime" type="date" placeholder="请选择服务开始时间" 
                value-format="yyyy-MM-dd"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="服务持续时间" prop="duration">
              <el-input v-model.trim="editForm.duration" placeholder="请输入服务持续时间" :maxlength="3">
                <span slot="suffix" class="suffixText">年</span>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template slot="footer">
      <el-button class="button" @click="handleClose">取消</el-button>
      <el-button class="button" type="primary" @click="handleSubmit()" :loading="isSaving">确认</el-button>
    </template>
    <!-- <iw-modal title='项目地址' :visible.sync="mapVisible" width="90%" @close="handleCancel">
      <stationMap v-if="visible" ref="stationMap" @getMapData="getMapData" :editForm="editForm" 
      :mapVisible="mapVisible"/>
    </iw-modal> -->
    <stationMap :visible.sync="mapVisible" title="房间打点" :position="position"
            @handleLocationChange="handleLocationChange" :address="editForm.address"/>
  </iw-drawer>
</template>
<script>
import {DatePicker} from "element-ui"
// import iwModal from "components/iw/iwModal"
// import stationMap from "../stationMap.vue"
import stationMap from "./locationModal.vue"
import IwDrawer from "components/iw/iwDrawer"
import imageUpload from "view/common/imgUp/ImageUpload"
import {mapGetters, mapMutations} from "vuex"
import {cloneDeep, find, omit, uniq} from "lodash"
import {regionData} from "element-china-area-data"
import api from "api"
import http from "http"
import {intAndNumber} from "utils/rules"
export default {
  components: {
    elDatePicker: DatePicker,
    // iwModal,
    stationMap,
    IwDrawer,
    imageUpload
  },
  props: {
    formData: Object,
    visible: Boolean,
    projectTypes: Array,
    isEdit: Boolean
  },
  data() {
    return {
      position: [],
      regionalLevel: [],
      mapVisible: false,
      mapData: {},
      geocoder: null,
      isLoadingGeocoder: false,
      editForm: {},
      rules: {
        projectName: [{required: true, message: "请输入项目名称", trigger: "blur"}],
        templateLevel: [{required: true, message: "请选择区域层级", trigger: "change"}],
        duration: [{validator: intAndNumber, message: "请输入1-100之间的正整数", trigger: "blur"}]
      },
      isSaving: false,
      imageTypes: ["jpeg", "jpg", "png", "bmp"]
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    // position() {
    //   return [this.editForm.positionX, this.editForm.positionY]
    // },
    provinceList() {
      return regionData || []
    },
    cityList() {
      return this.editForm.province?.children || []
    },
    regionList() {
      return this.editForm.city?.children || []
    },
    address() {
      const {province, city, region, detailsAddress} = this.editForm
      const address = `${province?.label || ""}${city?.label || ""}${region?.label || ""}`
      return address.replace("市辖区", "") + (detailsAddress || "")
    },
    defaultProjectType() {
      return find(this.projectTypes, ["dictValue", "制造"])?.dictKey
    }
  },
  watch: {
    visible() {
      if (this.visible) {
        this.editForm = {}
        this.initEditForm()
        this.loadGeocoder()
      }
    },
    formData() {
      this.initEditForm()
    }
  },
  mounted() {
    this.initEditForm()
    this.loadGeocoder()
    this.getRegionalLevel()
  },
  methods: {
    ...mapMutations("login", ["setMapCode"]),
    // 地图dialog关闭事件
    handleLocationChange({positionX, positionY, address}) {
      this.editForm.positionX = positionX
      this.editForm.positionY = positionY
      this.editForm.address = address
      this.editForm.projectLocation = address
      this.mapVisible = false
    },
    getRegionalLevel(){
      http(api.categoryDown).then(res =>this.regionalLevel = res)
    },
    handleCancel() {
      this.$refs.stationMap.closeInitMap()
    },
    goMap() {
      this.mapVisible = true
      this.position = [this.editForm.positionX, this.editForm.positionY]
    },
    getMapData(val){
      this.mapData = val
      this.editForm.positionX = val.positionX
      this.editForm.positionY = val.positionY
      this.editForm.province = val.provinceName || ""
      this.editForm.city = val.cityName || ""
      this.editForm.region = val.countyName || ""
      this.editForm.address = val.detailsAddress || ""
      this.editForm.projectLocation = uniq([val.provinceName, val.cityName, 
        val.countyName, val.detailsAddress]).join("") || ""
      this.mapVisible = false
    },
    initEditForm() {
      const province = find(regionData, ["label", this.formData.provinceName]) || {}
      const city = find(province?.children, ["label", this.formData.cityName]) || {}
      const region = find(city?.children, ["label", this.formData.countyName]) || {}
      this.editForm = {...cloneDeep(this.formData), province, city, region}
      if (!this.isEdit) {
        this.$set(this.editForm, "projectType", this.defaultProjectType)
        this.$set(this.editForm, "templateLevel", "")
      }
    },
    handleSubmit() {
      this.$refs.editForm.validate(valid => {
        if (valid) {
          this.isSaving = true
          if (!this.editForm.positionX && !this.editForm.positionY && this.editForm.province?.label) {
            this.getLocationByAddress(this.submit)
          } else {
            this.submit()
          }
        }
      })
    },
    submit() {
      const provinceName = this.editForm.province?.label
      const cityName = this.editForm.city?.label
      const countyName = this.editForm.region?.label
      const form = {...this.editForm, provinceName, cityName, countyName}
      const apiUrl = this.isEdit ? api.updateProjectInfo : api.addProject
      http(apiUrl, omit(form, ["province", "city", "region"]))
        .then(() => {
          this.$message({type: "success", message: (this.isEdit ? "编辑" : "新增") + "项目成功"})
          this.$emit("success")
        }).finally(() => this.isSaving = false)
    },
    handleProvinceChange() {
      this.editForm.city = undefined
      this.editForm.region = undefined
    },
    handleCityChange() {
      this.editForm.region = undefined
    },
    uploadImage(img, field) {
      this.editForm[field] = img
    },
    getLocationByAddress(callback) {
      if (this.geocoder) {
        this.geocoder.getLocation(this.address, (status, result) => {
          if (status === "complete" && result?.geocodes) {
            const location = result?.geocodes?.[0]?.location || {}
            this.editForm.positionX = location.lng
            this.editForm.positionY = location.lat
          }
          if (callback) {
            callback()
          }
        })
      } else {
        if (callback) {
          callback()
        }
      }
    },
    handleClose() {
      this.$refs.editForm.resetFields()
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    loadGeocoder() {
      if (!this.geocoder && !this.isLoadingGeocoder) {
        this.isLoadingGeocoder = true
        this.$loadAMap({plugins: ["AMap.Geocoder"]})
          .then(AMap => {
            this.geocoder = new AMap.Geocoder()
          }).finally(() => this.isLoadingGeocoder = false)
      }
    }
  }
}
</script>
<style lang="less" scoped>
.proIcon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.titleStyle {
  vertical-align: middle;
  color: var(--fontColorTitle);
}

.selectSpace {
  padding-right: 9px;
}

.project-edit-form {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;

  /deep/ .el-form-item__label {
    text-align: left;
    line-height: normal;
    margin-bottom: 10px;
  }

  /deep/ .el-form-item__content {
    width: 100%;
  }

  /deep/ .el-form--inline .el-select {
    width: 100% !important;
  }

  /deep/ .el-form--inline .el-form-item {
    width: 100%;
  }
}

.delImg {
  width: 20px;
  height: 20px;
  margin-right: 6px;
  cursor: pointer
}

.right {
  text-align: right;
  padding-right: 25px;
}

.warn {
  margin-left: 120px;
  line-height: 25px;
  color: #999;
}

.avatar-uploader {
  img {
    width: 100%;
  }

  width: 200px;
  height: 200px;
}

.status-cell {
  display: flex;
  align-items: center;

  .status-text {
    margin-left: 4px;
  }
}

.operation {
  font-size: 17px;
  padding: 5px 0;

  .btn-icon {
    color: var(--themeColor) !important;
    width: 20px;
    object-fit: contain;
    vertical-align: middle;
  }
}

.group-label {
  font-size: 18px;
  font-weight: bold;
  color: var(--fontColorRegular);
  margin-bottom: 24px;

  &.contactor {
    margin-top: 10px;
  }
}

.size-alert {
  font-size: 14px;
  font-weight: 400;
  color: var(--fontColorSecondary);
  line-height: normal;
}
.el-icon-location-outline{
  cursor: pointer;
  font-size: 24px;
  margin-top: 7px;
}
.suffixText{
  margin-right: 5px;
}
.el-date-editor.el-input, .el-date-editor.el-input__inner {
  width: 370px;
}
::v-deep .el-dialog {
  margin-top: 20px !important;
  max-height: 93% !important;
}
::v-deep .project-pic-item {
  .el-form-item__content{
    display: flex;
    align-items: center;
  }
}
::v-deep .el-date-editor.el-input{
  width: 100%;
}
</style>

