<template>
  <div class="sidebar" :style="{ background: getNavBg}" :class="{collapse}">
    <!-- <div class="toplogo" @click="loginHome">
      <img :src="logoImg" :class="{'logo': collapse}" @error="handleLogoError">
    </div> -->

    <el-menu :collapse="collapse" :default-active="onRoutes" :background-color="getNavBg" class="sidebar-el-menu"
             mode="horizontal" @select="handleSelect" router ref="menu">
      <template v-for="item in items">
        <template v-if="item.menuPos !== 'sideBarBottom'">
          <template v-if="item.children && item.children.length">
            <el-submenu :key="item.menuId" :class="{ 'is-active': selectedMenu.menuId === item.menuId }"
                        :index="item.routeUrl || ''" :popper-append-to-body="true" :popper-class="collapses">
              <template slot="title">
                <div class="titleBg" v-if="!collapse">
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item)"/>
                  <span slot="title">{{ item?.menuName }}</span>
                </div>
                <div class="titMenu" v-else>
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item, 1)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item, 1)"/>
                  <div class="titleMenu">{{ item?.menuName.substring(0, 2) }}</div>
                </div>
              </template>
              <template>
                <div class="secound_title">{{ item?.menuName }}</div>
              </template>
              <template v-for="(subItem, index) in item.children">
                <el-menu router :default-active="onRoutes2" :key="index" :default-openeds="openeds(subItem)">
                  <el-submenu v-if="subItem.children && subItem.children.length" :key="subItem.menuId"
                              :index="subItem.routeUrl || ''">
                    <template slot="title">{{ subItem?.menuName }}</template>
                    <el-menu-item v-for="(threeItem) in subItem.children" :key="threeItem.menuId"
                                  :index="threeItem.routeUrl || ''">{{ threeItem.menuName }}
                    </el-menu-item>
                  </el-submenu>
                  <el-menu-item v-else :key="subItem.menuId" :index="subItem.routeUrl || ''" class="secound_menu">
                    {{ subItem?.menuName }}
                  </el-menu-item>
                </el-menu>
              </template>
            </el-submenu>
          </template>
          <template v-else>
            <el-menu-item :key="item.menuId" :index="item.routeUrl || ''">
              <div class="titleBg" v-if="!collapse">
                <el-tooltip class="item" effect="dark" :content="item?.menuName" :disabled="!collapse"
                            placement="right">
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item)"/>
                </el-tooltip>

                <span slot="title">{{ item?.menuName }}</span>
              </div>
              <div class="titMenu" v-else>
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item, 1)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item, 1)"/>
                  <div class="titleMenu">{{ item?.menuName.substring(0, 2) }}</div>
                </div>
            </el-menu-item>
          </template>
        </template>
        <template v-if="item.menuPos === 'sideBarBottom'">
          <template v-if="item.children && item.children.length">
            <el-submenu class="postionBottom" :key="item.menuId"
                        :class="{ 'is-active': selectedMenu.menuId === item.menuId }" :index="item.routeUrl || ''"
                        :popper-append-to-body="true" :popper-class="collapses">
              <template slot="title">
                <div class="titleBg" v-if="!collapse">
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item)"/>
                  <span slot="title">{{ item?.menuName }}</span>
                </div>
                <div class="titMenu" v-else>
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item, 1)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item, 1)"/>
                  <div class="titleMenu">{{ item?.menuName.substring(2, 4) }}</div>
                </div>
              </template>
              <template>
                <div class="secound_title">{{ item?.menuName }}</div>
              </template>
              <template v-for="(subItem, j) in item.children">
                <el-menu router :default-active="onRoutes2" :key="j" :default-openeds="openeds(subItem)">
                  <el-submenu v-if="subItem.children && subItem.children.length" :key="subItem.menuId"
                              :index="subItem.routeUrl || ''">
                    <template slot="title">{{ subItem?.menuName }}</template>
                    <el-menu-item v-for="(threeItem) in subItem.children" :key="threeItem.menuId"
                                  :index="threeItem.routeUrl || ''">{{ threeItem.menuName }}
                    </el-menu-item>
                  </el-submenu>
                  <el-menu-item v-else :key="subItem.menuId" :index="subItem.routeUrl || ''" class="secound_menu">
                    {{ subItem?.menuName }}
                  </el-menu-item>
                </el-menu>
              </template>
            </el-submenu>
          </template>
          <template v-else>
            <el-menu-item class="postionBottom" :key="item.menuId" :index="item.routeUrl || ''">
              <div class="titleBg">
                <el-tooltip class="item" effect="dark" :content="item?.menuName" :disabled="!collapse"
                            placement="right">
                  <!-- <img :src="getIcon(item)" v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                    @error="menuPicError(item, $event)" class="icons" /> -->
                  <svg-icon v-if="isActive(item) && !item.errorIcon && !item.errorIconActive"
                            :icon-class="getNodeIconClass(item)" :class-name="getNodeIconClassName(item)"/>
                  <svg-icon v-else :icon-class="getNodeIcon" :class-name="getNodeIconClassName(item)"/>
                </el-tooltip>
                <span slot="title">{{ item?.menuName }}</span>
              </div>
            </el-menu-item>
          </template>
          <template>
          </template>
        </template>
      </template>
    </el-menu>
    <div class="setBox">
      <span class="collapse-btn cutLine" @click="collapseChage">
        <img v-if="collapse" :src="$loadImg('/global/iconfold.svg')"/>
        <img v-else :src="$loadImg('/global/iconunfold.svg')"/>
      </span>
    </div>
  </div>
</template>

<script>
import {Menu, MenuItem, Submenu, Tooltip} from "element-ui"
import {mapGetters, mapMutations} from "vuex"
import bus from "../common/bus"
import {find, indexOf} from "lodash"
import http from "http"
import api from "api"

export default {
  name: "Sidebar",
  components: {
    elMenu: Menu,
    elSubmenu: Submenu,
    elMenuItem: MenuItem,
    elTooltip: Tooltip
  },
  data() {
    return {
      collapse: false,
      items: [],
      colors: "transparent",
      selectedMenu: "",
      showSys: true,
      http: window.IPConfig
    }
  },
  computed: {
    ...mapGetters("login", ["getEntrance", "getCustomInfo"]),
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("theme", ["getTheme", "getThemeColor", "getNavBg"]),
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getReadCount"]),
    ...mapGetters("login", ["getStations"]),
    ...mapGetters("login", ["getSelectmenu"]),
    ...mapGetters("login", ["getSoundSwitch"]),
    onRoutes() {
      return this.getSelectmenu.routeUrl
    },
    onRoutes2() {
      return this.$route.path
    },
    collapses() {
      return this.collapse ? "secound_modal" : "secound_modal content-collapse"
    },
    getNodeIcon() {
      return "allIcon"
    },
    logoImg() {
      if (this.getCustomInfo?.logo) {
        return this.$imageUrls + "/" + this.getCustomInfo.logo
      } else if (this.collapse) {
        return this.$loadImg("/global/logo2.svg")
      }
      return this.$loadImg("/global/logo.svg")
    }
  },
  mounted() {
    this.init()
    this.loadCustomInfo()
    this.handleSelect(this.$route.path)
  },
  methods: {
    ...mapMutations("login", ["setReadCount", "setEntrance"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setStations", "setCustomInfo"]),
    ...mapMutations("login", ["setSelectmenu", "setExactCurrentMenu"]),
    ...mapMutations("login", ["setSoundSwitch"]),
    ...mapMutations("login", ["setSingleLine"]),
    ...mapMutations("theme", ["setTheme"]),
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
    init() {
      if (this.getEntrance !== "consloe") {
        this.showSys = true
      }
      this.items = this.getMenusByEntrance(this.getEntrance)
    },
    getMenusByEntrance(entrance) {
      if (entrance == "consloe") {
        return this.getAccountNameCn.roleMenuVoMap.groupMenuLeft || []
      } else {
        return [
          ...(this.getAccountNameCn.roleMenuVoMap.sideBarTop || []),
          ...(this.getAccountNameCn.roleMenuVoMap.sideBarBottom || [])
        ]
      }
    },
    loginHome() {
      if (this.getAccountNameCn.isShowGroup == 1) {
        this.$router.push("/center")
      }
    },
    collapseChage() {
      this.collapse = !this.collapse
      bus.$emit("collapse-content", this.collapse)
    },
    getIcon(item) {
      if (this.isActive(item)) {
        return this.$imageUrls + this.isActive(item)
      } else {
        return item.routeUrl === this.selectedMenu.routeUrl
          ? this.$loadImg("/icon/menu-error-isactive.svg")
          : this.$loadImg("/icon/menu-error.svg")
      }
    },
    isActive(item) {
      return this.selectedMenu.routeUrl === item.routeUrl
        ? item.menuIcon
        : item.menuIcon
    },
    gohome() {
      this.$router.push("/center")
    },
    handleSelect(e) {
      let path = indexOf(e, "-") === -1 ? e : e.split("-")[0]
      const selectMenu = this.findSelectMenu(path)
      if (selectMenu) {
        this.selectedMenu = selectMenu
        this.setSelectmenu(this.selectedMenu)
      } else {
        const entrance = this.getEntrance === "consloe" ? "status" : "consloe"
        const menus = this.getMenusByEntrance(entrance)
        const matched = this.findFirstMatchMenu(menus, this.$route.path)
        if (matched) {
          this.setEntrance(entrance)
        } else {
          this.selectedMenu = {routeUrl: ""}
          this.setSelectmenu(this.selectedMenu)
        }
      }
      this.$refs?.menu?.close?.(this.selectedMenu?.routeUrl)
      const currentMenu = this.getExactCurrentMenu(this.$route.path, [this.selectedMenu]) || {}
      this.setExactCurrentMenu(currentMenu)
    },
    findSelectMenu(currentPath) {
      return this.findFirstMatchMenu(this.items, currentPath)
    },
    findFirstMatchMenu(menus, path) {
      return find(menus, (item) => this.isSelectedMenu(item, path)
          || !!find(item?.children, (sub) => this.isSelectedMenu(sub, path))
          || !!find(item?.button, (sub) => this.isSelectedMenu(sub, path)))
    },
    isSelectedMenu(menu, currentUrl) {
      return (
        menu.routeUrl === currentUrl ||
          find(menu.children, ["routeUrl", currentUrl])
      )
    },
    menuPicError(item) {
      if (item.routeUrl === this.selectedMenu.routeUrl) {
        item.errorIconActive = true
      } else {
        item.errorIcon = true
      }
    },
    getNodeIconClass(item) {
      return this.selectedMenu.menuId === item.menuId
        ? item.menuIcon + "-active"
        : item.menuIcon
    },
    getNodeIconClassName(item, type) {
      if(type == 1){
        return this.selectedMenu.menuId === item.menuId
          ? "node-icon1 active"
          : "node-icon1"
      }
      return this.selectedMenu.menuId === item.menuId
        ? "node-icon active"
        : "node-icon"
    },
    openeds(item) {
      return [item.routeUrl]
    },
    getExactCurrentMenu(path, menus) {
      const menu = find(menus, ["routeUrl", path])
      if (menu) {
        return menu
      } else {
        const children = menus.reduce((acc, val) => acc.concat((val.children || [])), [])
        if (children.length) {
          return this.getExactCurrentMenu(path, children)
        }
        return {}
      }
    }
  },
  destroyed() {
    this.setExactCurrentMenu({})
  },
  watch: {
    "$route.path"() {
      this.handleSelect(this.$route.path)
    },
    getEntrance() {
      this.init()
      this.handleSelect(this.$route.path)
    },
    getAccountNameCn: {
      handler() {
        this.init()
        this.handleSelect(this.$route.path)
      },
      deep: true
    }
  }
}
</script>

<style lang="less" scoped>
.titMenu{
  display: flex;
  flex-direction: column;
  color: #fff;
  margin-bottom: 16px;
  align-items: center;
  .titleMenu{
    font-size: 14px;
    line-height: 14px;
    margin-top: 8px;
  }
}
.sidebar {
  display: block;
  overflow-y: scroll;
  transition: all 0.3s;
  width: 160px;
  height: 98%;
  margin: 0 12px 20px 20px;
  border-radius: 24px;

  &.collapse {
    width: 65px;
  }
}

.sidebar::-webkit-scrollbar {
  width: 0;
}

.sidebar-el-menu {
  position: relative;
  height: calc(100vh - 220px) !important;
  border-right: 0;
  width: 65px;
  padding: 16px 0;
  
  &:not(.el-menu--collapse) {
    width: 160px;
  }
}

.collapse-btn {
  padding: 15px 4px;
  cursor: pointer;
  line-height: 20px;

  font-size: 14px;
  vertical-align: middle;

  > img {
    margin-right: 5px;
    vertical-align: middle;
  }

  span {
    color: fade(#fff, 80%) !important;
  }
}

/deep/ .el-menu-item, /deep/ .el-submenu__title {
  font-size: 17px !important;
}

.sidebar-el-menu {
  /deep/ .el-menu-item {
    margin-bottom: 7px;
    padding: 0 8px !important;
    border-radius: 0px !important;
  }

  /deep/ .el-submenu__title {
    padding: 0 8px !important;
    background-color: transparent !important;
  }

  .el-submenu__title .titleBg {
    border-radius: 5px;
    //padding:0 2px;
    color: fade(#fff, 80%) !important;
    height: 40px;
    line-height: 40px;
  }

  .el-tooltip {
    padding: 0 0 !important;
    text-align: center;
  }

  .el-menu {
    box-sizing: border-box;
    padding-top: 10px;
  }
}

.toplogo {
  height: 40px;
  overflow: hidden;
  line-height: 40px;
  margin: 10px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  padding-bottom: 6px;

  img {
    height: 25px;
    width: auto;
  }
}

.toplogo > div {
  border-radius: 0 0 20px 0;
  padding: 0 10px;
  height: 20px;
}

.logo {
  width: 10px;
}

.icons {
  width: 20px;
  vertical-align: middle;
  height: 20px;
}

.sidebar-collapse {
  width: 40px !important;
  transition: all 0.5s ease-in-out;
}

.title-collapse {
  opacity: 0 !important;
}

//三级菜单切换
/deep/ .el-menu--horizontal .el-menu-item:not(.is-disabled):focus,
.el-menu--horizontal .el-menu-item:not(.is-disabled):hover {
  outline: 0;
}

.el-menu--horizontal > .el-submenu .el-submenu__title {
  color: #fff !important;

}

/deep/ .sidebar-el-menu .el-menu-item {
  //padding: 0 10px !important;
  color: var(--fontColorTitle);
  border-radius: 11px;
  display: block !important;
  width: 100%;
  font-size: 18px;

  .titleBg {
    border-radius: 5px;
    //padding-left: 2px;
    color: fade(#fff, 80%) !important;
    font-size: 16px !important;
    height: 40px;
    line-height: 40px;

    span {
      padding: 0 !important;
      font-size: 16px !important;
    }
  }

  &.is-active {
    color: #2ad7c3;
    background-image: radial-gradient(circle at 0px 5px,
    var(--themeColor),
    var(--themeColor) 4px,
    transparent 5px),
    linear-gradient(transparent 4px,
    var(--themeColor) 4px,
    var(--themeColor) 36px,
    transparent 36px),
    radial-gradient(circle at 0 36px,
    var(--themeColor),
    var(--themeColor) 4px,
    transparent 5px);
    background-size: 3px 45px;
    background-repeat: no-repeat;

    .titleBg {
      background: var(--themeColorAlpha10Per) !important;
      color: var(--themeColor) !important;
    height: 40px;
    line-height: 40px;
    }
  }
}

.sidebar-el-menu .el-submenu {
  padding: 0 0 !important;
  margin-bottom: 8px;
  display: block !important;
  width: 100%;
  color: #fff !important;

  // & + .el-submenu {
  //   margin-top: 8px;
  // }

  &.is-active {
    color: #2ad7c3;
    background-image: radial-gradient(circle at 0px 5px,
    var(--themeColor),
    var(--themeColor) 4px,
    transparent 5px),
    linear-gradient(transparent 4px,
    var(--themeColor) 4px,
    var(--themeColor) 36px,
    transparent 36px),
    radial-gradient(circle at 0 36px,
    var(--themeColor),
    var(--themeColor) 4px,
    transparent 5px);
    background-size: 3px 45px;
    background-repeat: no-repeat;
    
    /deep/ .el-submenu__title {
      color: #2ad7c3;
      background-size: 3px 45px;
      background-repeat: no-repeat;

      .titleBg {
        background: var(--themeColorAlpha10Per) !important;
        color: var(--themeColor) !important;
        height: 40px;
        line-height: 40px;
      }
    }
  }
}

/deep/ .el-submenu .el-icon-arrow-down {
  position: absolute !important;
}

/deep/ .sidebar-el-menu .el-submenu .el-icon-arrow-down {
  -webkit-transform: rotateZ(-90deg) !important;
  transform: rotateZ(-90deg) !important;
}

.secound_title {
  height: 50px;
  line-height: 50px;
  font-size: 16px;
  font-weight: bold;
  padding: 0px 20px;
  border-bottom: 1px solid var(--border);
}

.icons {
  margin: 0 10px;
}

.setBox {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 10px;
  margin-top: 10px;
}

.cutLine {
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

/deep/ .titleBg:hover {
  background: var(--themeColorAlpha10Per) !important;
}

.titleBg {
    height: 40px;
    line-height: 40px;
  span {
    font-size: 16px !important;
  }
}

.postionBottom {
  position: absolute;
  bottom: 0;
}

.node-icon {
  width: 20px;
  height: 20px;
  margin: 0 6px;
  color: fade(#fff, 80%);
  flex-shrink: 0;

  &.active {
    color: var(--themeColor);
  }
}
.node-icon1 {
  width: 32px;
  height: 32px;
  color: fade(#fff, 80%);
  flex-shrink: 0;

  &.active {
    color: var(--themeColor);
  }
}
</style>
