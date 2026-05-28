<template>
  <div class="chart-pagination" :class="{vertical: isVertical}">
    <span v-for="index in totalPage" :key="index" :class="[index===current && 'active', 'page' + index]"
          @click="changeCurrent(index)">·</span>
  </div>
</template>

<script>
export default {
  name: "chartPagination",
  props: {
    pageSize: Number,
    totalPage: Number,
    current: Number,
    autoplay: Boolean,
    isVertical: Boolean
  },
  data() {
    return {
      timer: null
    }
  },
  mounted() {
    this.startInterval()
  },
  beforeDestroy() {
    this.stopInterval()
  },
  methods: {
    changeCurrent(index) {
      this.$emit("changeCurrent", index)
      this.startInterval()
    },
    startInterval() {
      this.stopInterval()
      if (!this.autoplay) {
        return
      }
      this.timer = setInterval(() => {
        let nextPage = this.current + 1
        const pageNo = nextPage % this.totalPage === 0 ? this.totalPage : nextPage % this.totalPage
        this.$emit("changeCurrent", pageNo)
      }, 3000)
    },
    stopInterval() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    }
  }
}
</script>

<style lang="less" scoped>
.chart-pagination {
  text-align: center;
  cursor: pointer;
  font-size: 5px;
  line-height: 5px;

  span {
    margin: 5px;
    font-weight: bold;
    color: var(--fontColorDisabled);
    background: var(--fontColorDisabled);
    width: 5px;
    height: 5px;
    display: inline-block;
    border-radius: 3px;
  }

  .active {
    color: var(--themeColor);
    background: var(--themeColor);
    width: 8px;
  }
  span:hover{
    color: var(--themeColor);
    background: var(--themeColor);
    width: 8px;
    height: 5px;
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
</style>
