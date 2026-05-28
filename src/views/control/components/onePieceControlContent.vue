<template>
  <div class="onePiece-conent">
    <div class="content">
      <div class="breakImg"></div>
      <div class="brankCont">
        <div class="title">您已选择<span>{{ this.domainList.length }}</span>台设备</div>
        <div class="type">{{ openNum }}台分闸，{{ closeNum }}台合闸</div>
        <div class="type" v-if="energySubMameList.length>0">
          <span v-for="(item, i) in energySubMameList" :key="item.name">
            {{ item.num }}台{{ item.name }}<span class="comma" v-if="i != energySubMameList.length - 1">，</span>
          </span>
        </div>
        <div class="fault" v-if="faultNum">{{ faultNum }}台故障，请谨慎操作</div>
      </div>
    </div>
    <div class="oper">
      <div class="title">
        <svg-icon icon-class="on-off" class-name="status-icon"></svg-icon>
        分合闸控制
      </div>
      <div class="btn">
        <el-button class="open" @click="breakerControl('分闸')">
          <svg-icon icon-class="on-off-green" class-name="operIcon"></svg-icon>
          分闸
        </el-button>
        <el-button class="close" @click="breakerControl('合闸')">
          <svg-icon icon-class="on-off-red" class-name="operIcon"></svg-icon>
          合闸
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {TrackEvent} from "utils/eventTrack"

export default {
  data() {
    return {
      name: ""
    }
  },
  props: {
    domainList: [],
    energySubMameList: {
      type: Array,
      default: () => []
    },
    faultNum: {
      type: Number,
      default: 0
    },
    openNum: {
      type: Number,
      default: 0
    },
    closeNum: {
      type: Number,
      default: 0
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"])
  },
  methods: {
    breakerControl(str) {
      if (this.domainList.length == 0) {
        this.$message({
          type: "error",
          message: "请先选择设备"
        })
        return
      }
      this.$prompt("控制密码", "远程" + str, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputType: "password",
        inputPlaceholder: "请输入控制密码",
        inputValidator: (val) => {
          if (val.length == 0) {
            return "密码不能为空"
          }
          if (val.length > 0 && val.length < 30) {
            return true
          } else {
            return "长度超出限制"
          }
        }
      }).then(({value}) => {
        this.passWordConfirm(value, str)
      }).catch(() => {
      })
    },
    //控制密码校验
    passWordConfirm(value, str) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        // this.$message({
        //   type: "success",
        //   message: "密码正确"
        // })
        let obj = {
          value: str == "合闸" ? 1 : 0,
          snList: this.domainList
        }
        const headers = {
          "pageKey": TrackEvent["Breaker_Control_Page_Batch_Control"]["eventKey"],
          "projectId": this.getStationInfo.projectId
        }
        http(api.controlBreakerOpenClose, obj, headers).then((res) => {
          console.log(res)
          this.$message({
            type: "success",
            message: "远程一键" + str + "命令已发送"
          })
        })
      })
    }
  }
}
</script>
<style lang="less">
.onePiece-conent {
  padding: 0 !important;
}

.el-message-box__header {
  padding: 24px;

  .el-message-box__title {
    color: var(--fontColorTitle);
    font-weight: bold;
    border: none !important;
    padding: 0 !important;
  }
}

.el-message-box__headerbtn {
  top: 26px;
}

.el-message-box__content {
  border-top: 1px solid var(--border);
  color: var(--fontColorRegular) !important;
  padding: 20px 24px;
  padding-bottom: 0;
}

.el-button--primary {
  color: #fff;
  background-color: #00d8c3;
  border-color: #00d8c3;
}
</style>
<style lang="less" scoped>
.onePiece-conent {
  //   height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;

  .content {
    // padding-bottom: 22px;
    margin-bottom: 24px;
    // border-bottom: 1px solid var(--border);
    display: flex;
    background: url(../../../assets/dark/breakerBg.png) no-repeat;
    background-size: 100% 100%;

    .breakImg {
      width: 220px;
      height: 150px;
      margin-right: 40px;
    }

    .brankCont {
      .title {
        color: var(--fontColorTitle);
        font-size: 24px;
        line-height: 24px;
        margin-bottom: 14px;
        font-weight: bold;
        margin-top: 30px;

        span {
          color: var(--themeColor);
        }
      }

      .type {
        padding-left: 5px;
        color: var(--fontColorSecondary);
        font-size: 16px;
        line-height: 16px;
        margin-bottom: 8px;
        position: relative;
        display: flex;


        &::after {
          content: '';
          width: 3px;
          height: 3px;
          border-radius: 3px;
          background: var(--fontColorSecondary);
          position: absolute;
          left: 0px;
          top: 9px;
        }
      }

      .fault {
        color: var(--error);
        font-size: 16px;
        line-height: 16px;
        position: relative;
        padding-left: 5px;

        &::after {
          content: '';
          width: 3px;
          height: 3px;
          border-radius: 3px;
          background: var(--error);
          position: absolute;
          left: 0px;
          top: 9px;
        }
      }
    }
  }

  .oper {
    padding-left: 24px;

    .title {
      font-size: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      display: flex;
      align-items: center;

      .status-icon {
        width: 18px;
        height: 18px;
        margin-right: 8px;
      }
    }

    .btn {
      margin-top: 25px;

      .open {
        border: 1px solid var(--decideButton) !important;
        background: var(--decideButtonAlpha10Per);
        color: var(--decideButton);

        &:hover {
          background: rgba(0, 216, 195, 0.2);
          color: #2EE6CC;
        }
      }

      .close {
        border: 1px solid var(--error) !important;
        background: var(--errorAlpha10Per);
        color: var(--error);
        margin-left: 24px !important;

        &:hover {
          background: rgba(217, 43, 56, 0.2);
          color: #E14C51;
        }
      }
    }

    .operIcon {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
  }
}
</style>
