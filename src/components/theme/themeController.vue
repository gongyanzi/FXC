<template>
  <div class="theme-dropdown">
<!--    <img :src="$loadImg('/global/theme.svg')" class="theme-img" @click="showThemeDrawer"/>-->

    <iw-drawer title="换肤" :visible.sync="isShowThemeDrawer" :size="400">
      <div class="drawer-container">

        <div class="group">
          <p>主题</p>
          <div class="theme-boxes">
            <div class="theme-box">
              <img :class="{active: theme === 'white'}" :src="$loadImg('/global/theme-white.png')"
                   @click="changeTheme('white')">
              <span>亮白模式</span>
            </div>
            <div class="theme-box">
              <img :class="{active: theme === 'dark'}" :src="$loadImg('/global/theme-dark.png')"
                   @click="changeTheme('dark')">
              <span>暗黑模式</span>
            </div>
          </div>
        </div>
        <!-- <div class="group">
          <p>导航栏颜色</p>
          <div class="color-boxes">
          <span class="color-box" v-for="(color, i) in navColors" :key="i" :style="{background: color}"
                :class="{active: navColor === color}" @click="changeNavColor(color)">
            {{ navColor === color ? '✓' : '' }}
          </span>
          </div>
        </div>
        <div class="group">
          <p>系统主色</p>
          <div class="color-boxes">
          <span class="color-box" v-for="(color, i) in themeColors" :key="i" :style="{background: color}"
                :class="{active: themeColor === color}" @click="changeThemeColor(color)">
            {{ themeColor === color ? '✓' : '' }}
          </span>
          </div>
        </div> -->
      </div>
      <template slot="footer">
        <el-button type="info" @click="closeThemeDrawer">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </template>
    </iw-drawer>
  </div>
</template>

<script>
import IwDrawer from "../iw/iwDrawer"
import {NAV_BGS, THEME_COLORS} from "../../theme/handler/colors"
import {mapGetters, mapMutations} from "vuex"
import {changeTheme} from "../../theme/handler/theme"
import http from "http"
import api from "api"

export default {
  name: "themeController",
  components: {
    IwDrawer
  },
  data() {
    return {
      isShowThemeDrawer: false,
      themeColors: THEME_COLORS,
      navColors: NAV_BGS,
      theme: this.getTheme,
      themeColor: this.getThemeColor,
      navColor: this.getNavBg
    }
  },
  computed: {
    ...mapGetters("theme", ["getTheme", "getThemeColor", "getNavBg"])
  },
  methods: {
    ...mapMutations("theme", ["setTheme", "setThemeColor", "setNavBg"]),
    initThemeSetting() {
      this.theme = this.getTheme
      this.themeColor = this.getThemeColor
      this.navColor = this.getNavBg
    },
    handleConfirm() {
      console.log("===>", this.theme, this.themeColor, this.navColor, api.modifyTheme)
      const {theme, themeColor: systemColor, navColor: navigationColor} = this
      http(api.modifyTheme, {theme, systemColor, navigationColor})
        .then(() => {
          this.setTheme(this.theme)
          this.setThemeColor(this.themeColor)
          this.setNavBg(this.navColor)
          changeTheme(this.theme, this.themeColor, this.navColor)
          this.closeThemeDrawer()
        })

    },
    closeThemeDrawer() {
      this.isShowThemeDrawer = false
    },
    showThemeDrawer() {
      this.initThemeSetting()
      this.isShowThemeDrawer = true
    },
    changeTheme(theme) {
      this.theme = theme
    },
    changeThemeColor(color) {
      this.themeColor = color
    },
    changeNavColor(color) {
      this.navColor = color
    }
  }
}
</script>

<style scoped lang="less">
.theme-dropdown {
  //height: 35px;
  //width: 30px;
  //margin-top: 5px;
  //border-radius: 3px;
  //display: inline-flex;
  //align-items: center;
  //justify-content: center;
  //cursor: pointer;
}

.theme-dropdown:hover {
  // background: rgba(255, 255, 255, 0.2);
}

/deep/ .el-drawer__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .drawer-footer {
    text-align: center;
  }
}

.group {
  padding-bottom: 24px;
  margin-bottom: 24px;

  &:not(:last-of-type) {
    border-bottom: 1px solid var(--border);
  }

  p {
    font-size: 14px;
    color: var(--fontColorTitle);
    font-weight: bold;
    line-height: 14px;
    margin-bottom: 16px;
  }

  .theme-boxes {
    display: flex;
    width: 100%;

    .theme-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;

      & + .theme-box {
        margin-left: 24px;
      }

      img {
        cursor: pointer;
        box-sizing: border-box;
        border-radius: 8px;
        height: 100px;
        width: 100%;
        object-fit: contain;

        &.active {
          border: 2px solid var(--themeColor);
        }
      }

      span {
        margin-top: 16px;
        font-size: 14px;
        color: var(--fontColorTitle);
        line-height: 14px;
      }
    }
  }

  .color-boxes {
    display: flex;

    .color-box {
      box-sizing: border-box;
      width: 24px;
      height: 24px;
      border-radius: 4px;
      font-size: 12px;
      line-height: 20px;
      text-align: center;
      cursor: pointer;

      & + .color-box {
        margin-left: 16px;
      }

      &.active {
        border: 2px solid var(--themeColor);
        color: #fff;
      }
    }
  }
}
.el-button--primary {
    color: #FFF;
    background-color: var(--themeColor);
    border-color: var(--themeColorHover)
}
</style>
