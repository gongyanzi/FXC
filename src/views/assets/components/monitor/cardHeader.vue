<template>
  <div class="card-title-wrapper">
    <span class="title" :class="titleCenter?'title-center':''">
<!--      <i class="title-mark" :class="{'is-low': isLowVoltage, 'is-medium': isMediumVoltage}"/>-->
      {{ showTitle ? title : "" }}
      <!--      <img :src="$loadImg('/center/centerTitIcon.png')"/>-->
    </span>
    <slot/>

    <div :class="{'not-display': hiddenOperation}" class="operations">
      <span v-if="hasHistory" @click="showChart">
        <el-button class="operation-btn">
          <svg-icon icon-class="historyChart" class-name="historyIcon"></svg-icon>
        </el-button>
      </span>
      <template v-if="hasChart">
        <el-button class="operation-btn">
          <i class="el-icon-download operation-icon" @click="handleDownload"/>
        </el-button>
      </template>
      <!--      <i v-if="hasMore" class="el-icon-more operation-icon"/>-->
    </div>
  </div>
</template>

<script>

import {screenshotDomToPng} from "utils/exports"

export default {
  name: "cardHeader",
  inject: ["domain"],
  props: {
    title: {
      type: String
    },
    showTitle: {
      type: Boolean,
      default: true
    },
    titleCenter: {
      type: Boolean,
      default: false
    },
    hasChart: {
      type: Boolean
    },
    hasMore: {
      type: Boolean
    },
    hasHistory: {
      type: Boolean
    },
    isMediumVoltage: {
      type: Boolean
    },
    isLowVoltage: {
      type: Boolean
    },
    downloadCanvasSelector: {
      type: String
    }
  },
  data() {
    return {
      hiddenOperation: false
    }
  },
  methods: {
    handleCommand(command) {
      if (command === "refresh") {
        this.$emit("refresh")
      }
    },
    showChart() {
      // this.showHisChart()
      this.$emit("getClick")
    },
    handleDownload() {
      this.hiddenOperation = true
      setTimeout(()=>{
        this.$nextTick(this.downloadCanvasImg)
      }, 500)
    },
    downloadCanvasImg() {
      const chart = document.querySelector(this.downloadCanvasSelector)
      let title = this.domain.name + this.title + ".png"
      screenshotDomToPng(chart, title, {scale: 1.5})
      this.hiddenOperation = false
    }
  }
}
</script>

<style lang="less" scoped>
.card-title-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  // min-height: 40px;
}

.title {
  font-weight: bold;
  font-size: 15px;
  display: flex;
  align-items: center;
  color: var(--fontColorTitle) !important;

  &.title-center {
    flex: 1;
    justify-content: center;
  }

  img {
    height: 10px;
    object-fit: contain;
    margin-left: 8px;
  }
}

.title-mark {
  width: 5px;
  background: #2A79FF;
  border-radius: 3px;
  margin: 2px 10px 2px 0;

  &.is-low {
    background: #FF8519;
  }

  &.is-medium {
    background: #FF5F5E;
  }
}

.operations {
  display: flex;
  align-items: center;
  color: var(--fontColorRegular);
  opacity: 1;
  transition: opacity 0.5s;

  &.not-display {
    opacity: 0;
    transition: opacity 0.5s;
  }

  // .history-icon{
  //   cursor: pointer;
  //   color: var(--fontColorRegular);
  // }
}

.historyIcon {
  color: var(--fontColorRegular);
  width: 24px;
  height: 24px;
  padding-top: 4px;
  cursor: pointer;
}

.operation-icon {
  font-size: 22px;
  cursor: pointer;
  color: var(--fontColorRegular);
  width: 24px;

  & + .operation-icon {
    margin-left: 8px;
  }
}

span.operation-icon {
  font-size: 24px;
}

.operation-btn {
  color: var(--fontColorRegular) !important;
  // margin-left: 10px;
  padding: 13px 16px !important;
  border-radius: 2px;
  font-size: 14px;
  border: 1px solid var(--border) !important;
  border: none !important;;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  // margin-top: 20px;
  height: 40px;
  width: 40px;

  /deep/ .el-icon-caret-bottom {
    margin-left: 7px;
  }
}
</style>
