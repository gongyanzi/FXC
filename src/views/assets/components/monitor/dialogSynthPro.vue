<template>
  <div>
    <div class="breakerList scrollWarrp">
      <div class="breakerNav" v-for="(item, index) in arrList" :key="index">
        <div class="breaker-left">
          <span class="breakerName">{{ item.name ?? "--" }}</span>
          <el-button class="status1" v-if="item.lockFlag == 0">分闸</el-button>
          <el-button class="status" v-else>合闸</el-button>
        </div>
        <!-- <div class="breakerRight">
          <el-button size="small" class="open" v-if="item.lockFlag == 0" @click="breakerControl('分闸',item)"><svg-icon icon-class="on-off-green" class-name="operIcon"></svg-icon>分闸</el-button>
          <el-button size="small" v-else class="close" @click="breakerControl('合闸',item)"><svg-icon icon-class="on-off-red" class-name="operIcon"></svg-icon>合闸</el-button>
        </div> -->
      </div>
    </div>
    <div class="footer">
      <el-button class="submits" type="primary" @click="submits">确定</el-button>
    </div>

    <openClosedmodal :from-page-type="fromPageType" v-if="openCloseds" :breakerObj2="itemDomain"
                     :showF="true"></openClosedmodal>
  </div>
</template>
<script>
import http from "http"
import openClosedmodal from "../../../common/equipment/openClosedmodal"
import api from "api"
import {mapGetters} from "vuex"
import {TrackEvent} from "utils/eventTrack"

export default {
  inject: ["domain"],
  props: {
    domainList: []
  },
  components: {
    openClosedmodal
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Monitor"]["eventKey"]
    }
  },
  data() {
    return {
      itemDomain: {},
      openCloseds: false,
      arrList: [],

      stationCode: this.getStationCode
    }
  },
  mounted() {
    this.arrList = this.domainList.pointCodeLockFlag
  },
  methods: {
    breakerControl(str, item) {
      this.itemDomain = {
        code: this.domainList.domainCode,
        type: this.domainList.domainType,
        controlType: str == "合闸" ? 1 : 0,
        switchWays: item.lockMarkers
      }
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
        this.passWordConfirm(value)
      }).catch(() => {
      })
    },
    //控制密码校验
    passWordConfirm(value) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        this.$message({
          type: "success",
          message: "密码正确"
        })
        this.$emit("onSubmit", true)
        let that = this
        this.$nextTick(() => {
          that.openCloseds = true
        })
      })
    },
    fatherClosed() {
      this.openCloseds = false
      this.$emit("onSubmit", false)
    },
    submits() {
      this.$emit("onSubmit", true)
    }
  }
}

</script>
<style scoped lang="less">
/deep/ .el-dialog__body {
  padding-top: 0 !important;
}

.breakerList {
  max-height: 450px;
  overflow: auto;

  .breakerNav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24px 0;
    border-bottom: 1px solid var(--border);

    .breaker-left {
      display: flex;
      align-items: center;

      .item-icon {
        width: 14px;
        height: 14px;
      }

      .breakerName {
        width: 100px;
        font-size: 16px;
        color: var(--fontColorTitle);
        margin: 0 10px;
      }

      .status {
        width: 48px;
        height: 24px;
        border-radius: 24px;
        background: var(--decideButtonAlpha10Per);
        color: var(--decideButton);
        border: none;
        font-size: 14px;
      }

      .status1 {
        width: 48px;
        height: 24px;
        border-radius: 24px;
        background: var(--errorAlpha10Per);
        color: var(--error);
        border: none;
        font-size: 14px;
      }
    }

    .breakerRight {
      display: flex;

      .open {
        width: 60px;
        color: var(--decideButton);
        font-size: 14px;
        height: 24px;
        line-height: 24px;
        border-color: var(--decideButton) !important;
      }

      .close {
        width: 60px;
        border-color: var(--error) !important;
        color: var(--error);
        font-size: 14px;
        height: 24px;
        line-height: 24px;
      }

      .operIcon {
        width: 14px;
        height: 14px;
        margin-right: 4px;
      }
    }
  }

  .breakerNav:last-of-type {
    border-bottom: none !important;
  }
}

.footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
