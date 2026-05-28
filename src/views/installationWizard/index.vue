<template>
  <div class="installation_container scrollWarrp">
    <h1>安装向导</h1>
    <div class="steps">
      <el-steps :active="actives" align-center finish-status="success">
        <el-step v-for="item in detailContenTflow" :key="item.flowStatus">
          <template slot="title">
            <div :class="'slotTitle' + item.flowStatus">
              {{ item.flowStatusName }}
            </div>
          </template>
        </el-step>
      </el-steps>
    </div>
    <div class="line"></div>
    <div class="installation_content">
      <businessInfor v-if="actives == 0" ref="businessInfor" :infoForm="infoForm"></businessInfor>
      <configLicense v-if="actives == 1" ref="configLicense" :configForm="configForm"></configLicense>
    </div>
    <div class="line"></div>
    <div class="button">
      <div style="cursor: pointer;" v-show="actives > 0" @click="goBack">
        <i class="el-icon-arrow-left"></i>
        <span style="margin-left: 5px;">返回</span>
      </div>
      <div class="right">
        <el-button type="primary" @click="nextStep('ruleForm')">下一步</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import {Steps, Step} from "element-ui"
import businessInfor from "./components/businessInfor"
import configLicense from "./components/configLicense"
export default {
  components: {
    elSteps: Steps,
    elStep: Step,
    businessInfor,
    configLicense
  },
  data() {
    return {
      actives: 0,
      detailContenTflow: [
        {
          flowStatus: 1,
          flowStatusName: "企业信息"
        },
        {
          flowStatus: 2,
          flowStatusName: "配置License"
        },
        {
          flowStatus: 3,
          flowStatusName: "完成安装"
        }
      ],
      infoForm: {
        name: "",
        logo: "",
        phone: "",
        password: "",
        confirmPsd: "",
        email: ""
      },
      configForm: {
        resource: "1",
        fileList: []
      }
    }
  },
  methods: {
    goBack(){
      this.actives--
    },
    nextStep() {
      // if (this.actives++ > 2) {
      //   this.actives = 0
      // }
      if (this.actives == 0) {
        this.$refs.businessInfor.$refs.ruleForm.validate((valid) => {
          if (valid) {
            this.actives = 1
            
          } else {
            console.log("error submit!!")
            return false
          }
        })
      }else if ( this.actives == 1) {
        this.$refs.configLicense.$refs.ruleForm.validate((valid) => {
          if (valid) {
            this.actives = 2
          } else {
            console.log("error submit!!")
            return false
          }
        })
      }
    }
  }
}
</script>

<style scoped lang="less">
.installation_container {
  width: 65%;
  margin: 30px auto;
  background: var(--background1stLvContainer);
  border-radius: 10px;
  padding-top: 30px;
  overflow: scroll;

  h1 {
    text-align: center;
    font-size: 32px;
    color: var(--fontColorTitle);
  }

  .steps {
    margin-top: 10px;
    padding: 16px 0px;
    width: 100%;
    margin-left: -35px;

    ::v-deep .el-step {
      .el-step__head {
        &.is-finish {
          .el-step__line {
            margin: 5px 25px 0 120px !important;
            background: transparent;
            height: 1px;
            border: 1px dashed;
          }

          .el-step__icon {
            width: 32px;
            height: 32px;
            background: var(--themeColor) !important;
            color: #fff;
            .el-step__icon-inner {
              font-weight: 400;
            }
          }
        }
      }

      .el-step__main {
        .el-step__title {
          &.is-finish {
            .slotTitle1 {
              width: 88px;
              position: absolute;
              right: 88px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle2 {
              width: 88px;
              position: absolute;
              right: 78px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle3 {
              width: 88px;
              position: absolute;
              right: 88px;
              top: -3px;
              font-weight: 400;
              color: var(--fontColorSecondary);
            }
          }
        }
      }

      .el-step__head {
        &.is-process {
          .el-step__line {
            // margin: 5px 25px 0 120px !important;
            margin-top: 5px;
            background: transparent;
            height: 1px;
            border: 1px dashed;
            width: 348px;
          }

          .el-step__icon {
            width: 32px;
            height: 32px;
            background: var(--themeColor) !important;
            color: #fff;
            border: none;

            .el-step__icon-inner {
              font-weight: 400;
            }
          }
        }
      }

      .el-step__main {
        .el-step__title {
          &.is-process {
            .slotTitle1 {
              background: #fff;
              width: 78px;
              position: absolute;
              // right: 78px;
              right: 96px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle2 {
              text-align: center;
              background: #fff;
              width: 110px;
              position: absolute;
              // right: 78px;
              right: 68px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle3 {
              width: 88px;
              position: absolute;
              right: 88px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }
          }
        }
      }

      .el-step__head {
        &.is-wait {
          .el-step__line {
            margin: 5px 25px 0 120px !important;
            background: transparent;
            height: 1px;
            border: 1px dashed;
          }

          .el-step__icon {
            width: 32px;
            height: 32px;
            background: #DAE0E6 !important;
            color: var(--fontColorSecondary);
            border: none;

            .el-step__icon-inner {
              font-weight: 400;
            }
          }
        }
      }

      .el-step__main {
        .el-step__title {
          &.is-wait {
            .slotTitle1 {
              width: 88px;
              position: absolute;
              right: 78px;
              top: -3px;
              font-weight: 400;
              color: var(--fontColorSecondary);
            }

            .slotTitle2 {
              width: 88px;
              position: absolute;
              right: 78px;
              top: -3px;
              font-weight: 400;
              color: var(--fontColorSecondary);
            }

            .slotTitle3 {
              width: 88px;
              position: absolute;
              right: 88px;
              top: -3px;
              font-weight: 400;
              color: var(--fontColorSecondary);
            }
          }
        }
      }

      .el-step__head {
        &.is-success {
          .el-step__line {
            // margin: 5px 25px 0 120px !important;
            margin-top: 5px;
            background: transparent;
            height: 1px;
            border: 1px dashed;
            width: 348px;
          }

          .el-step__icon {
            width: 32px;
            height: 32px;
            background: var(--background1stLvContainer) !important;
            color: var(--themeColor);

            .el-step__icon-inner {
              font-weight: 400;
            }
          }
        }
      }

      .el-step__main {
        .el-step__title {
          &.is-success {
            .slotTitle1 {
              background: #fff;
              width: 78px;
              position: absolute;
              // right: 78px;
              right: 96px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle2 {
              text-align: center;
              background: #fff;
              width: 110px;
              position: absolute;
              // right: 78px;
              right: 68px;
              top: -3px;
              font-weight: 400;
              color: var(--themeColor);
            }

            .slotTitle3 {
              width: 88px;
              position: absolute;
              right: 88px;
              top: -3px;
              font-weight: 400;
              color: var(--fontColorSecondary);
            }
          }
        }
      }

      .stepicon {
        width: 32px;
        height: 32px;
        background: var(--background2ndLvContainer);
      }
    }

    ::v-deep .el-step__line-inner {
      border-color: transparent !important;
    }

    ::v-deep .el-step__title.is-success,
    ::v-deep .el-step__title.is-finish {
      color: var(--fontColorTitle) !important;
      font-size: 16px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
      padding-bottom: 20px;
    }
  }

  .line {
    width: 100%;
    height: 1px;
    background: var(--border);
  }

  .installation_content {
    padding: 20px 40px;
  }

  .button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 20px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    color: var(--fontColorTitle);
    line-height: 16px;
    text-align: left;
    font-style: normal;

    .right {
      margin-left: auto;
    }
  }
}
</style>
