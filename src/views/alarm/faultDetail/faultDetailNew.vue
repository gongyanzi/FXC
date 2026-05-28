<template>
  <div class="contents scrollWarrp">
    <div class="detail_head">
      <div class="base">
        <div class="titleIcon" v-if="type == '1'">
          <svg-icon icon-class="faultTit1" class-name="faultIcon"></svg-icon>
        </div>
        <div class="titleIcon1" v-else>
          <svg-icon icon-class="faultTit2" class-name="faultIcon"></svg-icon>
        </div>
        <div class="title">
          <div class="titles">{{ keyss[type] }}详情</div>
          <div class="times">
            <!-- <div class="timeNav">发生时间
              <span v-if="type == '1'">{{ detailContent.base.faultTime }}</span>
              <span v-else>{{ detailContent.base.warningTime }}</span>
            </div>
            <div class="timeNav" v-if="detailContent.base.actualExecutor">解除时间
              <span>{{ detailContent.base.completeTime }}</span></div>
            <div class="timeNav" v-if="detailContent.base.actualExecutor">处理人
              <span>{{ detailContent.base.actualExecutor }}</span></div> -->
            <div class="timeNav spec">区域
              <span>{{ detailContent.base?.domainNameStr }}</span></div>
            <div class="timeNav">{{keyss[type]}}信息
              <span>{{ detailContent.base?.breakerName + " " }}</span>
              <span :class="'deviate' + type">
                {{ detailContent.base?.paramName }}
                {{ detailContent.base?.alarmValue }}
                {{ detailContent.base?.limitValue }}
              </span>
            </div>
            <div class="timeNav">持续时间
              <span>{{ detailContent.base?.durationTime }}</span></div>
          </div>
        </div>
        <el-button type="primary" class="secureName" @click="secure"
                   v-if="type=='2'&&!detailContent.base.repairNumber&&detailContent.base.isRelieve=='0'">
          <svg-icon icon-class="secure1" class-name="faultIcon"></svg-icon>
          解除告警
        </el-button>
        <el-button type="primary" class="secureName" @click="cancelDissolve"
                   v-if="type=='2'&&!detailContent.base.repairNumber&&detailContent.base.isRelieve=='1'">
          <svg-icon icon-class="secure2" class-name="faultIcon"></svg-icon>
          取消解除
        </el-button>
      </div>
    </div>
    <div class="warrp">
      <div class="title">
        <div class="tL">
          <svg-icon icon-class="tit1" class-name="titleIcon"></svg-icon>
          {{ keyss[type] }}信息
        </div>
        <div class="tR" @click="expands(1)">
          <span>{{ disShow1 ? "收起" : "展开" }}</span>
          <svg-icon :class="disShow1 ? 'gos' :'go' " icon-class="dropdown" class-name="dropdownIcon"></svg-icon>
        </div>
      </div>
        <div class="detailBox spec" :class="disShow1?'':'show'">
          <div class="">
          <div class="titles">
            <span class="fL">{{ keyss[type] }}类别</span>
            <span class="fR" v-if="type == '1'">{{
                formatCategory(faultCategorys, detailContent.base.faultCategory)
              }}</span>
            <span class="fR" v-else>{{ formatCategory(faultCategorys, detailContent.base.warningCategory) }}</span>
          </div>
          <div class="titles">
            <span class="fL">{{ keyss[type] }}类型</span>
            <span :class="'deviate' + type" v-if="type == '1'">{{ detailContent.base.faultType }}</span>
            <span :class="'deviate' + type" v-else>
              {{ detailContent.base.warningType }}
              {{ detailContent.base.alarmValue }}
            </span>
          </div>
          <div class="titles">
            <span class="fL">{{ keyss[type] }}等级</span>
            <span :class="'tag level_' + detailContent.base.criticality">
              {{ formatCategory(criticalityArr, detailContent.base.criticality) }}
            </span>
          </div>
          <div class="titles">
            <span class="fL">报警类型</span>
            <span class="fR">
              {{ formatCategory(eTypes, detailContent.base.eventName) }}
            </span>
          </div>
          <div class="titles">
            <span class="fL">发生时间</span>
            <span class="fR">
              {{type=='1'?detailContent.base.faultTime:detailContent.base.warningTime}}
            </span>
          </div>
        </div>
        <faultMsgTable v-if="type == '1'" :msgList="detailContent.content" class="falut-msg"></faultMsgTable>
      </div>
      <div class="detailBox">
        <div class="title">
          <div class="tL">
            <svg-icon icon-class="tit2" class-name="titleIcon"></svg-icon>
            原因<span class="reason">或可能原因</span>
          </div>
          <div class="tR" @click="expands(2)">
            <span>{{ disShow2 ? "收起" : "展开" }}</span>
            <svg-icon :class="disShow2 ? 'gos' :'go' " icon-class="dropdown" class-name="dropdownIcon"></svg-icon>
          </div>
        </div>
        <div class="b_datas" :class="disShow2 ? '' : 'show'">
          <div class="words" v-if="detailContent.proposalEntity.reason" 
          v-html="detailContent.proposalEntity.reason"></div>
          <div class="words" v-else>设备{{keyss[type]}}</div>
        </div>
      </div>
      <div class="detailBox">
        <div class="title">
          <div class="tL">
            <svg-icon icon-class="tit3" class-name="titleIcon"></svg-icon>
            指导意见
          </div>
          <div class="tR" @click="expands(3)">
            <span>{{ disShow3 ? "收起" : "展开" }}</span>
            <svg-icon :class="disShow3 ? 'gos' :'go' " icon-class="dropdown" class-name="dropdownIcon"></svg-icon>
          </div>
        </div>
        <div class="b_datas" :class="disShow3 ? '' : 'show'">
          <div class="words" v-if="detailContent.proposalEntity.guidance" 
          v-html="detailContent.proposalEntity.guidance"></div>
          <div class="words" v-else>无</div>
        </div>
      </div>
    </div>

  </div>
</template>
<script>
import api from "api"
import http from "http"
import faultMsgTable from "./faultMsgTable"

export default {
  components: {
    faultMsgTable
  },
  props: {
    type: {
      type: Number
    },
    faultId: {
      type: Number
    },
    faultCategorys: {
      type: Array,
      default: () => []
    },
    faultTypes: {
      type: Array,
      default: () => []
    },
    criticalityArr: {
      type: Array,
      default: () => []
    },
    eTypes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      disShow1: true,
      disShow2: true,
      disShow3: true,
      actives: "0",
      detailContent: {},
      tabActive: "1",
      fileList: [],
      keyss: {
        1: "故障",
        2: "告警"
      }
    }
  },
  mounted() {
    this.getDetails()
  },
  methods: {
    getDetails() {
      let obj = {}
      if (this.type == "1") {
        //故障
        obj = {
          faultId: this.faultId
        }
        http(api.faultDetail, obj).then((res) => {
          this.detailContent = res
          res?.flow.forEach((item) => {
            if (item.isSelected) {
              this.actives = Number(item.flowStatus) + 1
            }
          })
        })
      } else {
        obj = {
          warnId: this.faultId
        }
        http(api.warnDetail, obj).then((res) => {
          this.detailContent = res
          console.log("123", this.detailContent)
          this.actives = res?.flow.flowStatus == "1" ? 1 : 0
          console.log(res?.flow.flowStatus, this.actives)
          this.detailContent.flow = [{
            flowStatusName: "发送告警",
            operateName: "已发送"
          },
          {
            flowStatusName: res.flow.flowStatus == "1" ? "已解除" : "未解除",
            operateName: res.flow.operateName
          }]
        })
      }
    },
    alertSuccess(msg) {
      this.$message({type: "success", message: msg + "成功"})
    },
    //解除预警
    secure() {
      this.$confirm("", {
        title: "解除告警",
        customClass: "message - logout",
        type: "warnig",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        message: "是否解除告警"
      }).then(() => {
        let params = {
          warnIds: [this.detailContent.base.id],
          operateType: 1
        }
        http(api.operateStatus, params).then(() => {
          this.$nextTick(() => {
            this.getDetails()
          })
          this.$emit("onsuce", true)
          this.alertSuccess("解除")
          this.loadData()
          return
        })
      })
    },
    // 取消解除
    cancelDissolve() {
      this.$confirm("", {
        title: "取消解除",
        customClass: "message - logout",
        type: "warnig",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        message: "是否取消解除告警"
      }).then(() => {
        let params = {
          warnIds: [this.detailContent.base.id],
          operateType: 0
        }
        http(api.operateStatus, params).then(() => {
          this.$nextTick(() => {
            this.getDetails()
          })

          this.$emit("onsuce", true)
          this.alertSuccess("取消解除")
          this.loadData()
          return
        })
      })
    },
    formatCategory(arr, cellValue) {
      for (let item in arr) {
        if (arr[item].value === cellValue) {
          return arr[item].label
        }
      }
    },
    expands(row) {
      if (row == 1) {
        if (this.disShow1) {
          this.disShow1 = false
        } else {
          this.disShow1 = true
        }
      } else if (row == 2) {
        if (this.disShow2) {
          this.disShow2 = false
        } else {
          this.disShow2 = true
        }
      } else if (row == 3) {
        if (this.disShow3) {
          this.disShow3 = false
        } else {
          this.disShow3 = true
        }
      }
    }
  }
}
</script>
<style lang="less" scoped>
.contents {
  overflow: auto;

  .faultIcon {
    width: 16px;
    height: 16px;
    margin-right: 2px;
  }

  .detail_head {
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border);

    .base {
      display: flex;
      position: relative;

      .titleIcon,
      .titleIcon1 {
        width: 56px;
        height: 56px;
        text-align: center;
        border-radius: 8px;
        background: var(--errorAlpha10Per);
        margin-right: 16px;

        .faultIcon {
          width: 32px;
          height: 32px;
          margin-top: 12px;
        }
      }

      .secureName {
        position: absolute;
        right: 0;
        top: 10px;
      }

      .titleIcon1 {
        background: var(--warnAlpha10Per);
      }

      .title {
        width: 80%;
        overflow: hidden;
        .titles {
          font-size: 24px;
          line-height: 24px;
          font-weight: bold;
          color: var(--fontColorTitle;);
        }

        .times {
          display: flex;
          font-size: 14px;
          line-height: 14px;
          margin-top: 14px;

          .timeNav {
            margin-right: 24px;
            color: var(--fontColorSecondary);
            &.spec{
              flex: 1;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            span {
              margin-left: 8px;
              color: var(--fontColorRegular);
            }
            .deviate1 {
              color: var(--error);
            }

            .deviate2 {
              color: var(--warn);
            }
          }
        }
      }
    }

    .steps {
      margin-top: 22px;
      box-sizing: border-box;
      padding: 16px 0px;
      width: 100%;
      border: 1px solid var(--border);

      /deep/ .el-step__title {
        font-weight: bold;
      }

      /deep/ .el-step__description {
        font-size: 14px;
      }

      /deep/ .el-step__title.is-success,
      /deep/ .el-step__title.is-finish {
        color: var(--fontColorTitle) !important;
      }

      /deep/ .el-step__description.is-success,
      /deep/ .el-step__title.is-process,
      /deep/ .el-step__description.is-process,
      /deep/ .el-step__description.is-finish {
        color: var(--fontColorSecondary) !important;
      }

      /deep/ .el-step {
        .el-step__icon {
          width: 12px;
          height: 12px;
          background: var(--elstepText) !important;
          font-size: 0;
          border: none;
        }
      }

      /deep/ .is-finish {
        .el-step__line {
          background: var(--themeColor);
        }

        .el-step__icon {
          width: 12px !important;
          height: 12px !important;
          background: var(--themeColor) !important;
          // top: 4px;
        }
      }

      /deep/ .is-process {
        .el-step__icon {
          width: 20px;
          height: 20px;
          font-size: 0;
          background: var(--background1stLvContainer) !important;
          border: 1px solid var(--themeColor) !important;
          top: -5px;

          .el-step__icon-inner {
            width: 12px;
            height: 12px;
            border-radius: 6px;
            background: var(--themeColor) !important;
          }
        }
      }
    }
  }

  .warrp {
    margin-top: 24px;

    .tabs {
      display: flex;
      justify-content: space-between;
      width: 170px;

      .tab {
        font-size: 16px;
        line-height: 16px;
        font-weight: bold;
        cursor: pointer;

        &.active {
          color: var(--themeColor);
          padding-bottom: 10px;
          border-bottom: 3px solid var(--themeColor);
        }
      }
    }

    .title {
      color: var(--fontColorTitle);
      font-size: 16px;
      line-height: 16px;
      margin-top: 24px;
      display: flex;
      align-content: center;
      justify-content: space-between;
      font-weight: bold;

      .tL {
        display: flex;

        .titleIcon {
          width: 16px;
          height: 16px;
          margin-right: 8px;
        }
      }

      .tR {
        display: flex;
        color: var(--fontColorRegular);
        font-size: 16px;
        cursor: pointer;

        .dropdownIcon {
          width: 16px;
          height: 16px;
        }
      }

      .go {
        transform: rotate(0deg);
        transition: transform .3s ease-in-out;
      }

      .gos {
        transform: rotate(180deg);
        transition: transform .3s ease-in-out;
      }

      @keyframes move {
        0% {
          transform: rotate(-180deg);
        }
        100% {
          transform: rotate(180deg);
        }
      }

      .workIcon {
        display: block;
        width: 16px;
        height: 16px;
        margin: 0 3px;
      }
    }

    .show {
      max-height: 0px;
      overflow: hidden;
    }

    .detailBox {
      font-size: 14px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border);
      &.spec{
        display: flex;
        justify-content: space-between;
      }

      .titles {
        line-height: 14px;
        margin-top: 24px;
        display: flex;
        align-items: center;

        .fL {
          display: inline-block;
          width: 80px;
          color: var(--fontColorRegular);

          // margin-right: 16px;
        }

        .fR {
          color: var(--fontColorTitle);

          span {
            margin-left: 8px;
          }
        }

        .deviate1 {
          color: var(--error);
        }

        .deviate2 {
          color: var(--warn);
        }

        .tag {
          display: inline-block;
          width: 64px;
          height: 28px;
          line-height: 28px;
          text-align: center;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;

          &.level_1 {
            color: #d92b38;
            // border: 1px solid rgba(217, 43, 56, 0.2);
            background: rgba(217, 43, 56, 0.1);
          }

          &.level_2 {
            color: #f2a230;
            // border: 1px solid rgba(242, 162, 48, 0.1);
            background: rgba(242, 162, 48, 0.1);
          }

          &.level_3 {
            color: #3377ff;
            // border: 1px solid rgba(51, 119, 255, 0.1);
            background: rgba(51, 119, 255, 0.1);
          }
        }
      }

      .title {
        font-size: 16px;
        margin-bottom: 16px;
        color: var(--fontColorTitle);

        .reason {
          color: var(--fontColorSecondary);
          margin-left: 8px;
        }
      }
    }
  }
}
.falut-msg{
  margin-top: 22px;
  margin-right: 24px;
}
</style>
