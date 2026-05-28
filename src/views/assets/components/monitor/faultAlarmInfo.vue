<template>
  <div class="warningList scrollWarrp" v-if="warningList.length > 0">

    <div class="warnContent scrollWarrp" ref="warningList" @mouseenter="handleEnter" @mouseleave="handleLeave"
     :style="{ top: top + 'px' }">
      <div class="itemInfo" v-for="(item, index) in warningList" :key="index"   @click="handleClick(item.type)">
        <div class="icon">
          <img :src="$loadImg('/center/centerListStatusIcon1.svg')" v-if="item.type == 0">
          <div class="item-icon-box" v-else>
            <img :src="$loadImg('/center/siteTopIcon2.svg')" class="item-icon" />
          </div>

        </div>
        <div class="deviceInfo">
          <div class="devicestatus">
            {{  item.typeDesc + ' ' + (item.type == 0 ? '故障' : '预警') }}
            <span class="time">
              {{ item.time }}
            </span>
          </div>
          <div class="deviceName">
            {{ item.domainNameStr }}
          </div>
        </div>

      </div>
    </div>
    <div ref="listEmpty" class="warnContent scrollWarrp next" :style="{ top: copyTop + 'px' }"></div>
  </div>
</template>
<script>
import http from "http"
import api from "api"

export default {
  props: {
    domain: {}
  },
  data() {
    return {
      warningList: [],
      scrollTimer: null,
      copyTop: 0,
      top: 0,
      listHight: 0
    }
  },
  watch: {
    domain: {
      handler() {
        this.warningList = []
        this.getWarninPage()
        this.$nextTick(() => {
          this.copyTop = 0
          this.top = 0
          this.listHight = 0
        })

      },
      deep: true
    }
  },
  mounted() {
    this.getWarninPage()
  },
  methods: {
    //中压柜下绑定的通讯设备故障告警
    getWarninPage() {
      if (this.domain.voltageType == "ZY") {
        let obj = {domainCode: this.domain.code}
        http(api.getQueryZYGFaultWarningPage, obj).then(res => {
          this.warningList = res.records
          if (this.warningList.length > 1) {
            this.$nextTick(() => {
              this.startAutoScroll()
            })
          }

        })
      } else {
        let obj = {domainCode: this.domain.code}
        http(api.queryDYGFaultWarningPage, obj).then(res => {
          this.warningList = res.records
          this.initData()
          if (this.warningList.length > 1) {
            this.$nextTick(() => {
              this.startAutoScroll()
            })
          }

        })
      }
    },
    initData() {
      this.listHight = this.warningList.length * 64
      this.copyTop = this.listHight
    },
    startAutoScroll() {
      if (this.$refs.warningList) {
        this.$refs.listEmpty.innerHTML = this.$refs.warningList.innerHTML
        this.clearScrollTimer()
        this.scrollTimer = setInterval(() => {
          if (this.top <= 0) {
            this.top--
            this.copyTop--
            if (this.copyTop === 0) {
              this.top = 0
              this.copyTop = this.listHight
            }
          }
        }, 70)
      }
    },
    clearScrollTimer() {
      if (this.scrollTimer) {
        clearInterval(this.scrollTimer)
        this.scrollTimer = null
      }
    },
    handleClick(type) {
      this.$router.push({
        path: "/faultMag",
        query: {activeName: type}
      })
    },
    handleLeave() {
      if (!this.scrollTimer) {
        this.startAutoScroll()
      }
    },
    handleEnter() {
      this.clearScrollTimer()
    }
  },
  beforeDestroy() {
    this.clearScrollTimer()
  }
}
</script>
<style scoped lang="less">
.warningList {
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  height: 64px;
  background: var(--background2ndLvContainer);
  position: relative;
  width: 400px;
  cursor: pointer;

  .warnContent {
    width: 400px;
    background: var(--background2ndLvContainer);
    border-radius: 8px;
    // height: 64px;
    // overflow: auto;
    position: absolute;
    top: 0;
    left: 0;

    .item-icon-box {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: rgba(242, 162, 48, 0.1);

      .item-icon {
        margin: 8px;
        width: 24px;
        object-fit: contain;
      }
    }

    .itemInfo {
      display: flex;
      justify-content: flex-start;
      margin: 12px;

      .deviceInfo {
        margin-left: 16px;
        width: 100%;
      }
    }

    .devicestatus {
      font-size: 14px;
      font-weight: 500;
      color: var(--fontColorTitle);
      line-height: 14px;
      padding-bottom: 8px;

      .time {
        font-size: 12px;
        font-weight: 400;
        color: var(--fontColorSecondary);
        text-align: right;
        float: right
      }
    }

    .deviceName {
      font-size: 12px;
      font-weight: 400;
      color: var(--fontColorRegular);
    }


  }

  .next {
    left: 0;
  }
}
</style>
