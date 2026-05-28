<template>
  <div class="cabinetCarousel">
    <div class="carousel_box" v-for="(item, index) in voltageData" :key="index">
      <div class="text_content">
        <p>{{ item.a }}</p>
        <p>{{ item.b }}</p>
      </div>
      <div class="line"></div>
      <div class="text_content">
        <p>{{ item.d }}</p>
        <p>{{ item.e }}</p>
      </div>
      <div class="line"></div>
      <div class="text_content">
        <p>{{ item.f }}</p>
        <p>{{ item.g }}</p>
      </div>
    </div>
    <div class="chart-pagination" :class="{ vertical: isVertical }">
      <i class="el-icon-arrow-left" @click="changeMinusCurrent"
        :style="{ cursor: current1 == 0 ? 'not-allowed' : 'pointer' }"></i>
      <div>
        <span v-for="(item, index) in 3" :key="index" :class="[index === current && 'active', 'page' + index]"></span>
      </div>
      <i class="el-icon-arrow-right" @click="changeAddCurrent"
        :style="{ cursor: this.dataList.length - 1 > current1 ? 'pointer' : 'not-allowed' }"></i>
    </div>
    <div v-if="isShowBottom" class="carousel_bottom">
      <div class="text_content">
        <svg-icon icon-class="on-off-green" class-name="icons"></svg-icon>
        <span>超声曲线</span>
      </div>
      <div class="line"></div>
      <div class="text_content">
        <svg-icon icon-class="on-off-green" class-name="icons"></svg-icon>
        <span>超声曲线</span>
      </div>
    </div>
  </div>
</template>

<script>
import {slice} from "lodash"
export default {
  name: "cabinetCarousel",
  props: {
    isVertical: {
      type: Boolean,
      default: false
    },
    isShowBottom: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      current: 0,
      current1: 0,
      dataList: [
        {
          a: "5A1",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A2",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A3",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A4",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A5",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A6",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A7",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        },
        {
          a: "5A8",
          b: "La",
          d: "5A",
          e: "La",
          f: "5A",
          g: "La"
        }
      ]
    }
  },
  computed: {
    voltageData() {
      return slice(this.dataList, this.current1, this.current1 + 1)
    }
  },
  mounted() { },
  beforeDestroy() { },
  methods: {
    changeAddCurrent() {
      if (this.dataList.length - 1 > this.current1) {
        if (this.current == 2) {
          this.current = -1
        }
        this.current++
        this.current1++
      } else {
        return
      }
    },
    changeMinusCurrent() {
      if (this.current1 == 0) {
        return
      } else {
        if (this.current <= 0) {
          this.current = 3
        }
        this.current--
        this.current1--
      }
    }
  }
}
</script>

<style lang="less" scoped>
.cabinetCarousel {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  .carousel_box {
    display: flex;
    justify-content: space-around;

    .text_content {
      p:nth-child(1) {
        font-family: D-DINExp, D-DINExp;
        font-weight: bold;
        font-size: 24px;
        color: var(--fontColorTitle);
      }

      p:nth-child(2) {
        font-family: PingFangSC, PingFang SC;
        font-weight: 400;
        font-size: 14px;
        color: var(--fontColorSecondary);
      }
    }

    .line {
      width: 1px;
      height: 32px;
      background: var(--border);
    }
  }
}

.chart-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 3px;
  line-height: 0;

  i {
    margin: 0 15px;
    font-size: 20px;
  }

  span {
    // margin: 5px;
    font-weight: bold;
    color: var(--fontColorDisabled);
    background: var(--fontColorDisabled);
    width: 50px;
    height: 5px;
    display: inline-block;

  }

  span:first-of-type {
    border-top-left-radius: 3px;
    border-bottom-left-radius: 3px;
  }

  span:last-of-type {
    border-top-right-radius: 3px;
    border-bottom-right-radius: 3px;
  }

  .active {
    color: var(--themeColor);
    background: var(--themeColor);
    width: 50px;
    border-radius: 3px;
  }
}

.chart-pagination.vertical {
  display: flex;
  flex-direction: column;
  justify-content: center;

  .active {
    height: 8px;
    width: 5px;
    transition: height .1s linear;
  }
}

.carousel_bottom {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  .text_content {
    display: flex;
    align-items: center;
    .icons {
      width: 14px;
      height: 14px;
      margin-right: 10px;
    }
  }

  .line {
    width: 1px;
    height: 14px;
    background: var(--border);
  }
}
</style>
