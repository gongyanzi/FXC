<template>
  <div class="site-info-container" :style="{minHeight: minHeight + 'px'}">
    <div class="site-info" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave" :class="[isError && 'error']"
      ref="siteInfo" v-loading="loading">
      <i class="el-icon-arrow-left" v-show="currentPage > 1" @click="handlePrevPage" />
      <i class="el-icon-arrow-right" v-show="currentPage < totalPage" @click="handleNextPage" />

      <template v-if="hasMoreSite && totalPage > 1 &&  currentPage === totalPage">
        <span class="more-site-hint">请放大地图查看更多点位</span>
      </template>

      <template v-else>
        <span class="domain-name padding-x-20">
        <span class="domain-name-bg" />
        {{ currentInfo.domainName }}
      </span>
        <template v-if="isError">
        <span class="error-name" v-if="isError" @click="toWarningDetail">
          {{ currentError.warningCategory == "0203" ? "恶性负载" : currentError.warningCategory == "0204" ? "充电异常" : "" }}
        </span>
          <span class="warning-type padding-x-20">类型：{{ currentError.warningType }}</span>
          <span class="address padding-x-20">发生时间：{{ warningTime }}</span>
        </template>
        <span class="address padding-x-20">地址：{{ currentInfo.stationAddress }}</span>
        <span class="contact padding-x-20" v-for="(contact, i) in contacts" :key="i">
        <span class="name" v-if="contact.name">{{ contact.label }}：{{ contact.name }}</span>
        <img v-if="isError && contact.name" src="../../../assets/dark/center/phones.png"
             @click="handlePhoneClick(contact, currentInfo, currentError)" />
      </span>
        <span class="address padding-x-20" v-if="enableSafety">
        危险用电：已识别{{ $formatUiValue(updateNumbers)}}/{{ $formatUiValue(configNumbers) }}次
        <el-button type="text" class="resetName" @click="reset(currentInfo)">重置</el-button>
      </span>
        <div class="btn-wrapper padding-x-20" v-if="isError">
          <!-- <span class="red"
                @click="reportFalseAlarm">误报</span> -->
          <span class="blue" @click="handleRepairOrder">处理</span>
        </div>
        <div class="info-pagination" v-if="totalPage > 1">
          <span>第 {{ currentPage }} / {{ totalPage }} 条</span>
        </div>
      </template>
    </div>
    <el-dialog title="重置次数" :visible.sync="dialogVisible" :append-to-body="true" width="400px"
      :close-on-click-modal=false>
      <span class="times-label">送电次数：</span>
      <el-input-number v-model="inpNumbers" :min="0" step-strictly :step="1" />
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import bus from "components/common/bus"
import {Dialog} from "element-ui"
import {formatDate} from "utils"

export default {
  name: "siteInfo",
  props: {
    site: {},
    contactLabel: {}
  },
  components: {
    elDialog: Dialog
  },
  data() {
    return {
      dataList: [],
      dialogVisible: false,
      updateNumbers: 0,
      inpNumbers: 0,
      stationNums: 0,
      currentPage: 1,
      minHeight: 0,
      configNumbers: 0,
      enableSafety: 0,
      dataInfo: {},
      loading: false
    }
  },
  methods: {
    reset(info) {
      this.dataInfo = info
      this.dialogVisible = true
    },
    confirm() {
      if ((Number(this.configNumbers) - (Number(this.updateNumbers) || 0)) > this.stationNums) {
        this.$confirm("您设置后的剩余次数大于项目默认值，是否继续修改?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          customClass: "customName",
          type: "warning"
        }).then(() => {
          http(api.updateCloseNums, {
            domainCode: this.dataInfo.domainCode || this.currentInfo.domainCode,
            nums: this.inpNumbers,
            projectId: this.getStationCode
          }).then((res) => {
            if (res) {
              this.$message({
                type: "success",
                message: "重置成功"
              })
              this.dialogVisible = false
              this.$nextTick(() => {
                this.getNum(this.currentInfo.domainCode)
              })
            }
          })
        }).catch(() => {
          this.inpNumbers = this.configNumbers
        })
      } else {
        http(api.updateCloseNums, {
          domainCode: this.dataInfo.domainCode || this.currentInfo.domainCode,
          breakerCode: "",
          nums: this.inpNumbers,
          projectId: this.getStationCode
        }).then((res) => {
          if(res){
            this.$message({
              type: "success",
              message: "重置成功"
            })
            this.dialogVisible = false
            this.$nextTick(()=>{
              this.getNum()
            })
          }
        })
      }
    },
    toWarningDetail() {
      this.$router.push(`/faultDetails?id=${this.currentError.warningId}&type=2`)
    },
    handleMouseEnter() {
      this.$emit("onMouseEnter", this.currentInfo)
    },
    handleMouseLeave() {
      this.$emit("onMouseLeave")
    },
    handlePrevPage() {
      this.currentPage = Math.max(1, this.currentPage - 1)
    },
    handleNextPage() {
      this.currentPage = Math.min(this.totalPage, this.currentPage + 1)
    },
    getNum() {
      let numRes = {}
      http(api.queryDangerEventNums, {
        projectId: this.getStationCode,
        domainCode: this.dataInfo.domainCode || this.currentInfo.domainCode
      }).then(res => numRes = res)
        .finally(() => {
          this.updateNumbers = numRes?.nums
          this.configNumbers = numRes?.configNums
          this.inpNumbers = numRes?.configNums
          this.stationNums = numRes?.stationNums
          this.enableSafety = numRes?.disable === 1
        })
      numRes = {
        "stationCode": null,
        "domainCode": "F2492944665",
        "nums": 0,
        "configNums": null,
        "stationNums": 1000,
        "breakerCode": null,
        "disable": 1
      }
      this.updateNumbers = numRes?.nums
      this.configNumbers = numRes?.configNums
      this.inpNumbers = numRes?.configNums
      this.stationNums = numRes?.stationNums
      this.enableSafety = numRes?.disable === 1
    },
    handlePhoneClick(contact, currentInfo, currentError) {
      if (contact.phone) {
        const message = `确认通知${contact.label}：${contact.name || ""}（${contact.phone}）？`
        this.$confirm(message, "提示", {
          confirmButtonText: "通知",
          cancelButtonText: "取消",
          dangerouslyUseHTMLString: true,
          customClass: "customName",
          type: "warning"
        }).then(() => {
          http(api.postCallNotification, {
            phoneNumber: contact.phone,
            shopAddr: currentInfo.stationAddress,
            shopName: currentInfo.domainName,
            warningTime: currentError.warningTime,
            warningId: currentError.warningId,
            type: currentError.warningCategory
          }).then(() => {
            this.$message.success("已发送语音通知")
          })
        })
      } else {
        this.$message.error(`请在 项目配置/配电结构 中补充${contact.label}联系方式`)
      }
    },
    handleRepairOrder() {
      this.$router.push({path: "/faultMag?activeName=1"})
    },
    mergedArray(arr1, arr2){
      let arr = []
      arr1.map(item1=>{
        arr2.map(item2=>{
          if(item1.domainCode == item2.domainCode){
            let obj = {...item1, ...item2}
            if (obj?.isAbnormal) {
              obj.warnDtoList?.forEach(error => {
                arr.push({...obj, error, warnDtoList: undefined, breakerGisOutput: undefined})
              })
            } else {
              arr.push({...obj, error: obj.breakerGisOutput, warnDtoList: undefined, breakerGisOutput: undefined})
            }
          }
        })
      })
      return arr
    }
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    hasMoreSite() {
      return this.site?.count > this.site?.extData?.length
    },
    warningTime() {
      if (this.currentError.warningTime) {
        return formatDate(this.currentError.warningTime)
      }
      return "--"
    },
    isError() {
      return !!this.currentInfo?.isAbnormal
    },
    currentError() {
      return this.currentInfo?.error || {}
    },
    currentInfo() {
      return this.dataList[this.currentPage - 1] || {}
    },
    totalPage() {
      return this.dataList.length + (this.hasMoreSite ? 1 : 0)
    },
    contacts() {
      
      return [
        {
          label: this.contactLabel?.firstContactPerson,
          name: this.currentInfo?.firstHeadName,
          phone: this.currentInfo?.firstHeadPhone
        },
        {
          label: this.contactLabel?.secondContactPerson,
          name: this.currentInfo?.secondHeadName,
          phone: this.currentInfo?.secondHeadPhone
        },
        {
          label: this.contactLabel?.thirdContactPerson,
          name: this.currentInfo?.thirdHeadName,
          phone: this.currentInfo?.thirdHeadPhone
        }
      ]
    }
  },
  watch: {
    inpNumbers() {
      this.inpNumbers = this.inpNumbers || 0
      this.configNumbers = Number(this.inpNumbers) || 0
    },
    currentInfo() {
      bus.$emit("mapInfoWindowDataChange", this.currentInfo)
      this.$nextTick(() => {
        this.minHeight = Math.max(this.$refs.siteInfo.clientHeight, this.minHeight)
      })
    },
    site() {
      this.currentPage = 1
      this.minHeight = 0
      this.dataList = []
      let domainCodes = []
      this.site?.extData?.forEach(roomInfo => {
        domainCodes.push(roomInfo.domainCode)
      })
      if(domainCodes.length){
        this.loading = true
        http(api.pointInfoGIS, {projectId: this.getStationCode, domainCodes: domainCodes.join(",")}).then(res=>{
          this.dataList = this.mergedArray(res, this.site?.extData)
        }).finally(() => this.loading = false)
      }
      let aa =  [
        {
          "domainCode": "F2492944665",
          "stationAddress": "内蒙古自治区乌兰察布市丰镇市南城区街道G55二广高速",
          "firstHeadName": "XXX",
          "firstHeadPhone": "18309223069",
          "secondHeadName": "侧",
          "secondHeadPhone": "18309223069",
          "thirdHeadName": "",
          "thirdHeadPhone": "",
          "warnDtoList": [
            {
              "warningTime": "2024-09-19 10:07:56",
              "warningType": "电动自行车充电",
              "warningCategory": "0204",
              "breakerCode": "1925113067306799104",
              "warningId": "701519674875973"
            }
          ],
          "breakerGisOutput": null
        },
        {
          "domainCode": "F0220420853",
          "stationAddress": "",
          "firstHeadName": "宫燕子",
          "firstHeadPhone": "13087671653",
          "secondHeadName": "t",
          "secondHeadPhone": "17602971126",
          "thirdHeadName": "",
          "thirdHeadPhone": "",
          "warnDtoList": [],
          "breakerGisOutput": {
            "breakerCode": "1859102638508822528"
          }
        },
        {
          "domainCode": "F8519620729",
          "stationAddress": "山东省聊城市阳谷县阎楼镇四合",
          "firstHeadName": "韩2",
          "firstHeadPhone": "12345678911",
          "secondHeadName": "",
          "secondHeadPhone": "",
          "thirdHeadName": "",
          "thirdHeadPhone": "",
          "warnDtoList": [],
          "breakerGisOutput": {
            "breakerCode": null
          }
        },
        {
          "domainCode": "F4247192359",
          "stationAddress": "1",
          "firstHeadName": "han ",
          "firstHeadPhone": "18309223069",
          "secondHeadName": "",
          "secondHeadPhone": "",
          "thirdHeadName": "",
          "thirdHeadPhone": "",
          "warnDtoList": [],
          "breakerGisOutput": {
            "breakerCode": "1856949393511997440"
          }
        }
      ]
      this.dataList = this.mergedArray(aa, this.site?.extData)
    },
    "currentInfo.domainCode": {
      immediate: true,
      handler() {
        if (this.currentInfo.domainCode) {
          this.enableSafety = false
          this.getNum()
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-loading-mask {
  background: rgba(0, 25, 38, 1) !important;

  .el-loading-spinner .path {
    stroke: #fff !important;
  }
}

.site-info-container {
  display: flex;
  flex-direction: column;
  height: fit-content;
  justify-content: flex-end;
}

.site-info {
  background-image: url('../../../assets/dark/center/site-info-bg.png');
  background-size: 100% 100% !important;
  background-repeat: no-repeat;
  flex-direction: column;
  display: flex;
  padding-bottom: 24px;
  width: 300px;
  min-height: 170px;
  z-index: 99999999;
  text-align: left;
  background-color: rgba(8, 24, 33, 0.5);
  position: relative;

  .info-pagination {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 6px;
    height: fit-content;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #c9cdd4;
    font-size: 10px;

    .page-point {
      flex-shrink: 0;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: #c9cdd4;
      cursor: pointer;

      &.active,
      &:hover {
        width: 6px;
        height: 6px;
      }

      &.active {
        background: #fff;
      }

      & + .page-point {
        margin-left: 4px;
      }
    }
  }

  .el-icon-arrow-left,
  .el-icon-arrow-right {
    position: absolute;
    top: 0;
    bottom: 0;
    margin: auto 0;
    font-size: 16px;
    color: #c9cdd4;
    height: fit-content;
    cursor: pointer;

    &.el-icon-arrow-left {
      left: 0;
    }

    &.el-icon-arrow-right {
      right: 0;
    }
  }

  &.error {
    background-image: url('../../../assets/dark/center/site-info-bg-error.png');

    .domain-name {
      text-shadow: 0px 0px 40px #f53f3f;
      background: linear-gradient(180deg, #ffffff 0%, #ffb6b6 100%);
      font-size: 22px;
      font-weight: bold;
      color: #ffffff;
      line-height: 22px;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      padding-top: 12px;
      padding-bottom: 12px;
      position: relative;
      text-align: center;
      margin-bottom: 10px;

      .domain-name-bg {
        background: linear-gradient(90deg,
        rgba(245, 63, 63, 0.4) 0%,
        rgba(245, 63, 63, 0) 100%);
      }
    }
  }

  .error-name {
    font-size: 22px;
    font-weight: 600;
    color: #f53f3f;
    line-height: 24px;
    cursor: pointer;
    text-align: center;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    margin: 0 20px 10px 20px;
  }

  .domain-name {
    font-size: 22px;
    font-weight: bold;
    color: #ffffff;
    line-height: 22px;
    text-shadow: 0px 0px 40px rgba(47, 248, 250, 1);
    background: linear-gradient(180deg, #ffffff 0%, rgba(47, 248, 250, 1) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-top: 12px;
    padding-bottom: 12px;
    position: relative;
    text-align: center;
    margin-bottom: 10px;

    .domain-name-bg {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      background: linear-gradient(90deg,
      rgba(47, 248, 250, 0.4) 0%,
      rgba(245, 63, 63, 0) 100%);
    }
  }
  .resetName{
    color: rgba(47, 248, 250);
  }
  .address,
  .duty-person,
  .duty-phone,
  .contact .name,
  .warning-type {
    font-size: 16px;
    font-weight: 500;
    color: #ffffff;
    line-height: 20px;
  }

  .contact {
    display: flex;
    justify-content: space-between;
    overflow: hidden;
    margin-top: 10px;

    img {
      cursor: pointer;
      width: 25px;
      object-fit: contain;
      margin-left: 2px;
    }
  }

  .duty-person {
    margin-bottom: 10px;
  }

  .duty-phone {
    display: flex;
    align-items: center;

    img {
      width: 12px;
      object-fit: contain;
      margin: 0 2px;
    }
  }

  .btn-wrapper {
    display: flex;
    width: 100%;
    justify-content: space-between;
    margin-top: 10px;

    span {
      height: 28px;
      flex: 1 0;
      text-align: center;
      line-height: 28px;
      cursor: pointer;
      border-radius: 4px;
      font-size: 14px;


      &.blue {
        color: #fff;
        border: 1px solid #2ff8fa;
        background: linear-gradient(180deg,
        rgba(47, 248, 250, 0.04) 0%,
        rgba(47, 248, 250, 0.44) 100%);
      }

      &.red {
        border: 1px solid rgba(245, 63, 63, 1);
        background: linear-gradient(180deg,
        rgba(245, 63, 63, 0.04) 0%,
        rgba(245, 63, 63, 0.44) 100%);
        margin-right: 20px;
      }
    }
  }
}

/deep/.el-dialog{
  background: #1E1F25;
  .el-dialog__header{
    border-bottom: 1px solid #303440;
    .el-dialog__title{
      color: #fff;
    }
  }
  .el-input-number__decrease,.el-input-number__increase{
    background: #282C38;
    border-color: #303440 !important;
  }
  .el-input__inner{
    border-color: #303440 !important;
    color: #fff !important;
    border:1px solid #303440 !important;
  }
  .el-button--default{
    color: #fff;
    border-color: #303440 !important;
  }
  .el-button--primary{
    border-color: #00D8C3 !important;
    background: #00D8C3;
    color: #fff !important;
  }
}

.padding-x-20 {
  padding-left: 16px;
  padding-right: 16px;
  margin-top: 10px;

  /deep/ .el-button {
    padding: 0 !important;
  }
}

.times-label {
  color: #fff;
  font-size: 16px;
  margin-right: 8px;
}
</style>
<style lang="less">
.el-message-box__wrapper {
  .el-message-box.customName {
    border: none;
    background: #1E1F25 !important;
    color: rgba(255, 255, 255, 0.7);

    .el-button--default {
      color: #EEE;
      border-color: #303440 !important;
    }

    .el-button--primary {
      border-color: #00D8C3 !important;
      background: #00D8C3;
      color: #fff !important;
    }
    .el-message-box__title{
      color: #EEE !important;
    }
    .el-message-box__message{
      color: #7da1b3!important;
    }
  }
}

.more-site-hint {
  color: #fff;
  text-align: center;
  font-size: 16px;
  margin: auto;
}
</style>

