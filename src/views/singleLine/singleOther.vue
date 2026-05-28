<template>
  <div class="single">
    <div class="select">
      <el-tabs v-model="url" class="tabs" type="card">
        <el-tab-pane v-for="(item,index) in domianLIst" :key="index" :name="item.sceneId">
          <span slot="label" class="lableFlex">
<!--            <img v-if="item.diagramFlag===1" :src="$loadImg('/icon/diagramFlagIcon1.svg')" class="btn-icon" />-->
            <svg-icon v-if="item.diagramFlag===1" icon-class="allIcon" class="btn-icon"/>
               <img v-else :src="$loadImg('/icon/diagramFlagIcon2.svg')" class="btn-icon"/>
            {{ item.projectDiagramName }}
            <img :src="$loadImg('/icon/singleEditIcon.svg')" class="tab-icon" @click.stop="editSeceneId(item)"/>
            <i class="el-icon-close" @click.stop="deleteSeceneId(item)"></i>
          </span>
        </el-tab-pane>
      </el-tabs>
      <div class="addButton" @click="customAdd()"><i class="el-icon-plus"></i></div>

      <el-popover
          class="customButton"
          placement="bottom-start"
          width="200"
          trigger="click">
        <div class="warnning">
          拖动：鼠标右击拖拽<br>
          缩放：ctrl+滚轮缩放
        </div>
        <el-button type="primary" plain slot="reference">使用说明</el-button>
      </el-popover>
      <el-button class="autoButton" type="primary" @click="systemAdd()" v-if="activeName==='0'">
        <img :src="$loadImg('/icon/singleCustomIcon.svg')" class="btn-icon"/>自动生成
      </el-button>
    </div>
    <div ref="container" class="fullscreen">
      <fullscreen-button class="fullscreen-btn" @changeScreenMode="changeScreenMode"
                         :style="fullScreenButtonStyle"/>
      <iframe v-if="domianLIst.length" class="ifremBOX scrollWarrp" width="100%" height="100%"
              :src="getUrl" :key="url"/>
    </div>

    <customModal :isVisible="isVisible" @onCancel="onCancel" @addCancel="addCancel"></customModal>
    <systemModal :isVisible="isSysVisible" @onCancel="onCancel" @addSysCancel="addSysCancel"></systemModal>
    <open-closedmodal :from-page-type="fromPageType" v-if="isShowOpenClosedModal" :breaker-obj2="currentDomain"
                      :showF="true" :isCirculate="false"/>
    <passWordMoadal :isVisible="isInputVisible" :posswordTitle="posswordTitle" @onCancel="onCancel"
                    @addInputCancel="addInputCancel"></passWordMoadal>
  </div>
</template>

<script>
import {mapGetters} from "vuex"
import {Popover, TabPane, Tabs} from "element-ui"
import customModal from "./common/customModal.vue"
import systemModal from "./common/systemModal.vue"
import api from "api"
import http from "http"
import OpenClosedmodal from "view/common/equipment/openClosedmodal.vue"
import FullscreenButton from "view/homeCenter/map/fullscreenButton.vue"
import passWordMoadal from "./common/passWordMoadal.vue"
import {find} from "lodash"
import {TrackEvent} from "utils/eventTrack"

export default {
  created() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getSingleLine"]),
    getUrl() {
      return this.diagramIpConfig + "runner/?t=0&token=null&id=" + this.url
    },
    fullScreenButtonStyle() {
      const a = this.activeName === "0" ? "230px" : "130px"
      const _site = {
        "right": a,
        "background": "none"
      }
      return _site
    },
    fromPageType() {
      return TrackEvent["Breaker_Control_Page_Single_Line"]["eventKey"]
    }
  },
  components: {
    FullscreenButton,
    OpenClosedmodal,
    elTabs: Tabs,
    elTabPane: TabPane,
    customModal,
    systemModal,
    elPopover: Popover,
    passWordMoadal
  },
  mounted() {
    this.selectDomainCode = this.id
    this.getSingleLineList()
    window.addEventListener("message", this.handleMessage, false
    )
  },
  props: {
    activeName: {
      type: String
    },
    id: {
      type: String
    }
  },
  data() {
    return {
      url: "",
      isVisible: false,
      isSysVisible: false,
      domianLIst: [],
      diagramIpConfig: window.diagramIpConfig,
      isShowOpenClosedModal: false,
      currentDomain: {},
      visible: false,
      breakObj: {},
      from: {},
      rules: {
        passWord: [{required: true, message: "请输入密码", trigger: "blur"}]
      },
      isFullscreen: false,
      isInputVisible: false,
      posswordInfo: {},
      posswordTitle: "",
      selectDomainCode: ""
    }
  },
  destroyed() {
    // 注意移除监听！注意移除监听！注意移除监听！
    window.removeEventListener("message", this.handleMessage, false
    )
  },
  methods: {
    handleMessage(e) {
      if (e.data?.action === "jump") {
        this.$router.push({path: "/monitor/ele/monitoring", query: {domainCode: e.data?.domainCode}})
      } else if (e.data?.type === "open") {
        this.openEquipment(e.data)
      } else if (e.data?.type === "close") {
        this.closeEquipment(e.data)
      }
    },
    closeEquipment(e) {
      this.passWordModal(e, "合闸")
    },
    passWordModal(e, type) {
      this.isInputVisible = true
      this.posswordInfo = JSON.parse(e.domainCode)
      this.posswordTitle = type
    },
    addInputCancel(value) {
      this.isInputVisible = false
      this.passWordConfirm(value, this.posswordInfo)
    },
    openEquipment(e) {
      this.passWordModal(e, "分闸")
    },
    handleClose() {
      this.visible = false
    },
    //控制密码校验
    passWordConfirm(value, domain) {
      http(api.controlPwdCheck, {
        // eslint-disable-next-line no-undef
        controlPwd: hex_md5(value),
        projectId: this.getStationCode
      }).then(() => {
        this.currentDomain = {
          ...domain,
          code: domain.domainCode,
          type: domain.domainType,
          stationCode: this.getStationCode
        }
        this.visible = false
        this.isShowOpenClosedModal = true
      })
    },
    fatherClosed() {
      this.isShowOpenClosedModal = false
    },
    customAdd() {
      this.isVisible = true
    },
    systemAdd() {
      this.isSysVisible = true
    },
    onCancel() {
      this.isVisible = false
      this.isSysVisible = false
      this.isInputVisible = false
    },
    addCancel(obj) {
      this.isVisible = false
      this.isSysVisible = false
      this.$router.push({path: "/monitor/ele/structure-singleEdit", query: {id: obj.id, activeName: obj.activeName}})
    },
    addSysCancel(e) {
      this.isSysVisible = false
      this.$ingAnimate.open()
      this.selectDomainCode = e
      setTimeout(() => {
        this.getSingleLineList()
        this.$ingAnimate.close()
      }, 5000)
    },

    editSeceneId(item) {
      this.$router.push({
        path: "/monitor/ele/structure-singleEdit",
        query: {id: item.sceneId, activeName: this.activeName}
      })
    },
    getSingleLineList() {
      this.url = ""
      http(api.diagramListall, {diagramType: this.activeName, projectId: this.getStationCode}).then(
        (res) => {
          this.domianLIst = res
          this.url = find(this.domianLIst, ["sceneId", this.selectDomainCode])?.sceneId || this.domianLIst[0]?.sceneId
        })
    },
    deleteSeceneId(item) {
      let str = "确定删除" + item.projectDiagramName + "单线图?"
      this.$confirm(str, "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      }).then(() => {
        this.diagramRemove(item)
      })
    },
    diagramRemove(item) {
      http(api.diagramRemove, {sceneId: item.sceneId}).then(
        () => {
          this.$message({type: "success", message: "删除此单线图成功"})
          this.getSingleLineList()
        }
      )
    },
    changeScreenMode(isFullscreen) {
      this.isFullscreen = isFullscreen
    }
  },
  watch: {
    "activeName"() {
      this.selectDomainCode = ""
      this.getSingleLineList()
    }
  }
}
</script>

<style lang="less" scoped>
.single {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
  // text-align: right;
}

.ifremBOX {
  border: 0 !important;
  overflow: hidden;
  //padding-top: 30px;
  background: rgb(20, 24, 26);
}

.ifrem {
  width: 100%;
  height: 100%;
  // margin-top: 10px;
}

.ifrem {
  border: 0 !important;


}

.imgClass {
  position: absolute;
  width: 25px;
  top: 10px;
  right: 150px;
  z-index: 100;
}

.select {
  position: absolute;
  top: 15px;
  left: 0;
  z-index: 100;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 16px;
  width: 100%;
  color: #fff;

  .el-select {
    margin-right: 10px;
    color: #fff !important;
  }
}

/deep/ .el-input__inner {
  background: #000;
}

/deep/ .el-select-dropdown__empty {
  background: #000 !important;
}

/deep/ .el-select-dropdown {
  background: #000 !important;
}


/deep/ .el-tabs__item {
  padding: 0 12px !important;
  color: rgba(255, 255, 255, 0.6) !important;
}

/deep/ .el-tabs.el-tabs--card .el-tabs__item.is-active:before {
  bottom: 0 !important;
  top: auto;
  height: 2px !important;
}

/deep/ .el-tabs.el-tabs--card .el-tabs__item.is-active {
  border: 1px solid rgba(255, 255, 255, 0.10) !important;
}

/deep/ .el-tabs.el-tabs--card .el-tabs__item {
  border: 1px solid rgba(255, 255, 255, 0.10) !important;
  border-radius: 4px !important;
  background: rgba(204, 230, 255, 0.08) !important;
  margin: 0 5px;
}

/deep/ .el-tabs--card > .el-tabs__header {
  border: none !important;
}

/deep/ .el-tabs.el-tabs--card .el-tabs__item {
  line-height: 40px;
  height: 40px;
}

.tabs {
  flex-shrink: 1;
  max-width: 80%;
}

.addButton {
  line-height: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  padding: 0 12px;
  background: rgba(204, 230, 255, 0.08);
  border-radius: 4px;
  margin: 0 5px;
  flex-shrink: 0
}

.customButton {
  margin: 0 0 0 auto;
  flex-shrink: 0;
  width: 100px;
}

.autoButton {
  margin-left: 10px;
  flex-shrink: 0;
  width: 100px;
}

.btn-icon {
  margin-right: 5px;
  width: 15px;
  height: 15px;
  color: var(--themeColor)
}

.lableFlex {
  display: flex;
  align-items: center;

  .el-icon-close {
    color: rgba(255, 255, 255, 0.6) !important;
    width: 16px !important;
    font-size: 16px !important;
  }
}

.tab-icon {
  vertical-align: center;
  margin-left: 5px;
}

.el-icon-close:hover {
  background: none !important;
}

.warnning {
  color: var(--fontColorRegular);
}

.fullscreen-btn {
  position: absolute;
  right: 230px;
  top: 12px;
  z-index: 999;

  /deep/ .svg-icon {
    color: rgba(255, 255, 255, .6);
    height: 22px;
    width: 22px;
  }
}

.fullscreen {
  height: 100%;
}

/deep/ .el-tabs__item {
  &.is-active {
    &:not(:first-of-type) {
      border: none !important;
    }
  }
}
</style>
