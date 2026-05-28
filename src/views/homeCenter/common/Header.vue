<template>
  <div class="header" ref="container" :style="{ height: height + 'px' }">
    <div class="left-wrapper">
      <img :src="$loadImg('/global/logo.svg')" class="logos" @click="gohome" />
      <div class="weather-date">
        <span class="date-text">{{ dateText }}</span>
        <span class="weather" v-if="!!wearther.weather">
          {{ wearther.weather }} {{ wearther.temperature }}℃
        </span>
      </div>

      <div :key="onRoutes" class="menu-container menu-container1">
        <el-menu :default-active="onRoutes" class="header-menu" mode="horizontal" router @select="handleSelect">
          <template v-for="item in menuGroup[0]">
            <template v-if="isShowSubItems(item)">
              <el-submenu :key="item?.routeUrl" :index="item.routeUrl || '/realTimeMonitor'">
                <template slot="title">
                  <span slot="title">{{ item?.menuName }}</span>
                </template>
                <div class="subMenu">
                  <template v-for="subItem in item?.children">
                    <template v-if="isShowSubItems(subItem)">
                      <el-submenu :index="subItem?.routeUrl" :key="subItem?.routeUrl">
                        <template slot="title">{{ subItem?.menuName }}</template>
                        <el-menu-item v-for="threeItem in subItem?.children" :key="threeItem?.routeUrl"
                          :index="threeItem?.routeUrl || ''" class="secound_menu">
                          <span class="dian" />{{ threeItem.menuName }}
                        </el-menu-item>
                      </el-submenu>
                    </template>
                    <template v-else>
                      <el-menu-item :key="subItem?.routeUrl" :index="subItem?.routeUrl || ''" class="secound_menu">
                        <span class="dian" />{{ subItem.menuName }}
                      </el-menu-item>
                    </template>
                  </template>
                </div>
              </el-submenu>
            </template>
            <template v-else>
              <el-menu-item :key="item.routeUrl" :index="item.routeUrl || ''">
                <span slot="title">{{ item.menuName }}</span>
              </el-menu-item>
            </template>
          </template>
        </el-menu>
      </div>
    </div>
    <span class="title-text">消防综合智慧管理平台</span>
    <div class="right-wrapper">
      <div :key="onRoutes" class="menu-container menu-container1 right">
        <el-menu :default-active="onRoutes" key="right" class="header-menu right" mode="horizontal" router
          @select="handleSelect">
          <template v-for="item in menuGroup[1]">
            <template v-if="isShowSubItems(item)">
              <el-submenu :key="item.routeUrl" :index="item.routeUrl || '/realTimeMonitor'" popper-class="sub-poper">
                <template slot="title">
                  <span slot="title">{{ item.menuName }}</span>
                </template>
                <div class="subMenu">
                  <template v-for="subItem in item?.children">
                    <template v-if="isShowSubItems(subItem)">
                      <el-submenu :index="subItem?.routeUrl" :key="subItem?.routeUrl">
                        <template slot="title">{{ subItem?.menuName }}</template>
                        <el-menu-item v-for="threeItem in subItem?.children" :key="threeItem?.routeUrl"
                          :index="threeItem?.routeUrl || ''" class="secound_menu">
                          <span class="dian" />{{ threeItem.menuName }}
                        </el-menu-item>
                      </el-submenu>
                    </template>
                    <template v-else>
                      <el-menu-item :key="subItem?.routeUrl" :index="subItem?.routeUrl || ''" class="secound_menu">
                        <span class="dian" />{{ subItem.menuName }}
                      </el-menu-item>
                    </template>
                  </template>
                </div>
              </el-submenu>
            </template>
            <template v-else>
              <el-menu-item :key="item.routeUrl" :index="item.routeUrl || ''">
                <span slot="title">{{ item.menuName }}</span>
              </el-menu-item>
            </template>
          </template>
        </el-menu>
      </div>
      <div class="img-container">
        <el-dropdown class="user-dropdown" size="middle" @command="handleCommand">
          <img :src="$loadImg('/global/unserIcon.svg')" class="user-icon" />
          <el-dropdown-menu slot="dropdown" class="center-user">
            <div class="user-drop">
              <el-dropdown-item command="loginhome" v-if="getAccountNameCn.isShowGroup == 1">返回主页</el-dropdown-item>
              <el-dropdown-item command="loginout">退出登录</el-dropdown-item>
            </div>
          </el-dropdown-menu>
        </el-dropdown>
        <el-tooltip class="item" content="项目配置" effect="dark" placement="bottom" v-if="treeProject">
          <div class="count theme-dropdown" @click="handelSettingClick">
            <img :src="$loadImg('/global/setIcon.svg')" />
          </div>
        </el-tooltip>
      </div>
      <div class="time-week">
        <span class="time">{{ timeText }}</span>
        <span class="weekday">{{ weekDayText }}</span>
      </div>
    </div>
  </div>
</template>
<script>
import {Dropdown, DropdownItem, DropdownMenu, Menu, MenuItem, Submenu, Tooltip} from "element-ui"
import {chunk, find, isEmpty} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import {formatDate, getWeekDayText} from "../../../utils"
import weather from "../../../views/center/js/weather"

export default {
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    elTooltip: Tooltip,
    elMenu: Menu,
    elMenuItem: MenuItem,
    elSubmenu: Submenu
  },
  mixins: [weather],
  data() {
    return {
      wearther: "",
      height: 88,
      timeText: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getSelectmenu"]),
    dateText() {
      return formatDate(new Date(), "yyyy.MM.dd")
    },
    treeProject(){
      return this.getAccountNameCn.roleMenuVoMap.sideBarBottom[0]?.children.filter(menuItem => menuItem?.routeUrl == "treeMag")
    },
    weekDayText() {
      return getWeekDayText(new Date())
    },
    onRoutes() {
      return this.getSelectmenu?.routeUrl
    },
    menuGroup() {
      return chunk(this.getAccountNameCn.roleMenuVoMap.sideBarTop || [], 3)
    }
  },
  methods: {
    ...mapMutations("login", ["setSelectmenu"]),
    ...mapMutations(["resetStore"]),
    ...mapMutations("login", ["setUserId"]),
    //   // 用户名下拉菜单选择事件
    handleCommand(command) {
      if (command == "loginout") {
        localStorage.removeItem("ms_username")
        sessionStorage.clear()
        this.resetStore()
        this.setUserId("")
        this.$router.push("/")
      } else if (command == "loginhome") {
        let projects = JSON.parse(sessionStorage.getItem("stations"))
        if(projects.length <= 1){
          return
        }else{
          this.$router.push("/center")
        }
      } else if (command == "loginUser") {
        this.$router.push("/userInfo")
      } else if (command == "password") {
        this.$router.push("/password")
      }
    },
    gohome() {
      if (this.getAccountNameCn.isShowGroup == 1) {
        this.$router.push("/center")
      }
    },
    handelSettingClick() {
      this.getAccountNameCn.roleMenuVoMap.sideBarBottom[0]?.children?.forEach(item=>{
        if(item.routeUrl == "/treeMag"){
          this.$router.push(item.routeUrl)
        }
      })
    },
    handleSelect(e) {
      const menuItems = this.getMenuItems()
      let selectedMenu = find(menuItems, item => item.routeUrl === e || !!find(item.children, ["routeUrl", e]))
      this.setSelectmenu(selectedMenu || {})
    },
    isShowSubItems(item) {
      return !isEmpty(item.children)
    },
    getMenuItems() {
      const items = []
      this.getAccountNameCn?.roleMenuVoMap?.sideBarTop?.forEach(item => {
        if (isEmpty(item.children)) {
          items.push(item)
        } else {
          items.push(...item.children)
        }
      })
      return items
    }
  },
  mounted() {
    this.height = Math.max(this.$refs.container.clientWidth, 1920) * 88 / 1920
    this.handleSelect(this.$route.path)
    this.timeText = formatDate(new Date(), "hh:mm:ss")
    this.timer = setInterval(() => {
      this.timeText = formatDate(new Date(), "hh:mm:ss")
    }, 1000)
  },
  beforeDestroy() {
    clearInterval(this.timer)
    this.timer = null
  }
}
</script>
<style scoped lang="less">
.header {
  position: relative;
  box-sizing: border-box;
  min-width: 100%;
  color: #b1bbc6;
  background-image: url("../../../assets/dark/global/header-bg.png");
  background-color: var(--theme-color);
  display: flex;
  justify-content: space-between;
  background-repeat: no-repeat;
  background-size: 100%, 100%;
  overflow-y: hidden;
  align-items: end;
  z-index: 9;

  .title-text {
    width: 31%;
    text-align: center;
    font-size: 32px;
    font-family: AlimamaFangYuanTiVF-Bold-Square, AlimamaFangYuanTiVF-Bold;
    font-weight: normal;
    color: #FFFFFF;
    line-height: 32px;
    align-self: start;
    margin-top: 16px;
    letter-spacing: 2px;
  }

  .left-wrapper,
  .right-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    margin-bottom: 7px;
  }
}

.gradient-text {
  color: #FFFFFF;
  background: linear-gradient(180deg, #FFFFFF 0%, #9EA9B7 100%);
  -webkit-text-fill-color: transparent;
}

.left-wrapper {
  justify-content: flex-start;

  .weather-date {
    display: flex;
    flex-direction: column;
    border-left: 1px solid rgba(255, 255, 255, .1);
    padding-left: 16px;
    height: 42px;
    justify-content: space-between;
    font-size: 15px;
    color: #FFFFFF;

    .weather {
      color: rgba(255, 255, 255, .7);
    }
  }
  .logos {
    width: 150px;
    object-fit: contain;
    cursor: pointer;
    margin-left: 16px;
    margin-right: 16px;
  }
}

.right-wrapper {
  justify-content: flex-end;

  .img-container {
    display: flex;
    align-items: center;
    .user-dropdown{
      margin-top: 3px;
    }

    & > div + div {
      margin-left: 8px;
    }

    img {
      object-fit: contain;
      cursor: pointer;
    }
  }

  .time-week {
    display: flex;
    flex-direction: column;
    height: 42px;
    justify-content: space-between;
    font-size: 15px;
    color: #FFFFFF;
    padding-left: 16px;
    border-left: 1px solid rgba(255, 255, 255, .1);
    margin-right: 23px;
    margin-left: 16px;
    text-align: end;
  }

  .weekday {
    color: rgba(255, 255, 255, .7);
  }
}

.el-dropdown-link {
  color: #222;
  cursor: pointer;
  display: inline-block;
  /*padding: 5px 13px;*/
  border-radius: 15px;
}

.el-dropdown-link span {
  vertical-align: middle;
  margin-top: 5px;
}

.count span {
  background: RGBA(249, 61, 72, 1);
  position: absolute;
  display: inline-block;
  text-align: center;
  top: 0px;
  left: 16px;
  padding: 0 5px;
  line-height: 15px;
  font-size: 12px;
  height: 15px;
  border-radius: 10px;
  vertical-align: middle;
  color: #fff;
}

.count .warning {
  background: RGBA(255, 144, 43, 1);
}

.count .warn {
  background: RGBA(255, 144, 43, 1);
}

/deep/ .el-input__icon {
  height: 39px;
}

.menu-container {
  margin: 0 0 0 auto;

  .header-menu.el-menu--horizontal {
    & > li:not(.is-disabled) {
      background-image: url("../../../assets/dark/global/header-menu-bg.png") !important;
      width: 131px;
      height: 42px !important;
      line-height: 42px;
      text-align: center;
      font-size: 16px;
      color: #fff;

      &:not(:first-of-type) {
        margin-left: -11px;
      }

      &:hover,
      &.is-active,
      &.is-opened,
      &:focus {
        background-image: url("../../../assets/dark/global/header-menu-bg-active.png") !important;
      }
    }

    & > li + li {
      margin-left: -13px;
    }
  }

  &.right {
    margin: 0 auto 0 0;

    .header-menu.el-menu--horizontal > li:not(.is-disabled) {
      background-image: url("../../../assets/dark/global/header-menu-bg-right.png") !important;

      &:hover,
      &.is-active,
      &.is-opened,
      &:focus {
        background-image: url("../../../assets/dark/global/header-menu-bg-right-active.png") !important;
      }
    }
  }
}

/deep/ .header-menu > li.el-menu-item,
/deep/ .header-menu > li.el-submenu .el-submenu__title {
  padding: 0 !important;
  margin: 0 !important;
  font-size: 16px;
  font-family: 'PingFang SC', 'Microsoft YaHei bold', 'Microsoft YaHei', arial, sans-serif !important;
  line-height: 42px;
  text-align: center;
  border: 0;
  color: #fff;
  font-weight: normal !important;
}

/deep/ .header-menu > li.el-menu-item:hover {
  background-color: transparent !important;
}


/deep/ .el-menu.el-menu--horizontal {
  background-color: transparent !important;
  border-bottom: 0 !important;
}

/deep/ .el-menu--horizontal > .el-submenu .el-submenu__title:hover {
  background-color: transparent !important;
}

/deep/ .el-menu--horizontal > .el-menu-item,
/deep/ .el-submenu__title i.el-icon-arrow-down,
/deep/ .el-menu--horizontal > .el-submenu .el-submenu__title {
  color: var(--header-color-secondary);
}

/deep/ .el-menu--horizontal > .el-submenu.is-active .el-submenu__title i.el-icon-arrow-down {
  color: var(--header-color) !important;
}

/deep/ .el-menu--horizontal > .is-active .borderLine {
  position: absolute;
  bottom: 0;
  height: 3px;
  background: var(--header-color);
  width: 100%;
  left: 0;
  border-radius: 2px 2px 0 0;
}

/deep/ .header-menu > li.el-menu-item:hover,
/deep/ .header-menu > li.el-submenu:hover .el-submenu__title,
/deep/ .header-menu > li.el-submenu:hover .el-submenu__title i.el-icon-arrow-dow {
  color: var(--header-color) !important;
}

.secound_menu {
  padding: 0 15px !important;
}

.user-arrow {
  height: 5px;
  width: 8px !important;
}

.theme-dropdown {
  border-radius: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/deep/ .el-menu i {
  display: none;
}

</style>
<style lang="less">
.user-drop{
  .el-dropdown-menu__item{
    color: #fff !important;
    border-radius: 0 !important;
    &:hover{
      color: #00D8C3 !important;
    }
  }
}
.el-dropdown-menu{
  padding: 0;
}
.el-menu--popup{
  padding: 0 !important;
  border: 1px solid black !important;
}
.subMenu{
  background: #1E1F25 !important;
  border: 1px solid #00D8C3 !important;
  .secound_menu:hover{
    color: #fff;
  }
  .el-menu-item{
    background: #1E1F25 !important;
  }
  .el-submenu__title{
    background: #1E1F25 !important;
  }
  .el-dropdown-menu.el-popper{
    border: 1px solid #00D8C3 !important;
    background: #1E1F25 !important;
    color: #fff !important;
  }
  .el-dropdown-menu__item:hover{
    color: #00D8C3 !important;
  }
  .el-menu--horizontal{
    background: #1E1F25;
    margin-left: 2px;
    .el-menu-item{
    background: #1E1F25 !important;
    }
    }
  .el-menu--popup-right-start{
    border: 1px solid #00D8C3 !important;
    background: #1E1F25;
    .secound_menu:Hover{
      color: #fff;
    }
  }
}
.center-user {
  background: url('../../../assets/white/center/cneter-user-dropwon-bg.png') no-repeat;
  background-size: 100% 100% !important;
  width: 106px;
  height: 90px;
  border: none !important;
  padding: 0;
  max-height: unset !important;
}

</style>
