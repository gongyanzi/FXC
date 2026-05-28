<template>
  <el-dialog title="远程控制" class="dialogClass  lingBut " :visible="showF" :close-on-click-modal="false"
             :before-close="handleClose" width="700px">
    <div class="b_datas " style="overflow: auto;">
      <div class="b_datas3 ">
        <div>
          <div v-if="type == 'DB' && dateRunning.ylist && dateRunning.ylist.length > 0">
            <div class="title">设备此时状态</div>
            <div>
              <template v-for="(item, index) in dateRunning.ylist[0]">
                <div :key='index' v-if="isturns(item.refKey)">
                  {{ item.refKey }}：{{ item.refValue }}
                </div>
              </template>
            </div>
          </div>
        </div>

        <div v-if="type != 'DB'">
          <div v-if="isPSTZB">
            <div class="synthetical_box">
              <div class="synthetical_item" v-for="item in controlList" :key="item">
                <div class="synthetical_item_left">
                  <svg-icon :icon-class="item.icon" class-name="synthetical_icon"></svg-icon>
                  <span>{{ item.groupTagName }}</span>
                  <p class="red" v-if="item.switchStatus == 1">
                    {{ item.groupTagName == "底盘车" ? "连接" : "合闸" }}
                  </p>
                  <p class="green" v-else-if="item.switchStatus == 0">
                    {{ item.groupTagName == "底盘车" ? "未连接" : "分闸" }}
                  </p>
                  <p class="gray" v-else>--</p>
                </div>
                <div>
                  <el-button icon="el-icon-switch-button" class="synthetical_button btn_red"
                             @click="breakerTotalOpenClose(item.type, 1, '', 0, item.triggerMode, item.logBusinessType)">
                    合闸
                  </el-button>
                  <el-button icon="el-icon-switch-button" class="synthetical_button btn_green"
                             @click="breakerTotalOpenClose(item.type, 0, '', 0, item.triggerMode, item.logBusinessType)">
                    分闸
                  </el-button>
                </div>
              </div>
            </div>
          </div>
          <div v-else>
            <div>
              <div class="title">设备此时状态</div>
              <div>
                <el-tag class="btnSty2 red" v-if="breakerObj.faultNum">
                  故障
                </el-tag>
                <el-tag class="btnSty2 orgia" v-if="breakerObj.warnNum">
                  预警
                </el-tag>
                <el-tag v-if="!breakerObj.onlineType" class="btnSty2 gray">
                  离线
                </el-tag>
                <template v-if="breakerObj.onlineType">
                  <span v-if="type == 'NDM' || type == 'NDB' || type == 'NDW'">
                    <el-tag class="btnSty2 red" v-if="breakerObj.openCloseType">
                      合闸
                    </el-tag>
                    <el-tag class="btnSty2 green" v-if="!breakerObj.openCloseType">
                      分闸
                    </el-tag>
                  </span>
                  <span v-if="breakerObj.breakerLargeType == 'NDQ5'">
                    <el-tag :class="['btnSty2', breakerObj.runningFlag2 ? 'red' : 'green']">
                      Qs1{{ breakerObj.runningFlag2 ? "合闸" : "分闸" }}
                    </el-tag>
                    <el-tag :class="['btnSty2', breakerObj.runningFlag3 ? 'red' : 'green']">
                      Qs2{{ breakerObj.runningFlag3 ? "合闸" : "分闸" }}
                    </el-tag>
                    <el-tag :class="['btnSty2', breakerObj.runningFlag4 ? 'red' : 'green']">
                      Qs3{{ breakerObj.runningFlag4 ? "合闸" : "分闸" }}
                    </el-tag>
                  </span>
                  <span v-if="breakerObj.breakerLargeType == 'NDQ3'">
                    <el-tag :class="['btnSty2', breakerObj.runningFlag2 ? 'red' : 'green']">
                      常用电源{{ breakerObj.runningFlag2 ? "合闸" : "分闸" }}
                    </el-tag>
                    <el-tag :class="['btnSty2', breakerObj.runningFlag3 ? 'red' : 'green']">
                      备用电源{{ breakerObj.runningFlag3 ? "合闸" : "分闸" }}
                    </el-tag>
                  </span>
                  <span v-if="breakerObj.breakerLargeType == 'Q3D'
                    ||breakerObj.breakerLargeType == 'Q3C' || breakerObj.breakerLargeType == 'Q5'
                    || isPSTZB">
                    <el-tag class="btnSty2" v-for="item in lockStatusSingleList" :key="item.code"
                            :class="item.value == 0 ? 'red' : 'green'">
                      {{ isPSTZB ? "" : item.name + ": " }}<span>{{ item.value == 0 ? "分闸" : "合闸" }}</span>
                    </el-tag>
                  </span>
                </template>

              </div>
            </div>
            <div v-if="type == 'NDM' || type == 'NDB'">
              <div class="title">试跳指令</div>
              <el-form inline style="margin-top:10px" :model="param" ref="param" :rules="rules">
                <el-form-item prop="protection">
                  <el-select v-model="param.protection" clearable placeholder="试跳类型">
                    <el-option v-for="item in options.trialParam" :value="item.value" :key="item.value"
                               :label="item.key">
                      {{
                        item.key
                      }}
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item prop="open">
                  <el-select v-model="param.open" clearable placeholder="是否脱扣">
                    <el-option v-for="item in options.isParam" :value="item.value" :key="item.value" :label="item.key">
                      {{
                        item.key
                      }}
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item>
                  <el-button class="btnSty3" :disabled="breakerObj.linkFlag == 0 || disableded"
                             @click="breakerCmdTrial2('param', '', 2, '远程试跳')">
                    远程试跳
                  </el-button>
                </el-form-item>
              </el-form>
            </div>
            <div>
              <div class="title">遥控指令</div>
              <div v-if="breakerObj.breakerLargeType == 'NDQ5'">
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s1', 1, 'Qs1合闸', 1)">
                  Qs1合闸
                </el-button>
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s2', 1, 'Qs2合闸', 1)">
                  Qs2合闸
                </el-button>
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s1', 1, 'Qs3合闸', 1)">
                  Qs3合闸
                </el-button>
              </div>
              <div v-if="breakerObj.breakerLargeType == 'NDQ3'">
                <el-button :disabled="!breakerObj.onlineType || disableded" class="btnSty2"
                           @click="breakerTotalOpenClose('00E0', 'aaaa', '遥控命令使能')">
                  遥控命令使能
                </el-button>
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s1', 1, '常用电源合闸', 1)">
                  常用电源合闸
                </el-button>
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s2', 1, '备用电源合闸', 1)">
                  备用电源合闸
                </el-button>
                <el-button :disabled="!breakerObj.onlineType || disableded || !enableCmdSent" class="btnSty2"
                           @click="breakerTotalOpenClose('s3', 0, '远程双分', 1)">
                  远程双分
                </el-button>
              </div>
              <div v-if="type == 'NDM' || type == 'NDB' ||isPSTZB" class="NDM">
                <el-button class="btnSty2" :disabled="!breakerObj.onlineType || disableded"
                           @click="breakerTotalOpenClose('s1', 0, '远程分闸')">
                  远程分闸
                </el-button>
                <el-button class="btnSty2" :disabled="!breakerObj.onlineType || disableded"
                           @click="breakerTotalOpenClose('s1', 1, '远程合闸')">
                  远程合闸
                </el-button>
              </div>
              <div v-if="type == 'NDW'">
                <el-button class="btnSty2" :disabled="!breakerObj.onlineType || disableded">
                  脱扣指令
                </el-button>
                <el-button class="btnSty2" :disabled="!breakerObj.onlineType || disableded"
                           @click="breakerTotalOpenClose('s1', 0, '分闸指令')">
                  分闸指令
                </el-button>
                <el-button class="btnSty2" :disabled="!breakerObj.onlineType || disableded"
                           @click="breakerTotalOpenClose('s1', 1, '合闸指令')">
                  合闸指令
                </el-button>
              </div>
              <div v-if="breakerObj.breakerLargeType == 'Q3C' || breakerObj.breakerLargeType == 'Q3D'">
                <el-button class="btnSty2" @click="breakerTotalOpenClose('s1', 1, '合闸指令')">
                  远程主合
                </el-button>
                <el-button class="btnSty2" @click="breakerTotalOpenClose('s2', 1, '合闸指令')">
                  远程备合
                </el-button>
                <el-button class="btnSty2" @click="breakerTotalOpenClose('s3', 0, '远程双分')">
                  双分
                </el-button>
              </div>
            </div>
            <div v-if="type == 'NDM3E配电型'">
              <div class="title">脱扣试验</div>
              <div>
                <el-button class="btnSty2" :disabled="breakerObj.linkFlag == 0 || disableded"
                           @click="breakerCmdTrialM3ep('002F', 'ffaa ', '脱口试验')">
                  脱扣试验
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import api from "api"
import {Dialog, Tag} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import {EQUIPMENT_TYPE} from "../../../utils/constants"

export default {
  components: {
    elDialog: Dialog,
    elTag: Tag
  },
  props: {
    fromPageType: {
      type: String
    },
    showF: {
      type: Boolean
    },
    breakerObj2: {
      type: Object
    },
    isCirculate: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    isPSTZB() {
      return this.breakerObj.type == EQUIPMENT_TYPE.ZHJDBHQ.type
    }
  },
  data() {
    return {
      passwords: "",
      controlForm: {},
      type: "",
      param: {},
      dateRunning: {},
      timer2: null,
      disableTimer: null,
      breakerObj: {},
      rules: {
        protection: [
          {required: true, message: "请选择试跳类型", trigger: "change"}
        ],
        open: [
          {required: true, message: "请选择是否脱口", trigger: "change"}
        ]
      },
      disableded: false,
      enableCmdSent: false,
      lockStatusSingleList: [],
      controlList: [] //综保远程控制列表,
    }
  },
  created() {
    this.breakerObj = this.breakerObj2
    if (this.breakerObj.breakerLargeType == "NDM3E配电型 ") {
      this.type = "NDM3E配电型"
      return
    }
    this.type = this.breakerObj2.type //this.dictionaries.breakerlist[this.breakerObj.type]
    if (this.type == "DB") {
      this.getRunningState()
    } else {
      this.getCurState()
    }
    if (this.isPSTZB) {
      this.getRemoteControl()
    }
  },
  beforeDestroy() {
    this.clearTimer()
  },
  methods: {
    clearTimer() {
      clearInterval(this.timer2)
      this.timer2 = null
      clearTimeout(this.disableTimer)
      this.disableTimer = null
    },
    isturns(data) {
      if (data) {
        let num = ""
        num = data.substring(0, 2)
        if (num == "DO") {
          return true
        } else {
          return false
        }
      } else {
        return false
      }
    },
    breakerTotalOpenClose(switchWays, controlType, mess, isNdq = 0, triggerMode, logBusinessType) {
      let obj = {
        domainCode: this.breakerObj.code,
        switchWays,
        controlType,
        triggerMode,
        logBusinessType
      }
      const headers = {
        "pageKey": this.fromPageType,
        "projectId": this.getStationInfo.projectId
      }
      http(api.getMonitorControlBreakerStatus, obj, headers).then(res => {
        if (isNdq == 1) {
          this.enableCmdSent = true
        }
        this.getBreakerCmdAck(res, mess)
      })
    },
    breakerCmdTrial2(formName, refKey, refValue, mess) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.breakerTotalOpenClose(refKey, refValue, mess)
        } else {
          console.log("error submit!!")
          return false
        }
      })
    },
    breakerCmdTrialM3ep(refKey, refValue, mess) {
      let obj = {
        accountCode: this.getAccountNameCn.accountCode,
        breakerCode: this.breakerObj.breakerCode,
        refKey: refKey,
        refValue: refValue
      }
      http(api.breakerCmdTrialM3ep, obj).then((res) => {
        this.getBreakerCmdAck(res, mess)
      })
    },
    getBreakerCmdAck(id, mess) {
      this.$message({
        type: "success",
        message: mess + "命令下发成功"
      })
      let that = this
      let i = 0
      if (mess !== "遥控命令使能") {
        this.disableded = true
      }
      if (this.isCirculate) {
        this.clearTimer()
        this.disableTimer = setTimeout(() => {
          this.disableded = false
        }, 6000)
        this.timer2 = setInterval(() => {
          that.getCurState()
          if (i > 5) {
            this.clearTimer()
          }
          i++
        }, 3000)
      } else {
        this.handleClose()
      }

    },
    handleClose() {
      this.$parent.fatherClosed(this.breakerObj.openCloseType)
    },
    getRunningState() {
      http(api.getRunningState, {
        breakerCode: this.breakerObj.breakerCode
      }).then((res) => {
        this.dateRunning = res
      })
    },
    getCurState() {
      http(api.getMonitorQueryBreakerStatus, {domainCode: this.breakerObj.code}).then((res) => {
        this.breakerObj = {...this.breakerObj, ...res}

        if (this.breakerObj.breakerLargeType == "Q3D" ||
            this.breakerObj.breakerLargeType == "Q3C" || this.breakerObj.breakerLargeType == "Q5" || this.isPSTZB) {
          // 双电源闸位状态
          http(api.getQueryLockStatusSingle, {sn: this.breakerObj.breakerCode}).then((statusRes) => {
            this.lockStatusSingleList = statusRes
          })
        }
      })
    },
    getRemoteControl() {
      http(api.remoteControlList, {
        projectId: this.getStationCode,
        domainCode: this.breakerObj2.code,
        breakerCode: this.breakerObj2.breakerCode,
        protocol: this.breakerObj2.protocol
      }).then((res) => {
        res.forEach(element => {
          // eslint-disable-next-line default-case
          switch (element.groupTagName) {
            case "接地刀":
              element.icon = "tree6"
              break
            case "底盘车":
              element.icon = "tree24"
              break
            case "断路器":
              element.icon = "tree10"
              break
          }
          this.controlList = res
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>

.b_datas {
  min-height: 300px;
  padding-top: 15px;
  text-align: left;

  .passBox {
    padding: 100px 50px 0 50px;

    .dialog-footer {
      text-align: center;
      margin-top: 100px;

      .el-button {
        padding: 15px 40px !important;
      }
    }
  }

  .btnSty2 {
    padding: 8px 20px !important;
    line-height: 1.8rem;
    // width: 90px;
    text-align: center;
    // height: 3rem;
    margin: 10px 10px 10px 0;
  }

  .btnSty3 {
    padding: 8px 16px !important;
    line-height: 1.8rem;
    width: 90px;
    text-align: center;
    // height: 3rem;
  }

  .title {
    color: var(--fontColorTitle);
    font-size: 1.4rem;
    font-weight: bold;
  }
}

.el-form-item {
  margin-right: 10px !important;
}

.gray {
  background: #f5f5f5;
  color: #858ebd;
}

.orgia {
  background: rgba(255, 166, 29, 0.2);
  color: rgba(255, 166, 29, 1);
}

.red {
  background: rgba(217, 43, 56, 0.2);
  color: rgba(217, 43, 56, 1);
}

.green {
  background: rgba(94, 214, 200, 0.2);
  color: rgba(94, 214, 200, 1);
}

.btn_red {
  color: rgba(217, 43, 56, 1);
  border: 1px solid rgba(217, 43, 56, 1) !important;

  &:hover {
    color: rgba(217, 43, 56, 1);
    background: rgba(217, 43, 56, 0.2);
  }
}

.btn_green {
  color: rgba(94, 214, 200, 1);
  border: 1px solid rgba(94, 214, 200, 1) !important;

  &:hover {
    color: rgba(94, 214, 200, 1);
    background: rgba(94, 214, 200, 0.2);
  }
}

.blue {
  background: rgba(45, 120, 255, 0.2);
  color: rgba(45, 120, 255, 1);
}

.m_lg {
  margin-left: 80px !important;
}

/deep/ .el-tag {
  border: none !important;
}

.synthetical_box {
  width: 100%;

  .synthetical_item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 50px;
    border-bottom: 1px solid var(--border);

    .synthetical_item_left {
      display: flex;
      align-items: center;

      .synthetical_icon {
        width: 16px;
        height: 16px;
        margin-right: 10px;
      }

      p {
        width: 50px;
        height: 20px;
        text-align: center;
        line-height: 20px;
        border-radius: 20px;
        font-size: 12px;
        margin-left: 20px;
      }
    }

    .synthetical_button {
      width: 70px;
      height: 25px !important;
    }
  }

}
</style>
