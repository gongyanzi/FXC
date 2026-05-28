<template>
  <div class="equipment-details">
    <div class="details-top">
      <div class="equipment-name"><i class="el-icon-arrow-left" @click="goBack"></i>{{ breakerInfo.breakerName }}</div>
      <el-button type="primary" @click="openEditeModal(breakerInfo)">编辑</el-button>
    </div>
    <div class="details-center">
      <div>
        <span class="detailName">SN序列号</span>
        <span class="detailValue">{{ breakerInfo.propertyNumber || "--" }}</span>
      </div>
      <div>
        <span class="detailName">设备类别</span>
        <span class="detailValue">{{ breakerInfo.breakerLargeGroupName || "--" }}</span>
      </div>
      <div>
        <span class="detailName">设备总称</span>
        <span class="detailValue">{{ breakerInfo.breakerLargeTypeName || "--" }}</span>
      </div>
      <div v-if="hasCloseOpenPic">
        <span class="detailName">是否带电操</span>
        <span class="detailValue">{{ breakerInfo.operationFlag ? '是' : '否' }}</span>
      </div>
      <div>
        <span class="detailName">制造厂商</span>
        <span class="detailValue">{{ breakerInfo.manufacturerName || "--" }}</span>
      </div>
      <div v-if="breakerInfo.energyName">
        <span class="detailName">能源类型</span>
        <span class="detailValue">{{ breakerInfo.energyName || "--" }}</span>
      </div>
      <div>
        <span class="detailName">资产编号</span>
        <span class="detailValue">{{ breakerInfo.assetCode || "--" }}</span>
      </div>
      <div v-if="!!breakerInfo.communicationFlag">
        <span class="detailName">网关地址</span>
        <span class="detailValue">{{ this.gatewayAddress}}</span>
      </div>
      <div v-if="!!breakerInfo.communicationFlag">
        <span class="detailName">设备地址</span>
        <span class="detailValue">{{ breakerInfo.breakerAddress || "--" }}</span>
      </div>

    </div>
    <div class="details-center">
      <div>
        <span class="detailName">设备图片</span>
        <div class="details-pic">
          <image-upload hide-size-text :img-size="950" :disabled="true"
                        :pic="breakerInfo['pic']" size="middle"/>
        </div>
      </div>
      <div v-if="hasCloseOpenPic">
        <span class="detailName">分闸图片</span>
        <span class="details-pic">
          <image-upload hide-size-text :img-size="950" :disabled="true"
                        :pic="breakerInfo['openPic']"
                        size="middle"/>
          </span>
      </div>
      <div v-if="hasCloseOpenPic">
        <span class="detailName">合闸图片</span>
        <span class="details-pic">
          <image-upload hide-size-text :img-size="950" :disabled="true"
                        :pic="breakerInfo['closePic']"
                        size="middle"/>
          </span>
      </div>
    </div>
    <div class="flexLine">
      <el-tabs v-model="activeName" class="details-tab" @tab-click="handleClick">
        <template v-for="item in tabList">
          <el-tab-pane v-if="tableDatas[item.api]" :key="item.api" :label="item.label " :name="item.api"></el-tab-pane>
        </template>
      </el-tabs>
      <el-button v-if="activeName==='cbAnnexLis'" type="primary" size="small" @click="wordUpload">
        <svg-icon icon-class="import" class-name="operation-icon"/>
        上传文件
      </el-button>
      <el-button v-if="activeName!=='cbAnnexLis'&&activeName!=='showMeasurementPointInfoPage'" class="buttonPostion"
                 type="primary" size="small" @click="save" :loading="saving">
        保存
      </el-button>
      <el-button v-if="activeName==='queryConfigureParameters'" type="primary" size="small"
                 @click="queryDataCenterCodeValue" :loading="gatewaySyncing">
        从网关同步
      </el-button>
    </div>
    <tableInfoSet :tableData="tableData" :breakerCode="breakerInfo.breakerCode" :updataList.sync="updataList"
                  :activeName="activeName" @cbAnnexLis="cbAnnexLis"/>
    <breaker-modal
        @onCancel="closeBreakerModal"
        v-if="isModalVisible"
        :breaker="formData"
        :title="modalType.title"
        :selector-data="selectorData"
        :large-groups="largeGroups"
        @submitSuccess="handleModalConfirm"
    />
    <upload v-if="dialog" :breakerCode="breakerCode"
            @cbAnnexLis="cbAnnexLis"
            @fatherMethod="fatherMethod"
    ></upload>
  </div>
</template>

<script>
import api from "api"
import {TabPane, Tabs} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import tableInfoSet from "./components/tableInfoSet.vue"
import {isNdb, isNdm, isNdw} from "utils/breakers"
import ImageUpload from "../common/imgUp/ImageUpload"
import equipmentJs from "view/equipment/equipmentJs/equipmentJs"
import BreakerModal from "./components/breakerModal"
import upload from "view/common/imgUp/upload.vue"

export default {
  mixins: [equipmentJs],
  name: "equipmentDetails",
  components: {
    elTabs: Tabs,
    elTabPane: TabPane,
    tableInfoSet,
    ImageUpload,
    BreakerModal,
    upload
  },
  data() {
    return {
      breakerCode: "",
      breakerInfo: {},
      isModalVisible: false,
      tableDatas: {},
      dialog: false,
      tabList: [
        {
          label: "配置参数 ",
          api: "queryConfigureParameters"
        },
        {
          label: "测量数据 ",
          api: "showMeasurementPointInfoPage"
        },
        {
          label: "保护参数 ",
          api: "showProtectionParamsPointInfo"
        },
        {
          label: "资产文档 ",
          api: "cbAnnexLis"
        }
      ],
      activeName: "",
      updataList: [],
      apis: {
        "showMeasurementPointInfoPage": "saveOrUpdateBreakerPointInfo",
        "showProtectionParamsPointInfo": "modifyAndIssuedValueToDataCenter",
        "queryConfigureParameters": "updateConfigureParameters"
      },
      gatewaySyncing: false,
      saving: false
    }
  },
  beforeCreate() {
    if (!this.$route.query.breakerCode) {
      this.$router.push("/equipment")
    }
  },
  mounted() {
    this.breakerCode = this.$route.query.breakerCode
    if (this.breakerCode) {
      this.loadData()
    }
  },
  methods: {
    loadData() {
      const params = {breakerCode: this.breakerCode}
      http(api.selectBreakByCode, params).then((res) => {
        this.breakerInfo = res
        this.queryConfigureParameters()
        this.showMeasurementPointInfoPage()
        this.cbAnnexLis()
        this.showProtectionParamsPointInfo()
      }).catch(() => this.breakerInfo = {})
    },
    goBack() {
      this.$router.push("/equipment")
    },
    handleModalConfirm() {
      this.closeBreakerModal()
      this.loadData()
    },
    showMeasurementPointInfoPage() {
      http(api.showMeasurementPointInfoPage, {breakerCode: this.breakerCode}).then(
        (res) => {
          // this.$set(this.tableDatas, "showMeasurementPointInfoPage", res)
          if (res.length) {
            this.$set(this.tableDatas, "showMeasurementPointInfoPage", res)
          }
        }
      )
    },
    showProtectionParamsPointInfo() {
      http(api.showProtectionParamsPointInfo, {breakerCode: this.breakerCode}).then(
        (res) => {
          if (res.length) {
            this.$set(this.tableDatas, "showProtectionParamsPointInfo", res)
          }
        }
      )
    },
    queryConfigureParameters() {
      http(api.queryConfigureParameters, {breakerCode: this.breakerCode}).then(
        (res) => {
          if (res.length) {
            this.$set(this.tableDatas, "queryConfigureParameters", res)
          }
        }
      )
    },
    queryDataCenterCodeValue() {
      this.gatewaySyncing = true
      http(api.queryDataCenterCodeValue, {breakerCode: this.breakerCode}).then(
        (res) => {
          if (res.length) {
            this.$set(this.tableDatas, "queryConfigureParameters", res)
            this.updata(res)
          }
        }
      ).finally(() => this.gatewaySyncing = false)
    },
    updata(res) {
      this.updataList = []
      res.forEach(item => {
        const data = item.data?.map(({pointCode, pointValue}) => ({pointCode, pointValue})) || []
        this.updataList.push(...data)
      })
    },
    cbAnnexLis() {
      http(api.cbAnnexLis, {breakerCode: this.breakerCode}).then(
        (res) => {
          this.$set(this.tableDatas, "cbAnnexLis", res)
        }
      )
    },
    fatherMethod() {
      this.dialog = false
    },
    wordUpload() {
      this.dialog = true
    },
    handleClick() {
      this.updataList = []
      this[this.activeName]()
    },
    activeNameValue() {
      this.activeName = this.tabList.find(v => {
        return this.tableDatas[v.api]
      }).api

    },
    save() {
      if(!this.updataList?.length){
        this.$message({
          type: "error",
          message: "暂无修改数据"
        })
        return
      }
      let parame = {
        breakerCode: this.breakerCode,
        [this.activeName === "queryConfigureParameters" ? "paramList" : "pointValueList"]: this.updataList
      }
      this.saving = true
      http(api[this.apis[this.activeName]], parame).then(
        () => {
          this.updataList = []
          this.$message({
            type: "success",
            message: "修改成功"
          })
        }
      ).finally(() => this.saving = false)
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    hasCloseOpenPic() {
      const {breakerLargeGroup} = this.breakerInfo
      return isNdw(breakerLargeGroup) || isNdm(breakerLargeGroup) || isNdb(breakerLargeGroup)
    },
    tableData() {
      return this.tableDatas[this.activeName]
    },
    gatewayAddress() {
      const {topicPrefix, gatewayAddress} = this.breakerInfo
      return topicPrefix ? `${topicPrefix}: ${gatewayAddress}` : "--"
    }
  },
  watch: {
    tableDatas() {
      this.activeNameValue()
    }
  }
}
</script>

<style lang="less" scoped>
.equipment-details {
  height: calc(100% - 32px);
  background: var(--background1stLvContainer);
  border-radius: 8px;
  border: 1px solid var(--border);
  margin: 16px;
  padding: 16px 24px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;

  .details-top {
    display: flex;
    justify-content: space-between;

    .equipment-name {
      font-size: 16px;
      font-weight: bold;
      color: var(--fontColorTitle);

      i {
        padding-right: 24px;
        margin-right: 24px;
        border-right: 1px solid var(--border);
        cursor: pointer;
      }
    }
  }


  .details-center {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    font-size: 14px;
    line-height: 14px;

    > div {
      width: 25%;
      display: flex;
      margin-bottom: 24px;

      .detailName {
        color: var(--fontColorRegular);
        margin-right: 24px;
        flex-shrink: 0;
      }

      .detailValue {
        color: var(--fontColorTitle);
        font-weight: bold;
      }

      .details-pic {
        flex-shrink: 0;
        border-radius: 8px;
        //height: auto;
        border: 1px solid var(--border);
        background: var(--background2ndLvContainer);
        height: 152px;

        img {
          width: 100%;
        }
      }
    }
  }

}

/deep/ .el-upload-list--picture-card .el-upload-list__item {
  margin: 0 !important;
  border: none !important;
  background-color: transparent !important;
}

/deep/ .el-upload-list__item-actions {
  border: none !important;
}

/deep/ .el-upload--picture-card {
  border: none !important;
}

.flexLine {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.operation-icon {
  height: 14px;
  width: 14px;
  margin-right: 5px;

  &.primary {
    color: #fff;
  }
}

/deep/ .el-tabs .el-tabs__item.is-active {
  color: var(--fontColorTitle) !important;
}

/deep/ .hide-upload {
  width: 150px !important;
  overflow: hidden;
}

.buttonPostion {
  margin: 0 0 0 auto;
}
</style>
