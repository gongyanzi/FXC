<template>
  <div class="contents">
    <div class="base">
      <div class="titles">
        <el-tooltip v-tipsDisplay placement="top">
          <div style="max-width:480px" v-html="detailContent?.breakerName" slot="content"/>
          <span class="titles_name">{{ detailContent.breakerName || '--'}}</span>
        </el-tooltip>
        <span class="drawer-close-btn" @click.stop="closeDrawer">×</span>
      </div>
      <div class="times">
        <div class="timeNav spec">
          区域
          <el-tooltip v-tipsDisplay placement="top">
            <div style="max-width:480px" v-html="detailContent?.breakerPath" slot="content"/>
            <span>{{ detailContent.breakerPath }}</span>
          </el-tooltip>
        </div>
      </div>
    </div>
    <div class="warrp scrollWarrp">
      <div class="title">
        <div class="tL">
          报警详情
        </div>
        <div class="tR" @click="expands('aa')">
          <span>{{ disShow1 ? "收起" : "展开" }}</span>
          <svg-icon :class="disShow1 ? 'gos' : 'go'" icon-class="dropdown" class-name="dropdownIcon"></svg-icon>
        </div>
      </div>
      <div class="detailBox spec" :class="disShow1 ? '' : 'show'">
        <div>
          <div class="titles">
            <span class="fL">报警策略</span>
            <span class="fR">{{ detailContent.strategyName || "--"  }}</span>
          </div>
          <div class="titles">
            <span class="fL">报警级别</span> 
            <div v-if="detailContent.levelDesc === '高'" class="red">{{ detailContent.levelDesc }}</div>
            <div v-else-if="detailContent.levelDesc === '中'" class="origin">{{ detailContent.levelDesc }}</div>
            <div v-else-if="detailContent.levelDesc === '低'" class="blue">{{ detailContent.levelDesc }}</div>
            <div v-else>--</div>
          </div>
          <div class="titles">
            <span class="fL">报警类型</span>
            <span class="fR">{{ detailContent.eventTypeDesc || "--" }}</span>
          </div>
          <div class="titles">
            <span class="fL">报警来源</span>
            <span class="fR">{{ detailContent.sourceDesc || "--"  }}</span>
          </div>
          <div class="titles">
            <span class="fL">状态</span>
            <div class="reds" v-if="detailContent.eventStats === '未解除'">未解除</div>
            <div class="greens" v-else-if="detailContent.eventStats === '自动恢复'">自动恢复</div>
            <div class="blues" v-else-if="detailContent.eventStats === '手动解除'">手动解除</div>
            <div class="origins" v-else-if="detailContent.eventStats === '工单解除'">工单解除</div>
            <div v-else>--</div>
          </div>
          <div class="titles">
            <span class="fL">发生时间</span>
            <span class="fR">{{ detailContent.createTime || "--"  }}</span>
          </div>
          <div class="titles">
            <span class="fL">持续时间</span>
            <span class="fR">{{ detailContent.duration || "--"  }}</span>
          </div>
          <div class="titles">
            <span class="fL">解除时间</span>
            <span class="fR">{{ detailContent.relieveTime || "--"  }}</span>
          </div>
          <div class="titles" v-if="detailContent.eventStats === '手动解除'">
            <span class="fL">操作人</span>
            <span class="fR">{{ detailContent.releaseName || "--"  }}</span>
          </div>
          <div class="titles" v-if="detailContent.eventStats === '手动解除'">
            <span class="fL">描述</span>
            <span class="fR">{{ detailContent.releaseDetail || "--"  }}</span>
          </div>
          <div class="titles" v-if="detailContent.eventStats === '手动解除'">
            <span class="fL">图片</span>
            <div v-for="(ele, index) in detailContent.imageList" :key="index" class="img-item">
              <el-image class="el_image" :src="$imageUrls + ele" :preview-src-list="srcList"></el-image>
              <div class="el_image_zoom"><i class="el-icon-search"></i></div>
            </div>
          </div>
        </div>
      </div>
      <div v-for="(item, index) in detailContent.reasonList" :key="index">
        <div class="title">
          <div class="tL">
            {{item.alarmReason}}
          </div>
          <div class="tR" @click="expands(index)">
            <span>{{ disShow2[index] ? "收起" : "展开" }}</span>
            <svg-icon
              :class="disShow2[index] ? 'gos' : 'go'"
              icon-class="dropdown"
              class-name="dropdownIcon"
            ></svg-icon>
          </div>
        </div>
        <div class="detailBox" :class="disShow2[index] ? '' : 'show'">
          <div>
            <div class="titles" v-if="activeItem.eventType == 0">
              <span class="fL">报警阈值</span>
              <span class="fR">
                <div v-for="(item, index) in item.warnThreshold" :key="index">{{ item || "--" }}</div>
              </span>
            </div>
            <div class="titles">
              <span class="fL">报警详情</span>
              <span class="fR">
                <div v-for="(item, index) in item.warnDetail" :key="index">{{ item || "--" }}</div>
              </span>
            </div>
            <div class="titles">
              <span class="fL">可能原因</span>
              <span class="fR">{{ item.reason || "--"  }}</span>
            </div>
            <div class="titles">
              <span class="fL">指导意见</span>
              <span class="fR">{{ item.opinion || "--"  }}</span>
            </div>
            <div class="titles">
              <span class="fL">参数曲线</span>
            </div>
            <div ref="downloadCanvasImg" class="chartsConte">
              <chartLine class="chartLine" :i="index" :chartData="item.curve" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import chartLine from "./chartLine"
import {Image} from "element-ui"
export default {
  components: {elImage: Image, chartLine},
  props: {
    activeItem: {}
  },
  data() {
    return {
      disShow1: true,
      disShow2: [],
      detailContent: {}
    }
  },
  computed: {
    srcList() {
      if (!this.detailContent?.imageList) {
        return []
      }
      return this.detailContent?.imageList.map(ele => {
        return this.$imageUrls + ele
      })
    }
  },
  created() {
    this.getDetails()
  },
  methods: {
    closeDrawer() {
      this.$emit("close")
    },
    getDetails() {
      http(api.eventDetails, {id: this.activeItem.id}).then((res) => {
        this.$nextTick(() => {
          this.detailContent = res
          res.reasonList.forEach(() => {
            this.disShow2.push(true)
          })
        })
      })
    },
    expands(row) {
      if (row == "aa") {
        if (this.disShow1) {
          this.disShow1 = false
        } else {
          this.disShow1 = true
        }
      } else {
        this.$nextTick(() => {
          this.$set(this.disShow2, row, !this.disShow2[row])
        })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.contents {
  height: 100%;
  .base {
    padding: 24px;
    border-bottom: 1px solid var(--border);
    .titles {
      font-size: 24px;
      line-height: 24px;
      color: var(--fontColorTitle);
      display: flex;
      font-weight: 600;
      justify-content: space-between;
      .titles_name{
        display: inline-block;
        flex: 1;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
      }
    }
    .times {
      display: flex;
      font-size: 16px;
      line-height: 16px;
      margin-top: 16px;
      .timeNav {
        margin-right: 24px;
        color: var(--fontColorSecondary);
        &.spec {
          display: flex;
          align-content: center;
          span{
            display: inline-block;
            width: 600px;
            white-space: nowrap;
            text-overflow: ellipsis;
            overflow: hidden;
          }
        }
        span {
          margin-left: 32px;
          color: var(--fontColorTitle);
        }
      }
    }
    .drawer-close-btn {
      color: var(--fontColorTitle);
      width: 24px;
      height: 24px;
      font-size: 24px;
      cursor: pointer;
      font-weight: 100;
      margin-left: auto;
    }
  }
  .chartsConte {
    width: 100%;
    margin-top: 10px;
    height: 220px;
    display: flex;
    .chartLine {
      flex: 1;
    }
  }
  .warrp {
    overflow-y: scroll;
    padding: 24px;
    height: calc(100% - 150px);
    .title {
      color: var(--fontColorTitle);
      font-size: 16px;
      line-height: 16px;
      display: flex;
      align-content: center;
      justify-content: space-between;
      font-weight: bold;

      .tL {
        display: flex;
        margin-left: 12px;
        position: relative;
        &::after{
          content: "";
          width: 4px;
          height: 18px;
          border-radius: 4px;
          background: var(--decideButton);
          position: absolute;
          left: -12px;
          top: 0;
        }
      }

      .tR {
        display: flex;
        color: var(--fontColorRegular);
        font-size: 16px;
        cursor: pointer;
        font-weight: 100;

        .dropdownIcon {
          width: 16px;
          height: 16px;
        }
      }
      
      .go {
        transform: rotate(0deg);
        transition: transform 0.3s ease-in-out;
      }

      .gos {
        transform: rotate(180deg);
        transition: transform 0.3s ease-in-out;
      }

      @keyframes move {
        0% {
          transform: rotate(-180deg);
        }
        100% {
          transform: rotate(180deg);
        }
      }

      .workIcon {
        display: block;
        width: 16px;
        height: 16px;
        margin: 0 3px;
      }
    }
    .red,.origin,.blue{
      width: 32px;
      height: 32px;
      line-height: 32px;
      border-radius: 32px;
      text-align: center;
      background: var(--errorAlpha10Per);
      color: var(--error);
      border: 1px solid var(--error);
    }
    .origin{
      background: var(--warnAlpha10Per);
      color: var(--warn);
      border: 1px solid var(--warn);
    }
    .blue{
      background: var(--blue10Per);
      color: var(--blue);
      border: 1px solid var(--blue);
    }
    .show {
      transition: all 0.4s ease;
      max-height: 0px;
      overflow: hidden;
    }
    .reds{
      color: var(--error);
    }
    .origins{
      color: var(--warn);
    }
    .blues{
      color: var(--blue);
    }
    .greens{
      color: var(--decideButton);
    }
    .detailBox {
      font-size: 16px;
      padding-bottom: 24px;
      &.spec {
        display: flex;
        justify-content: space-between;
      }

      .titles {
        line-height: 14px;
        margin-top: 24px;
        display: flex;
        align-items: flex-start;

        .fL {
          display: inline-block;
          width: 100px;
          color: var(--fontColorRegular);
          line-height: normal;
        }

        .fR {
          width: calc(100% - 100px);
          color: var(--fontColorTitle);
          line-height: normal;

          span {
            margin-left: 8px;
          }
          div{
            margin-bottom: 12px;
            &:last-of-type{
              margin-bottom: 0;
            }
          }
        }

        .tag {
          display: inline-block;
          width: 64px;
          height: 28px;
          line-height: 28px;
          text-align: center;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;

          &.level_1 {
            color: #d92b38;
            // border: 1px solid rgba(217, 43, 56, 0.2);
            background: rgba(217, 43, 56, 0.1);
          }

          &.level_2 {
            color: #f2a230;
            // border: 1px solid rgba(242, 162, 48, 0.1);
            background: rgba(242, 162, 48, 0.1);
          }

          &.level_3 {
            color: #3377ff;
            // border: 1px solid rgba(51, 119, 255, 0.1);
            background: rgba(51, 119, 255, 0.1);
          }
        }
      }

      .title {
        font-size: 16px;
        margin-bottom: 16px;
        color: var(--fontColorTitle);
      }
    }
  }
}
// 展开收起动画
.slide-enter-active, .slide-leave-active {
  transition: all 0.4s ease;
  max-height: 500px;
  overflow: hidden;
}
.slide-enter, .slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}
::v-deep .el-icon-arrow-up:before {
  content: "\E6E1";
}
::v-deep .el-drawer .el-drawer__header {
  display: none;
}
::v-deep .iw-drawer-body{
  padding: 0 !important;
}

::v-deep .el_image{
  width: 100px; 
  height: 100px;
  border-radius: 8px;
  margin-right: 12px;
}
::v-deep .img-item {
  position: relative; // 父容器相对定位，子元素绝对定位生效
  display: inline-block; // 适配图片宽度，避免 zoom 元素错位
}
::v-deep .img-item .el_image:hover + .el_image_zoom {
  opacity: 1;
  cursor: pointer;
}
// 补充：.el_image_zoom 的初始样式（默认隐藏）
::v-deep .img-item .el_image_zoom {
  position: absolute; // 绝对定位，覆盖在图片上方
  top: 0;
  left: 0px;
  width: 100px;
  height: 100px;
  text-align: center;
  line-height: 100px;
  background: rgba(0, 0, 0, 0.5); // 半透明背景，增强可读性
  border-radius: 8px;
  color: #fff; // 图标颜色
  opacity: 0; // 默认隐藏
  transition: opacity 0.3s ease; // 过渡动画，更流畅
  pointer-events: none; // 初始隐藏时不遮挡图片点击
}
</style>
