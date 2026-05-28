<template>
  <div class="home wrapper" @keydown="resetScreenSaver()" @mousemove="resetScreenSaver()">
    <v-head @editScreen="editScreen" @showScreen="showScreen"></v-head>
    <!-- <div class="route_path">
      <div class="goback">
        <i class="el-icon-arrow-left"></i>
        <span>返回</span>
      </div>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/center' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item 
          v-for="(item, index) in breadcrumbItems||[]" 
          :key="index"
        >
          {{ item.menuName }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div> -->
    <div class="content-box" :class="{ 'content-collapse': collapse }">
      <v-sidebar class="side-bar" />
      <!-- <v-head @editScreen="editScreen" @showScreen="showScreen"></v-head> -->
      <div class="contentRouter scrollWarrp" v-if="!isIframeShow">
        <transition name="move" mode="out-in">
          <router-view v-if="isRouterAlive&&isRole" ref="routerView"/>
          <div v-else class="nomenu">暂无权限</div>
        </transition>
      </div>
      <template v-if="isIframeMounted">
        <div class="contentRouter scrollWarrp" v-show="isIframeShow">
          <component v-for="(component, i) in iframeComponents" :key="i"
          v-bind:is="component?.component" v-show="component.path === $route.path" />
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import vHead from "./Header.vue"
import vSidebar from "./Sidebar.vue"
import bus from "./bus"
import {changeTheme} from "@/theme/handler/theme"
import screenSaver from "view/screenSaver/index.vue"

export default {
  data() {
    return {
      // breadcrumbItems: [],
      times: 30 * 60 * 1000,
      isScreenSaverActive: false,
      screenSaverTimer: null,
      tagsList: [],
      collapse: false,
      isRouterAlive: true,
      allAllowedPages: ["/stayTuned", "/personal", "/noPermission", "/exportAll"],
      timers: "",
      disShow: false
    }
  },
  provide() {
    return {
      reload: this.reload
    }
  },
  components: {
    vHead,
    vSidebar,
    screenSaver
  },
  computed: {
    ...mapGetters("login", ["getSelectmenu", "getExactCurrentMenu"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("theme", ["getTheme", "getThemeColor", "getNavBg"]),
    breadcrumbItems(){
      return this.findMenuPath(this.getSelectmenu, this.getExactCurrentMenu.menuId)
    },
    isRole() {
      return !!this.getSelectmenu?.routeUrl || this.allAllowedPages.includes(this.$route.path)
    },
    isIframeShow() {
      return !!(this.tagsList.map(path => path).indexOf(this.$route.path) && this.$route.meta.iframe)
    },
    isIframeMounted() {
      return this.tagsList.find(item => item.meta.iframe)
    },
    iframeComponents() {
      return this.tagsList.filter(item => item.meta.iframe)
        .map(item => ({component: item.meta.component, path: item.path}))
    }
  },
  created() {
    changeTheme(this.getTheme, this.getThemeColor, this.getNavBg)
  },
  mounted() {
    bus.$on("collapse-content", (msg) => {
      this.collapse = msg
    })
    this.startScreenSaver()
  },
  destroyed(){
    clearTimeout(this.screenSaverTimer)
  },
  methods: {
    findMenuPath(menu, targetId) {
      // 递归查找菜单路径
      const findPath = (menu, targetId, path = []) => {
        const currentPath = [...path, {routeUrl: menu.routeUrl, menuName: menu.menuName}]
    
        // 找到目标菜单
        if (menu.menuId === targetId) {
          return currentPath
        }
    
        // 递归查找子菜单
        if (menu.children && menu.children.length > 0) {
          for (const child of menu.children) {
            const result = findPath(child, targetId, currentPath)
            if (result) {
              return result 
            }
          }
        }
        return null
      }
      return findPath(menu, targetId)
    },
    showScreen(){
      this.isScreenSaverActive = true
    },
    editScreen(params){
      this.times = params
      if(params == "永不"){
        clearTimeout(this.screenSaverTimer)
        this.resetScreenSaver(1, true)
      }
    },

    clickRout(type){
      this.resetScreenSaver(1, false)
      this.$router.push({
        path: type
      })
    },
    startScreenSaver() {
      if(this.times != "永不"){
        this.screenSaverTimer = setTimeout(() => {
          this.isScreenSaverActive = true
        }, this.times) // 秒后启动屏保
      }

    },
    resetScreenSaver(type, flag) {
      if(flag){
        this.isScreenSaverActive = false
        return
      }
      clearTimeout(this.screenSaverTimer)
      this.startScreenSaver()
      if(type == 1){
        this.isScreenSaverActive = false
      }
    },
    reload() {
      this.isRouterAlive = false
      this.$nextTick(function () {
        this.isRouterAlive = true
      })
    }
  },
  watch: {
    $route: {
      immediate: true,
      handler(newVal) {
        if (!this.tagsList.find(item => item.path === this.$route.path)) {
          this.tagsList.push(newVal)
        }
      }
    },
    isScreenSaverActive: {
      deep: true,
      immediate: true,
      handler(val){
        clearTimeout(this.timers)
        this.timers = setTimeout(()=>{
          this.disShow = val
        }, 400)
      }
    }
  }
}
</script>
<style scoped lang="less">
//框架
.screenSaver {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 9999;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.fadeout{
  animation: addInOrder 0.5s;
}
.fadeIn{
  animation: fadeIn 0.5s;
}
@keyframes addInOrder {
  0% {
    transform:scale(1)
  }
  99%{
    transform: translateX(480px) translateY(-450px) scale(0.01);
  }
  100%{
    transform: translateX(480px) translateY(-450px) scale(0);
  }
}
.home {
  // display: flex;
  // flex-direction: row;
  overflow: hidden;
  height: 100%;
  // background: var(--backgroundWhole);
  // background: linear-gradient( 13deg, rgba(15,27,38,1) 80%, rgba(0,216,195,0.4) 100%);

  .route_path{
    display: flex;
    align-items: center;
    height: 64px;
    color: var(--fontColorTitle);
    padding: 24px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 16px;
    .goback{
      margin-right: 33px;
      cursor: pointer;
    }
    ::v-deep .el-breadcrumb__inner {
      color: var(--fontColorTitle);
      font-size: 16px;
    }
  }
  .content-box {
    height: calc(100% - 85px);
    display: flex;
    margin-top: 24px;
    overflow: hidden;
    .side-bar {
      flex-shrink: 0;
    }
    .contentRouter {
      flex-grow: 1;
      
      height: 98%;
      width: 100%;
      overflow: hidden;
      // border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
    }
  }
}

.dark-theme {
  .home{
    background: url("../../assets/dark/center/newhomeBg.png");
    background-size: 100% 100%;
    background-repeat: no-repeat;
  }
}
.light-theme {
  .home{
    background: var(--backgroundWhole);
  }
}
.nomenu {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
}
</style>
