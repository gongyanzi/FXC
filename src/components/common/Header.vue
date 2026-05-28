<template>
  <div class="header">
    <div class="header_left">
      <div class="logo"></div>
      <!-- <el-dropdown v-if="getEntrance == 'status'" class="station-dropdown" placement="bottom-start" @command="setvuex">
        <span class="station">
          <span class="station-name">{{ getStationInfo.projectName }}</span>
          <i class="el-icon-arrow-down" style="margin-left: auto;"></i>
        </span>
        <el-dropdown-menu slot="dropdown" @command="setvuex">
          <el-dropdown-item v-for="(item, index) in getStations" :key="index"
            :class="{ 'is-current': item.projectId == getStationInfo.projectId }" :command="item.projectId">
            {{ item.projectName }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown> -->
      <el-select class="station-dropdown" v-if="getEntrance == 'status'" v-model="projectName"
                 filterable
                 @change="setvuex">
        <el-option
          v-for="item in getStations"
          :key="item.projectId"
          :label="item.projectName"
          :value="item.projectId">
        </el-option>
      </el-select>
    </div>
    <div class="header-user-con">
      <ThemeController ref="themeDrawerColor"/>
      <el-popover v-if="showExportAll" width="500" trigger="click" popper-class="export_all_popover">
        <div class="export_all">
          <div class="export_all_title">全部任务</div>
          <div class="export_all_content">
            <div class="export_all_content_item">
              <svg-icon icon-class="file3" class-name="exportIcon"></svg-icon>
              <div class="export_all_content_item_text">
                <p>设备管理.xlsx</p>
                <p>
                  <span class="time">2024-12-12 14:00:00</span>
                  <el-divider direction="vertical"></el-divider>
                  <span class="check" @click="exportAll">查看</span>
                </p>
              </div>
              <svg-icon icon-class="close" class-name="exportClose"></svg-icon>
            </div>
          </div>
        </div>
        <el-button class="operation" slot="reference">
          <svg-icon icon-class="export" class-name="export"></svg-icon>导入
        </el-button>
      </el-popover>
      <el-tooltip class="item" content="高" effect="dark" placement="bottom">
        <div class="count theme-dropdown" @click="goAlarm('1')">
          <svg-icon icon-class="newWarnIcon1" class-name="newWarnIcon"></svg-icon>
          <span  class="count-text">
            {{ readCount.high > badgeMax ? (badgeMax + '+') : readCount.high || 0 }}
          </span>
        </div>
      </el-tooltip>
      <el-tooltip class="item" content="中" effect="dark" placement="bottom">
        <div class="count theme-dropdown" @click="goAlarm('2')">
          <svg-icon icon-class="newWarnIcon2" class-name="newWarnIcon"></svg-icon>
          <span  class="count-text">
            {{ readCount.inThe > badgeMax ? (badgeMax + '+') : readCount.inThe || 0 }}
          </span>
        </div>
      </el-tooltip>
      <el-tooltip class="item" content="低" effect="dark" placement="bottom">
        <div class="count theme-dropdown" @click="goAlarm('3')">
          <svg-icon icon-class="newWarnIcon3" class-name="newWarnIcon"></svg-icon>
          <span  class="count-text">
            {{ readCount.low > badgeMax ? (badgeMax + '+') : readCount.low || 0 }}
          </span>
        </div>
      </el-tooltip>
      <el-divider direction="vertical"></el-divider>
      <!-- <el-tooltip class="item" content="声音" effect="dark" placement="bottom-end">
        <img :src="$loadImg(getSoundSwitch ? '/global/voice-grey.svg' : '/global/mute-grey.svg')" @click="handleVoice"
          class="voiceIcon theme-dropdown"/>
      </el-tooltip>
      <el-divider direction="vertical"></el-divider> -->
      <el-dropdown class="user-name" size="middle" trigger="click" @command="handleCommand">
        <span class="el-dropdown-link">
          <iw-avatar :size="30" :head-image="headImageUrl" :user-name="getAccountNameCn.accountNameCn"/>
          <span style="margin: 0 10px; color: var(--fontColorTitle);">{{ headName }}</span>
          <i class="el-icon-arrow-down" style="color: var(--fontColorTitle);"></i>
        </span>
        <el-dropdown-menu slot="dropdown" class="dropPopup">
          <div class="userbaseInfo">
            <svg-icon icon-class="personBg" class-name="personBg"/>
            <div class="head">
              <iw-avatar :size="40" :head-image="headImageUrl" :user-name="getAccountNameCn.accountNameCn"/>
              <div class="userNames">
                <iw-tooltip :content="headName" placement="top-start">
                  <div class="uName">{{ headName }}</div>
                </iw-tooltip>
                <div class="rName">{{ getAccountNameCn.roleName }}</div>
              </div>
            </div>
          </div>
          <!-- <el-dropdown-item command="loginhome" v-if="showCenter">
            <svg-icon icon-class="personIcon1" class-name="personIcon"/>
            返回主页
          </el-dropdown-item> -->
          <el-dropdown-item command="personal">
            <svg-icon icon-class="personIcon2" class-name="personIcon"/>
            个人中心
          </el-dropdown-item>
          <el-dropdown-item command="ThemeDrawer">
            <svg-icon icon-class="personIcon3" class-name="personIcon"/>
            换肤
          </el-dropdown-item>
          <el-dropdown-item v-if="identity" command="systemConfiguration">
            <svg-icon icon-class="personIcon5" class-name="personIcon"/>
            系统设置
          </el-dropdown-item>
          <el-dropdown-item v-if="identityPro" command="projectConfiguration">
            <svg-icon icon-class="personIcon5" class-name="personIcon"/>
            进入项目
          </el-dropdown-item>
          <el-dropdown-item command="loginout" class="logout">
            <svg-icon icon-class="personIcon4" class-name="personIcon"/>
            退出登录
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>
<script>
import IwTooltip from "../iw/iwTooltip"
import api from "api"
import iwAvatar from "components/iw/iwAvatar"
import {Dropdown, DropdownItem, DropdownMenu, Tooltip, Divider, Popover} from "element-ui"
import http from "http"
import {find, get, indexOf, isEmpty, set, toNumber} from "lodash"
import Speech from "speak-tts"
import routerMenu from "view/center/js/routerMenu"
import {mapGetters, mapMutations} from "vuex"
import {THEME} from "../../store/modules/theme"
import ThemeController from "../theme/themeController"
import bus from "components/common/bus"

export default {
  inject: ["reload"],
  mixins: [routerMenu],
  components: {
    IwTooltip,
    ThemeController,
    elPopover: Popover,
    elDivider: Divider,
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    elTooltip: Tooltip,
    iwAvatar
  },
  data() {
    return {
      showExportAll: false,
      projectName: "",
      screenTime: "2",
      timeOptions: [],
      date: new Date(),
      collapse: false,
      fullscreen: false,
      message: 2,
      dialog: false,
      stationCode: "",
      readCount: 0,
      timer: null,
      stationInfo: {},
      items: [],
      darkMode: false,
      themeOptions: [
        {code: THEME.WHITE, label: "白色"},
        {code: THEME.DARK, label: "暗黑"}
      ],
      selectedTheme: {},
      speech: null,
      badgeMax: 99,
      tabOptions: [],
      activeTabobj: {},
      headImageUrl: "",
      headName: ""

    }
  },
  computed: {
    ...mapGetters("login", ["getStations"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getReadCount"]),
    ...mapGetters("login", ["getEntrance"]),
    ...mapGetters("login", ["getSelectmenu"]),
    ...mapGetters("login", ["getSoundSwitch"]),
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("theme", ["getThemeColor"]),
    ...mapGetters("theme", ["getNavBg"]),
    username() {
      // let username = this.getLoginMsg.user.realName;
      let username = ""
      return username ? username : this.name
    },
    onRoutes() {
      return this.getSelectmenu.routeUrl
    },
    menuItems() {
      const items = []
      this.items.forEach((item) => {
        if (isEmpty(item.children)) {
          items.push(item)
        } else {
          items.push(...item.children)
        }
      })
      return items
    },
    activeTab() {
      return indexOf(this.$route.path, "-") === -1 ? this.$route.path : this.$route.path.split("-")[0]
    },
    getNodeIcon() {
      return "allIcon"
    },
    identity() {
      // const {groupMenuLeft} = this.getAccountNameCn.roleMenuVoMap
      // return this.getEntrance === "status" && groupMenuLeft?.length > 0
      return this.getEntrance === "status" && this.getAccountNameCn.identityType == 100
    },
    identityPro() {
      return this.getEntrance === "consloe"
    },
    showCenter() {
      return this.getAccountNameCn?.isShowGroup === 1
    }

  },
  created() {
    this.projectName = this.getStationInfo.projectId
    this.stationCode = this.getStationCode
    this.stationInfo = this.getStationInfo
    if(this.getEntrance === "status"){
      this.getScreenSaveTime()
    }
  },
  mounted() {
    this.listenRouteError()
    this.handleSelect()
    this.initSpeach()
    this.loadStationList()
    this.isReadCount()
    // if (this.getEntrance == "status") {
    //   this.isReadCount()
    //   this.setUpdateInterval()
    // }
    bus.$on("faultCount", this.isReadCount)
    this.headImageUrl = this.getAccountNameCn.headImageUrl
    this.headName = this.getAccountNameCn.accountNameCn
  },
  beforeDestroy() {
    this.clearUpdateInterval()
    if (this.speech) {
      this.speech.cancel()
    }
  },
  watch: {
    getReadCount: {
      handler() {
        this.readCount = this.getReadCount
      },
      // immediate: true,
      deep: true
    },
    getSoundSwitch() {
      if (!this.speech) {
        return
      }
      if (this.getSoundSwitch) {
        this.speak()
      } else {
        this.speech.cancel()
      }
    },
    getSelectmenu() {
      this.handleSelect()
    },
    "$route.path"() {
      this.handleSelect()
    },
    getAccountNameCn: {
      deep: true,
      handler() {
        this.headImageUrl = this.getAccountNameCn.headImageUrl
        this.headName = this.getAccountNameCn.accountNameCn
      }
    }
  },
  methods: {
    ...mapMutations("login", ["setReadCount"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setSelectmenu"]),
    ...mapMutations("login", ["setSoundSwitch"]),
    ...mapMutations("login", ["setSingleLine"]),
    ...mapMutations("theme", ["setTheme"]),
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setAccountNameCn"]),
    ...mapMutations("login", ["setUserId"]),
    ...mapMutations(["resetStore"]),
    showScreen(){
      // 点击展开屏保
      this.$emit("showScreen", true)
    },
    // 获取当前屏保显示时间
    getScreenTime(stationCode){
      this.screenTime = ""
      http(api.queryByScreensaver, {projectId: stationCode}).then(res=>{
        let min = this.getMinite(res.screensaverDelayTimeKey)
        this.screenTime = res.screensaverDelayTimeKey
        let secondTime = ""
        if(min != "永不"){
          secondTime = min * 60 * 1000
        }else{
          secondTime = "永不"
        }
        this.$emit("editScreen", secondTime)
      })
    },
    // 获取屏保下拉框数据
    getScreenSaveTime(){
      http(api.subList, {dictCode: "screensaver_delay_time"}).then(criticalitys => {
        this.timeOptions = criticalitys.records
        this.getScreenTime(this.getStationCode)
      })
    },
    // 修改屏保弹出时间
    updateScreenTime(){
      let params = {
        projectId: this.getStationCode,
        screensaverDelayTimeKey: this.screenTime
      }
      http(api.editScreensaver, params).then(()=>{
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.getScreenTime(this.getStationCode)
      })
    },
    // 获取分钟
    getMinite(type){
      let min = this.timeOptions.find((a)=>a.dictKey == type)?.dictValue ?? 30
      return min
    },
    isSelectedMenu(menu, currentUrl) {
      return (
        find(menu, (item) => find(item.children, ["routeUrl", currentUrl])) ||
          find(menu, ["routeUrl", currentUrl])
      )
    },
    handleVoice() {
      const newStatus = toNumber(!this.getSoundSwitch)
      http(api.updateSoundSwitch, {userId: this.getAccountNameCn.userId, soundSwitch: newStatus})
        .then(() => this.setSoundSwitch(newStatus))
    },
    // 用户名下拉菜单选择事件
    handleCommand(command) {
      if (command == "loginout") {
        localStorage.removeItem("ms_username")
        sessionStorage.clear()
        this.resetStore()
        this.setUserId("")
        this.$router.push("/")
      } else if (command == "loginhome") {
        if (this.getAccountNameCn.isShowGroup === 1) {
          this.$router.push("/center")
        }
      } else if (command == "loginUser") {
        this.$router.push("/userInfo")
      } else if (command == "personal") {
        this.$router.push("/personal")
      } else if (command == "password") {
        this.$router.push("/password")
      } else if (command == "ThemeDrawer") {
        this.$refs.themeDrawerColor.showThemeDrawer()
      } else if (command == "systemConfiguration") {
        this.setEntrance("consloe")
        const {groupMenuLeft} = this.getAccountNameCn.roleMenuVoMap
        this.goSystem(groupMenuLeft[0])
      } else if (command == "projectConfiguration") {
        this.loadProjects()
      }
    },
    goSystem(res) {
      if (res.children.length > 0) {
        this.goSystem(res.children[0])
      } else {
        this.$router.push(res.routeUrl)
      }
    },
    loadProjects() {
      http(api.projectMaplist).then(res => {
        this.projectName = res[0].projectId
        this.setStationCode(res[0].projectId)
        this.stationCode = res[0].projectId
        this.setStations(res?.map(project => ({...project, projectId: Number(project.projectId)})) || [])
        this.goProjectHome(res[0])
      })
    },
    goAlarm(str) {
      bus.$emit("changeAlarm", str)
      this.$router.push({
        name: "faultMag",
        params: {
          activeName: str
        }
      })
    },
    setvuex(stationCode) {
      if (this.$route.meta.watchProjectChange && this.$parent.$refs?.routerView?.confirmToChangeProject) {
        this.$parent.$refs.routerView.confirmToChangeProject().then(() => this.changeProject(stationCode))
      } else {
        this.changeProject(stationCode)
      }
    },
    changeProject(stationCode) {
      // this.getScreenTime(stationCode)
      http(api.getUserMenuByPorId, {
        projectId: stationCode
      }).then(res => {
        const station = find(this.getStations, ["projectId", stationCode]) || {}
        this.stationInfo = station
        this.stationCode = station.projectId
        this.setSingleLine({})
        this.setStationCode(stationCode)

        if (this.$route.path === "/repairMag/repairList-warningDetail") {
          this.$router.push("/repairMag/repairList")
        } else {
          this.$router.replace(this.$route.path)
        }

        this.isReadCount()
        this.setStationInfo(station)
        const list = ["sideBarTop", "sideBarBottom"]
        const {roleMenuVoMap} = this.getAccountNameCn
        list.forEach(key => set(roleMenuVoMap, key, res[key]))
        this.setAccountNameCn(this.getAccountNameCn)
        this.reload()
      })
    },
    loadStationList() {
      if (isEmpty(this.getStations)) {
        this.searchClick()
      }
    },
    handleSelect() {
      let path = indexOf(this.$route.path, "-") === -1 ? this.$route.path : this.$route.path.split("-")[0]
      this.tabOptions = get(this.getSelectmenu, "children", [])
      // console.log(" this.tabOptions", this.tabOptions)
      this.activeTabobj = this.isSelectedMenu(this.tabOptions, path)
      // console.log("this.activeTabobj", this.activeTabobj)
    },
    setUpdateInterval() {
      this.clearUpdateInterval()
      this.timer = setInterval(this.isReadCount, 60000)
    },
    isReadCount() {
      http(api.newEventRecordCount, {projectId: this.stationCode})
        .then(res => {
          this.readCount = res
          this.speak()
        })
    },
    clearUpdateInterval() {
      if (this.timer) {
        console.log("clear timer")
        clearInterval(this.timer)
        this.timer = null
      }
    },
    initSpeach() {
      this.speech = new Speech()
      this.speech
        .init({
          volume: 0.5,
          lang: "zh-CN",
          rate: 1,
          pitch: 1,
          listeners: {
            onvoiceschanged: (voices) => {
              console.log("Voices changed", voices)
            }
          }
        })
        .then(() => {
          console.log("语音播报初始化完成...")
        })
    },
    speak() {
      if (!this.getSoundSwitch || !this.speech) {
        return
      }
      let text = "未解除的报警数量" + this.readCount + "条"
      // if (this.readCount?.faultNum && this.readCount?.faultNum != "0") {
      //   text += "故障数量" + this.readCount.faultNum + "条"
      // }
      // if (this.readCount?.warningNum && this.readCount?.warningNum != "0") {
      //   text += "预警数量" + this.readCount.warningNum + "条"
      // }
      this.speech.speak({text}).then(() => {
        console.log("播报完成...")
      })
    },
    getIcon(item) {
      if (this.isActive(item)) {
        return this.$imageUrls + this.isActive(item)
      } else {
        return item.routeUrl === this.activeTab
          ? this.$loadImg("/icon/menu-error-isactive.svg")
          : this.$loadImg("/icon/menu-error.svg")
      }
    },
    isActive(item) {
      return item.menuIcon
    },
    menuPicError(item) {
      item.errorIcon = true
    },
    getNodeIconClassName(item) {
      return this.activeTab === item.routeUrl ? "node-icon active" : "node-icon"
    },
    roterPath(e) {
      e = JSON.parse(e)
      let path = e.children.length > 0 ? e.children[0].routeUrl : e.routeUrl
      // this.handleSelect()
      this.$router.push(path)
    },
    listenRouteError() {
      this.$router.onError(() => {
        if (this.$refs.menu?.activeIndex) {
          this.$refs.menu.activeIndex = JSON.stringify(this.activeTabobj)
        }
      })
    },
    exportAll () {
      // this.$router.push("/exportAll")  
    }
  }
}
</script>
<style scoped lang="less">
.header {
  // position: relative;
  // box-sizing: border-box;
  // min-width: 100%;
  height: 64px;
  font-size: 2.2rem;
  color: var(--fontColorTitle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  // background: red;
  
  .header_left{
    display: flex;
    align-items: center;
  }
}
.dark-theme {
  .logo{
    width: 476px;
    height: 64px;
    background: url(../../assets/dark/global/project_top_logo.png);
  }
}

.light-theme {
  .logo{
    width: 476px;
    height: 64px;
    background: url(../../assets/white/global/project_top_logo.png);
  }
}

.header-user-con {
  display: flex;
  height: 100%;
  align-items: center;
  .screen{
    display: flex;
    align-items: center;
    margin-right: 30px;
   
    /deep/.el-select{
      width: 30px;
      position: relative;
       &::after{
        content: "";
        width: 1px ;
        height: 18px;
        position: absolute;
        left: 40px;
        top: 13px;
        font-size: 12px;
        font-weight: 100;
        background: var(--border);
      }
      .el-input__inner{
        border: none !important;
        padding: 0 30px;
      }
    }
    .screenIcon{
      width: 18px;
      height: 18px;
      margin-right: 8px;
    }
    .screenDown{
      width: 14px;
      height: 14px;
      position: absolute;
      right: 0;
    }
  }
}

.dropPopup {
  width: 196px;
  box-sizing: border-box;
  box-shadow: 0px 0px 10px 0px var(--boxShadow);
  padding: 0 0 10px 0 !important;
  display: flex;
  flex-direction: column;
  max-height: fit-content !important;

  .el-dropdown-menu__item {
    line-height: 40px !important;
    margin: 0 8px !important;
    padding: 0 8px !important;
    z-index: 1000 !important;

    &:first-of-type {
      margin-top: 10px !important;
    }
  }

  .personIcon {
    width: 16px;
    height: 16px;
    vertical-align: middle;
    margin-right: 8px;
  }

  .logout {
    margin-top: 20px !important;
    position: relative;

    &::after {
      content: "";
      width: 100%;
      height: 1px;
      background: var(--border);
      position: absolute;
      top: -10px;
      left: 0;
    }
  }

  .userbaseInfo {
    padding: 16px;
    position: relative;

    .personBg {
      width: 196px;
      position: absolute;
      top: 0;
      right: 0;
      z-index: -1;
    }

    &::after {
      content: "";
      width: calc(100% - 32px);
      height: 1px;
      background: var(--border);
      position: absolute;
      margin-top: 16px;
    }
  }

  .head {
    display: flex;
    .userNames {
      margin-left: 16px;
      display: flex;
      flex-direction: column;
      width: 100px;

      .uName {
        font-size: 16px;
        color: var(--fontColorTitle);
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .rName {
        font-size: 14px;
        color: var(--fontColorSecondary);
        margin-top: 3px;
      }
    }
  }

  .base {
    margin-top: 16px;

    .baseNav {
      margin-bottom: 16px;
      font-size: 14px;
      color: var(--fontColorTitle);

      span {
        color: var(--fontColorSecondary);
        margin-right: 38px;
      }
    }
  }
}


.el-dropdown-link {
  color: #222;
  cursor: pointer;
  border-radius: 15px;
  display: flex;
  align-items: center;
}

.error {
  background: var(--errorAlpha10Per);
  color: var(--error);
}

.count {
  position: relative;
  font-size: 1.4rem;
  cursor: pointer;
  display: inline-block;
  vertical-align: middle;
  // margin-left: 20px;
}

.count img {
  vertical-align: middle;
  width: 15px;
}

.newWarnIcon{
  width: 24px;
  height: 24px;
}

.count .count-text {
  margin-left: 8px;
  color: var(--fontColorRegular);
}

.warn {
  // background: var(--warnAlpha10Per);
  color: var(--warn);
}

.station {
  overflow: hidden;
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  margin: 0 15px;
}

.station-name {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  margin-right: 10px;
}

.user-arrow {
  width: 15px !important;
}

.user-name-text {
  margin: auto 5px;
  font-size: 14px;
  color: var(--fontColorTitle);
}

.user-name {
  margin-left: 20px;
  margin-right: 15px;
}

.user-icon {
  width: 30px !important;
}

.theme-dropdown {
  border-radius: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 12px;
  height: 25px;
}

/deep/ .el-menu i {
  display: none;
}

/deep/ .el-menu--horizontal > .el-submenu.is-active .el-submenu__title {
  border-bottom: none !important;
  color: var(--fontColorTitle) !important;
  font-size: 18px;
}

/deep/ .el-menu--horizontal > .el-submenu .el-submenu__title {
  // height: 50px !important;
  // line-height: 50px !important;
  font-size: 16px;
  font-weight: bold;
  width: 160px;

  img {
    margin-left: 10px;
  }
}

.el-menu {
  background: var(--background1stLvContainer);
}

/deep/ .el-menu--horizontal > .el-menu-item {
  height: 40px !important;
  line-height: 40px !important;
  background: var(--background1stLvContainer);
  margin-top: 9px;
  display: flex;
  align-items: center;
  border-radius: 4px 4px 0 0 !important;
  box-sizing: content-box;
  font-size: 15px;
  border: 1px solid transparent !important;
  border-bottom: transparent !important;

  &.is-active {
    background: var(--backgroundWhole) !important;
    color: var(--fontColorTitle) !important;
    border-radius: 5px 5px 0 0;
    border: 1px solid var(--border) !important;
    border-bottom: transparent !important;
  }
}

.el-menu--horizontal > .el-menu-item:not(.is-disabled):focus,
.el-menu--horizontal > .el-menu-item:not(.is-disabled):hover {
  background: var(--backgroundWhole) !important;
  border: 1px solid var(--border) !important;
  border-bottom: transparent !important;
}

.el-menu--horizontal > .el-menu-item:focus,
.el-menu-item:hover {
  outline: 0;
  background: var(--backgroundWhole) !important;
  color: var(--fontColorTitle) !important;
}

/deep/ .el-menu--horizontal > .el-submenu .el-submenu__title:hover {
  background: var(--background1stLvContainer) !important;
}

.menu {
  display: flex;
  background: var(--background1stLvContainer);
}

.icons {
  width: 16px;
  height: 16px;
  margin-right: 5px;
}

.node-icon {
  width: 16px;
  height: 16px;
  margin-right: 5px;
  color: var(--fontColorRegular);
  flex-shrink: 0;

  &.active {
    color: var(--themeColor);
  }
}

.voiceIcon {
  cursor: pointer;
  width: 18px;
}
.station-dropdown{
  width: 218px;
  // height: 48px;
  // line-height: 48px;
  border-radius: 8px;
  margin-top: 16px;
  margin-left: 16px;
  // background: var(--headerDropdown);
  ::v-deep .el-input{
    padding: 5px 0;
    border-radius: 8px;
    background: var(--headerDropdown);
  }
  ::v-deep .el-input__inner{
    border: none !important;
  }
}
::v-deep .el-popper{
  min-width: 205px;
}
.light-theme{
  .el-divider{
    background: rgba(218, 224, 230, 1) !important;
  }
}
.dark-theme{
  .el-divider{
    background: rgba(255, 255, 255, 0.2) !important;
  }
}
.operation {
  font-size: 16px;
  color: var(--fontColorTitle) !important;
  border-radius: 8px;
  border: none !important;
  border: 1px solid transparent !important;
  background: var(--background1stLvContainer) !important;
  
  .export{
    width: 16px;
    height: 16px;
    margin-right: 4px;
    color: var(--fontColorTitle) !important;
  }
}
.export_all{
  .export_all_title{
    width: calc(100% + 24px); /* 补偿父元素的内边距 */
    margin-left: -12px; /* 向左偏移父元素内边距的值 */
    height: 50px;
    border-bottom: 1px solid var(--border);
    padding: 8px 0 0 24px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    font-size: 18px;
    color: var(--fontColorTitle);
  }
  .export_all_content{
    padding: 0 16px;
    .export_all_content_item{
      display: flex;
      align-items: center;
      margin-top: 16px;
      .exportIcon{
        width: 30px;
        height: 30px;
        margin-right: 16px;
        color: var(--fontColorTitle);
      }
     .export_all_content_item_text{
        font-size: 16px;
        color: var(--fontColorTitle);
        .time{
          font-size: 14px;
          color: var(--fontColorSecondary);
        }
        .check{
          cursor: pointer;
          font-size: 14px;
          color: var(--themeColor);
        }
     } 
     .exportClose{
        cursor: pointer;
        width: 16px;
        height: 16px;
        margin-left: auto;
        color: var(--fontColorTitle);
     } 
    }
  }
}
</style>
