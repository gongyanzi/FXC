<template>
  <div class="top">
    <div>
      <div class="toptitle">
        <span><img :src="$loadImg('/global/magicLinkPower.png')">智慧能源管理</span>
      </div>
      <div class="title-left-wrapper">
        <img :src="logoImg" class="logo" @error="handleLogoError"/>
        <span class="date-time">{{ sday }}</span>
        <template v-if="wearther && wearther.temperature">
          <span class="weather-text">{{ wearther?.weather }}</span>
          <span class="temperature">{{ wearther?.temperature }}℃</span>
        </template>
      </div>

      <div class="buttsonsp" v-if="falg == 'yes'">
        <div class="user-name">
          <span class="el-dropdown-link" @click="handleVoice">
            <el-tooltip class="item" content="声音" effect="dark" placement="bottom">
              <img
                  :src="require(getSoundSwitch ? '../../../assets/dark/voice-blue.png' : '../../../assets/dark/mute-blue.png')"/>
            </el-tooltip>
          </span>
          <span class="el-dropdown-link" @click="handleProjectManageClick">
            <el-tooltip class="item" effect="dark" content="项目管理" placement="bottom">
              <img src="../../../assets/dark/homeIcon5.png"/>
            </el-tooltip>
          </span>
          <span v-if="disables" class="el-dropdown-link" @click="goSys">
            <el-tooltip class="item" effect="dark" content="系统管理" placement="bottom">
              <img src="../../../assets/dark/homeIcon2.png"/>
            </el-tooltip>
          </span>
          <span class="el-dropdown-link" @click="goOut">
            <el-tooltip class="item" effect="dark" content="编辑自定义板块" placement="bottom">
              <img src="../../../assets/dark/homeIcon3.png"/>
            </el-tooltip>
          </span>
          <span class="el-dropdown-link">
            <el-dropdown size="middle" class="user-name" trigger="click" @command="handleCommand">
              <span>
                <img src="../../../assets/dark/homeIcon1.png"/>
              </span>
              <el-dropdown-menu slot="dropdown" class="center-user">
                <div class="top-wrapper">
                  <iw-avatar :head-image="getAccountNameCn.headImageUrl" :size="40"
                             :user-name="getAccountNameCn.accountNameCn"/>
                  <div class="userNames">
                    <div class="uName">{{ getAccountNameCn.accountNameCn }}</div>
                    <div class="rName">{{ getAccountNameCn.roleName }}</div>
                  </div>
                </div>
                <el-dropdown-item command="loginUser">
                  <svg-icon icon-class="personIcon2" class-name="personIcon"/>个人中心
                </el-dropdown-item>
                <span class="border"/>
                <el-dropdown-item command="loginout" class="logout">
                  <svg-icon icon-class="personIcon4" class-name="personIcon"/>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </span>
        </div>
      </div>
    </div>
    <el-dialog :visible.sync="dialogFormVisible" class="dialogSheng" :show-close="false" width="450px"
               :close-on-press-escape="false" :close-on-click-modal="false">
      <div slot="title" class="dialog-head">
        <i class="el-icon-user-solid icons"></i> 账户信息
      </div>
      <el-form :model="form" id="login">
        <el-form-item>
          <el-input class="login_input" v-model="form.accountName" disabled>
            <template slot="prepend"><span><img :src="$loadImg('/new/modalicon5.png')"/>账号</span></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input class="login_input" v-model="form.accountNameCn" disabled>
            <template slot="prepend"><span><img :src="$loadImg('/new/modalicon4.png')"/>姓名</span></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input class="login_input" v-model="form.contactTelephone" disabled>
            <template slot="prepend"><span><img :src="$loadImg('/new/modalicon3.png')"/>手机</span></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input class="login_input" v-model="form.email" disabled>
            <template slot="prepend"><span><img :src="$loadImg('/new/modalicon2.png')"/>邮箱</span></template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input class="login_input" v-model="form.companyName" disabled>
            <template slot="prepend"><span><img :src="$loadImg('/new/modalicon1.png')"/>公司</span></template>
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="langbutton" @click="dialogFormVisible = false">取 消</el-button>
        <el-button class="langbutton" type="primary" @click="dialogFormVisible = false">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import dayjs from "dayjs"
import {Dialog, Dropdown, DropdownItem, DropdownMenu, Tooltip} from "element-ui"
import http from "http"
import weather from "view/center/js/weather"
import {mapGetters, mapMutations} from "vuex"
import routerMenu from "view/center/js/routerMenu"
import iwAvatar from "components/iw/iwAvatar"
import {toNumber} from "lodash"

export default {
  mixins: [weather, routerMenu],
  data() {
    return {
      timeId: "",
      sday: "",
      wearther: {},
      dialogFormVisible: false,
      radio: "0",
      form: {},
      listlogin: []
    }
  },
  components: {
    elDialog: Dialog,
    elTooltip: Tooltip,
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    iwAvatar
  },
  computed: {
    ...mapGetters("login", ["getSoundSwitch", "getAccountNameCn", "getCustomInfo"]),
    disables() {
      return this.getAccountNameCn.identityType === 100 || !!this.getAccountNameCn?.roleMenuVoMap?.groupMenuLeft?.length
    },
    logoImg() {
      if (this.getCustomInfo?.logo) {
        return this.$imageUrls + "/" + this.getCustomInfo.logo
      }
      return this.$loadImg("/global/logo.svg")
    }
  },
  created() {
    if (this.getAccountNameCn.oprMin) {
      this.radio = JSON.stringify(this.getAccountNameCn.oprMin)
    }
  },
  mounted() {
    this.loadCustomInfo()
    this.timeId = setInterval(() => {
      this.sday = dayjs().format("YYYY-MM-DD HH:mm:ss")
    }, 1000)
  },
  beforeDestroy() {
    clearInterval(this.timeId)
    this.timeId = null
  },
  methods: {
    ...mapMutations("login", ["setEntrance", "setCustomInfo"]),
    ...mapMutations("login", ["setAccountNameCn"]),
    ...mapMutations("login", ["setSoundSwitch"]),
    ...mapMutations("login", ["setUserId"]),
    ...mapMutations(["resetStore"]),
    handleLogoError(e) {
      e.target.src = this.$loadImg("/global/logo.svg")
      e.target.onerror = null
    },
    loadCustomInfo() {
      if (!this.getCustomInfo?.customId) {
        http(api.customDetail, {customId: this.getAccountNameCn.customId}).then((res) => {
          this.setCustomInfo(res)
        })
      }
    },
    goSys() {
      this.setEntrance("consloe")
      let url = ""
      if (this.getAccountNameCn.roleMenuVoMap.groupMenuLeft[0].children.length === 0) {
        url = this.getAccountNameCn.roleMenuVoMap.groupMenuLeft[0].routeUrl
      } else {
        url = this.getAccountNameCn.roleMenuVoMap.groupMenuLeft[0].children[0].routeUrl
      }
      this.$router.push(url)
    },
    goOut() {
      this.$router.push("/centerSet")
    },
    handleCommand(command) {
      if (command === "loginout") {
        localStorage.removeItem("ms_username")
        sessionStorage.clear()
        this.resetStore()
        this.setUserId("")
        this.$router.push("/")
      } else if (command === "loginUser") {
        this.dialogFormVisible = true
      }
    },
    handleProjectManageClick() {
      this.$parent.dialogShow("normalNum")
    },
    handleVoice() {
      const newStatus = toNumber(!this.getSoundSwitch)
      http(api.updateSoundSwitch, {userId: this.getAccountNameCn.userId, soundSwitch: newStatus})
        .then(() => this.setSoundSwitch(newStatus))
    }
  },
  props: {
    falg: {
      type: String
    }
  },
  watch: {}
}
</script>
<style scoped lang="less" media="screen">
@import './../less/login.less';

.top {
  width: 100%;
  position: relative;
  height: 8rem;

  .logo {
    float: left;
    text-align: left;
    //width: 100px;
    img {
      width: 100px;
      margin: 0 10px;
      height: 23px;
      object-fit: contain;
    }
  }

  .toptitle {
    width: 100%;
    line-height: 9rem;
    background: url(../../../assets/white/center/topBgCenter.png) no-repeat;
    background-size: 100% 100%;
    align-items: center;
    letter-spacing: 3px;

    span {
      font-size: 2.5rem;
      color: #fff;
      text-shadow: 0px 0px 20px #18ab9a;
    }

    img {
      vertical-align: middle;
      margin-right: 8px;
      height: 2.8rem;
      object-fit: contain;
    }
  }

  .buttsonsp {
    position: absolute;
    right: 0px;
    top: 1rem;
    line-height: 1rem;
  }

  .title-left-wrapper {
    position: absolute;
    left: 26px;
    top: 14px;
    font-size: 14px;
    font-weight: 500;
    color: #ffffff;
    line-height: 20px;
    text-shadow: 0px 0px 20px #00ffcf;
    display: flex;
    align-items: end;

    .logo {
      width: 100px;
      height: 23px;
      object-fit: contain;
      margin-right: 29px;
    }

    .date-time {
      margin-right: 38px;
    }

    .weather-text {
      margin-right: 8px;
    }
  }

  .user-name {
    padding-right: 10px;
    line-height: 30px;
    font-size: 1.3rem;
    text-shadow: 0px 0px 20px #00ffcf;

    .el-dropdown-link {
      cursor: pointer;
      color: #ffffff;
      margin-left: 20px;

      img {
        vertical-align: middle;
        // margin-left: 20px;
        width: 22px;
      }
    }

    .el-dropdown-link2 {
      cursor: pointer;
      color: #ffffff;
      margin-left: 5px;
    }
  }
}

.radioBox {
  text-align: left;
  margin-left: 20px;

  // line-height: 4rem;
  label {
    text-align: left;
    margin-left: 20px;
    line-height: 4rem;
  }
}

.dialog-head {
  margin-top: 20px;
}

.icons {
  font-size: 40px;
  color: rgba(24, 171, 154, 1);
  vertical-align: middle;
}

/deep/ .el-input.is-disabled .el-input__inner,
.el-input.is-disabled .el-input__inner:hover {
  color: #fff !important;
}

.center-user {
  background: url('../../../assets/white/center/cneter-user-dropwon-bg.png') no-repeat;
  background-size: 100% 100% !important;
  width: 196px;
  height: 209px;
  border: none !important;
  padding: 0;
  max-height: unset !important;

  .top-wrapper {
    display: flex;
    align-items: center;
    padding: 16px;

    .imgs {
      width: 40px;
      height: 40px;
      border-radius: 40px;
      overflow: hidden;
      border: 1px solid var(--border);

      img {
        width: 100%;
      }
    }

    .userNames {
      display: flex;
      flex-direction: column;
      margin-left: 16px;
      width: 100px;

      .uName {
        font-size: 16px;
        color: #ffffff;
        line-height: 20px;
      }

      .rName {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.6);
        line-height: 14px;
        margin-top: 8px;
      }
    }
  }

  .item {
    display: flex;
    font-size: 14px;
    font-weight: 400;
    line-height: 14px;
    margin: 16px;

    &.phone {
      border-bottom: 1px solid rgba(0, 255, 230, 0.1);
      padding-bottom: 16px;
    }

    .label {
      color: rgba(255, 255, 255, 0.6);
      margin-right: 38px;
    }

    .value {
      color: #ffffff;
    }
  }

  .border {
    margin: 16px;
    height: 1px;
    display: block;
    background: rgba(0, 255, 230, 0.1);
  }

  .el-dropdown-menu__item {
    color: #fff;
    border: none;
    display: flex;
    align-items: center;
    font-size: 14px;
    font-weight: 500;
    margin: 4px 8px !important;
    padding: 0 8px;

    .personIcon {
      width: 16px;
      height: 16px;
      margin-right: 8px;
    }
  }

  /deep/ .popper__arrow {
    display: none;
  }
}
</style>
