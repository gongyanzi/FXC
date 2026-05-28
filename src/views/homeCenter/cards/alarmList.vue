<template>
  <div class="alarm-list" :class="[collapse ? 'fold' : 'expand']" ref="container">
    <img :src="require('@/assets/dark/center/collapse-expand.png')" class="collapse-button" @click="handleCollapse" />
    <el-row class="list-header">
      <el-col :span="7">时间</el-col>
      <el-col :span="12">告警区域</el-col>
      <el-col :span="4">告警类型</el-col>
      <!-- <el-col :span="1" class="more">
        <el-tooltip class="item" effect="dark" content="更多" placement="top-start">
          <span @click="handleMoreClick">...</span>
        </el-tooltip>
      </el-col> -->
    </el-row>
    <div class="list-body scrollWarrp" ref="listBody" @mouseover="handleMouseEnter" @mouseout="handleMouseLeave">
      <div ref="list">
        <div :class="['list-row', 'row_' + i]" v-for="(row, i) in alarmList" :key="i" @click="handleRowClick(row)"
          class="row-wrapper">
          <el-row>
            <el-col :span="7">{{ row.warningTime }}</el-col>
            <el-col :span="12">{{ row.domainNameStr }}</el-col>
            <el-col :span="5">{{ row.warningType }}</el-col>
          </el-row>
        </div>
      </div>
      <div ref="listReverse" />
    </div>
  </div>

</template>

<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import bus from "../../../components/common/bus"
import {isEqual} from "lodash"

export default {
  name: "alarmList",
  data() {
    return {
      alarmList: [],
      autoScrollTimer: null,
      autoScrollIndex: 0,
      scrollTop: 0,
      collapse: false,
      keepScrollTop: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  created() {
    this.loadList()
    bus.$on("refreshHomeCenterCardPer30Sec", this.updateList)
  },
  methods: {
    updateList() {
      this.keepScrollTop = true
      this.loadList()
    },
    handleCollapse() {
      this.collapse = !this.collapse
    },
    startAutoScroll() {
      if (this.keepScrollTop) {
        this.keepScrollTop = false
      } else {
        this.$refs.listBody.scrollTop = 0
        this.scrollTop = 0
      }
      this.$refs.listReverse.innerHTML = this.$refs.list.innerHTML
      this.rollStart(30)
    },
    rollStart(interval) {
      this.stopAutoScroll()
      this.autoScrollTimer = setInterval(() => {        // 当滚动高度大于列表内容高度时恢复为0
        this.scrollTop = this.$refs.listBody.scrollTop >= this.$refs.list.scrollHeight ? 0 : (this.scrollTop + .5)
        this.$refs.listBody.scrollTop = this.scrollTop
      }, interval)
    },
    stopAutoScroll() {
      if (this.autoScrollTimer) {
        clearInterval(this.autoScrollTimer)
        this.autoScrollTimer = null
      }
    },
    handleMouseLeave() {
      if (this.isOverFlow()) {
        this.scrollTop = this.$refs.listBody.scrollTop
        this.rollStart(30)
      }
    },
    handleMouseEnter() {
      this.stopAutoScroll()
    },
    handleMoreClick() {
      this.$router.push("/faultMag?activeName=1")
    },
    handleRowClick(item) {
      if (item.warningType == "设备离线"){
        this.$router.push("/faultMag/offLineMag")
      }else{
        this.$router.push("/faultMag?activeName=1")
      }
    },
    loadList() {
      if (this.collapse) {
        return
      }
      if(this.getStationCode){
        http(api.homeCenterWarningList, {projectId: this.getStationCode})
          .then(res => {
            this.alarmList = res || []
          })
      }
    },
    isOverFlow() {
      return this.$refs.list?.clientHeight > this.$refs.listBody?.clientHeight
    }
  },
  beforeDestroy() {
    bus.$off("refreshHomeCenterCardPer30Sec", this.updateList)
    this.stopAutoScroll()
  },
  watch: {
    alarmList(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        if (this.isOverFlow()) {
          this.$nextTick(this.startAutoScroll)
        } else {
          this.stopAutoScroll()
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.alarm-list {
  display: flex;
  flex-direction: column;
  background: rgba(0, 25, 38, .35);
  border: 1px solid rgba(105, 129, 155, .41);
  position: relative;
  transition: width .5s;

  &.fold {
    width: 1px !important;
    padding: 0;
    border: 1px solid rgba(105, 129, 155, .41) !important;

    .collapse-button {
      transform: scaleX(-1);
      right: -16px;
    }

    & > div:not(.collapse-button) {
      display: none;
    }
  }

  .collapse-button {
    width: 16px;
    object-fit: contain;
    position: absolute;
    right: 0;
    overflow-x: unset;
    top: 0;
    bottom: 0;
    margin: auto;
    cursor: pointer;
    z-index: 999;
  }

  .list-header {
    flex-shrink: 0;
    color: #fff;
    padding-right: 5px;
    font-size: 14px;
    background: rgba(0, 216, 195, 0.3);
    background: linear-gradient(90deg, rgba(0, 216, 195, 0.25) 0%, rgba(0, 216, 195, 0.1) 100%);
  }

  .list-body {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: auto;
    background: rgba(0, 25, 38, .35);

    .el-row {
      cursor: pointer;
    }

    .row-wrapper {
      color: #FFFFFF;
      font-size: 14px;
      &:nth-of-type(even) {
        background: rgba(0, 216, 195, 0.3);
        background: linear-gradient(90deg, rgba(0, 216, 195, 0.25) 0%, rgba(0, 216, 195, 0.1) 100%);
      }

      .list-row {
        color: #FFFFFF;
        cursor: pointer;
      }
    }
  }
}

.el-col {
  text-align: start;
  padding: 6px 0 6px 10px;
  font-size: 14px;
  min-height: 40px;
  display: flex;
  align-items: center;
  line-height: 28px;

  &:first-of-type {
    padding-left: 20px;
  }

  &.more {
    letter-spacing: 2px;
    cursor: pointer;
  }
}
</style>
