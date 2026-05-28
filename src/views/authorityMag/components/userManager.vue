<template>
  <div>
    <div class="managerForm">
      <el-form inline label-width="140px" :model="managerForm" :rules="managerRules" ref="managerForm">
        <el-form-item label="新的企业管理员" prop="transferUserId">
          <el-select
              props="transferUserId"
              autocomplete="off"
              v-model="managerForm.transferUserId"
              filterable
              remote
              clearable
              reserve-keyword
              placeholder="请选择"
              :remote-method="remoteMethod"
              :loading="loading">
            <el-option
                v-for="item in options"
                :key="item.userId"
                :label="item.nickName"
                :value="item.userId">
              <div class="managerSelect">
                <iw-avatar :head-image="item?.headImageUrl" :size="30" class="el-avatar" :user-name="item?.nickName"/>
                <span class="managerName">{{ item.nickName }}</span>
                <span class="managerPhone">{{ '（' + item.phone + '）' }}</span>
              </div>

            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="登陆密码" prop="currUserPwd">
          <el-input placeholder="请输入登陆密码" maxlength="15" v-model.trim="managerForm.currUserPwd" type="password"
                    class="inputs">
          </el-input>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import iwAvatar from "components/iw/iwAvatar"

export default {
  props: {
    currentUser: {}
  },
  components: {
    iwAvatar
  },
  mounted() {
  },
  data() {
    return {
      managerForm: {},
      managerList: [],
      loading: false,
      options: [],
      list: [],
      managerRules: {
        transferUserId: [{required: true, message: "请选择企业管理员", trigger: "change"}],
        currUserPwd: [{required: true, message: "请输入密码", trigger: "blur"}]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    transferUserId(){
      return this.managerForm.transferUserId
    }
  },
  watch: {
    transferUserId(){
      this.options = []
    }
  },
  methods: {
    //远端搜索
    remoteMethod(query) {
      this.options = []
      if (query !== "") {
        this.loading = true
        http(api.findByUsernameOrNickName, {keyword: query}).then((res) => {
          this.loading = false
          this.options = res
        })
      } else {
        this.options = []
      }
    },
    //变更企业管理员提交
    handleUpdateManager() {
      this.$refs["managerForm"].validate((valid) => {
        if (valid) {
          let sendObj = JSON.parse(JSON.stringify(this.managerForm))
          sendObj.transferUserId = Number(this.managerForm.transferUserId)
          // eslint-disable-next-line no-undef
          sendObj.currUserPwd = hex_md5(this.managerForm.currUserPwd)
          sendObj.currUserId = this.currentUser
          http(api.changeCustomAdmin, sendObj).then(() => {
            this.$message({type: "success", message: "变更成功"})
            this.closeDialog()
          })
        } else {
          return false
        }
      })
    },
    closeDialog() {
      this.$emit("handleDialog", 3)
    }

  }
}
</script>
<style lang="less" scoped>

.managerForm {
  /deep/ .el-form--inline .el-select {
    width: 280px !important;
  }

  /deep/ .el-input {
    width: 280px !important;
  }

  /deep/ .el-form-item__label {
    line-height: 40px;
  }
}

.managerSelect {
  display: flex;

  .avatarImgBox{
    width: 30px;
    height: 30px;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 8px;

    .avatarImg{
      width: 100%;
      height: 100%;
    }
  }

  .el-avatar {
    border-radius: 50%;
    width: 30px;
    height: 30px;
    line-height: 30px;
    margin-right: 10px;
  }

  .managerName {
    color:var(--fontColorRegular);
    line-height: 30px;
  }

  .managerPhone {
    color: red;
    padding-left: 10px;
    line-height: 30px;
    font-size: 16px;
  }
}
</style>
