<template>
  <div class="onePiece-conent">
    <div class="content"></div>
    <div class="brankCont">
        <div class="title">您已选择<span> {{ this.checkedNodes.length }} </span>台设备</div>
        <div class="brankCont_type">{{ openNum }}台分闸，{{ closeNum }}台合闸</div>
    </div>
    <div class="oper">
      <div class="btn_box">
        <el-button class="open" @click="breakerControl('分闸')" circle>
          <svg-icon icon-class="onoffgreen" class-name="on-off-green"></svg-icon>
        </el-button>
        <p>分闸</p>
      </div>
      <div class="btn_box">
        <el-button class="close" @click="breakerControl('合闸')" circle>
          <svg-icon icon-class="onoffred" class-name="on-off-green"></svg-icon>
        </el-button>
        <p>合闸</p>
      </div>
    </div>
    <el-dialog :title="'一键' + isOpenOrClose" :visible.sync="dialogPwdFormVisible" 
      :close-on-click-modal="false" width="30%">
      <el-form ref="pwdForm" :model="pwdForm" :rules="pwdFormRules">
        <el-form-item label="控制密码" prop="pwd">
          <el-input v-model="pwdForm.pwd"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="closeDialog">取 消</el-button>
        <el-button type="primary" @click="passWordConfirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import bus from "components/common/bus"
import {Dialog} from "element-ui"
import {mapGetters} from "vuex"
import {checkLogin4} from "utils/rules"

export default {
  data() {
    return {
      checkedNodes: [],
      pwdForm: {},
      pwdFormRules: {
        pwd: [
          {required: true, message: "请输入控制密码", trigger: "blur"},
          {validator: checkLogin4, message: "8至20位数字、大小写英文、特殊字符四选三", trigger: "blur"}
        ]
      },
      isOpenOrClose: "",
      dialogPwdFormVisible: false
    }
  },
  components: {
    elDialog: Dialog
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"]),
    // 0:分闸,1:合闸
    openNum() {
      return this.checkedNodes.filter(item => item.lockStatus == 0).length
    },
    closeNum() {
      return this.checkedNodes.filter(item => item.lockStatus == 1).length
    }
  },
  mounted() {
    bus.$on("checkChange", (key, checked)=>{
      // this.checkedNodes = checked.checkedNodes
      checked.checkedNodes.forEach(item => {
        if (item.breakerCode !== null) {
          this.checkedNodes.push(item)
        }
      })
    })
  },
  methods: {
    breakerControl(str) {
      if (this.checkedNodes.length == 0) {
        this.$message({
          type: "warning",
          message: "请选择设备"
        })
        return
      }
      this.isOpenOrClose = str
      this.dialogPwdFormVisible = true
    },
    //控制密码校验
    passWordConfirm() {
      this.$refs.pwdForm.validate((valid) => {
        if (valid) {
          http(api.deviceControlCheckControlPwd, {
            // eslint-disable-next-line no-undef
            oldControlPwd: hex_md5(this.pwdForm.pwd),
            projectId: this.getStationCode
          }).then(() => {
            let obj = {
              value: this.isOpenOrClose == "合闸" ? 1 : 0,
              snList: this.checkedNodes.map(item => item.breakerCode)
            }
            http(api.deviceControlBatchOpenClose, obj).then(() => {
              this.$message({
                type: "success",
                message: this.isOpenOrClose + "成功"
              })
              this.$refs.pwdForm.resetFields()
              this.dialogPwdFormVisible = false
              this.checkedNodes = []
              bus.$emit("refreshDeviceList")
            })
          }).catch(() => {
            this.$message({
              type: "error",
              message: "密码错误"
            })
          })
        }
      })
    },
    closeDialog() {
      this.$refs.pwdForm.resetFields()
      this.dialogPwdFormVisible = false
    }
  }
}
</script>
<style lang="less" scoped>
.onePiece-conent {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--background1stLvContainer);
  border-radius: 16px;

  .content {
    margin: 100px 0 32px 0;
    width: 200px;
    height: 212px;
    background: url(../../../assets/white/monitor/breakControl.png) no-repeat;
    background-size: 100% 100%;
  }
  .brankCont {
    .title {
      margin-bottom: 14px;
      color: var(--fontColorTitle);
      font-size: 24px;
      font-weight: bold;

      span {
        color: var(--themeColor);
      }
    }

    .brankCont_type {
      text-align: center;
      color: var(--fontColorSecondary);
      font-size: 16px;
    }

  }
  .oper {
    width: 200px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 25px;
    .btn_box{
      text-align: center;
      p{
        margin-top: 16px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 16px;
        color: var(--fontColorTitle);
      }
    }
    .on-off-green{
      width: 30px;
      height: 30px;
    }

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

      &:hover {
        background: rgba(217, 43, 56, 0.2);
        color: #E14C51;
      }
    }
    .operIcon {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
  }
}
.el-button.is-circle {
  padding: 20px;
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

::v-deep .custom-prompt-class .el-message-box__btns .el-button--primary {
  color: #fff;
  background-color: #00d8c3 !important;
  border-color: #00d8c3;
}
</style>
