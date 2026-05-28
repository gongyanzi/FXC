<template>
  <div class="card-layout"
    :class="[collapse === true ? 'fold' : (collapse === false ? 'expand' : ''), 'collapse-' + collapseDir]" ref="card">
    <div class="card-bg" />
    <img :src="require('@/assets/dark/center/collapse-expand.png')" class="collapse-button"
      @click="handleCollapse" />
    <div class="card-header">
      <img src="../../../assets/dark/titleIconCenter.png">
      <span class="title">{{ title }}</span>

      <div class="date-types" v-if="isDate">
        <span v-for="type in dateTypes" :key="type.id" :class="['type', type.id === activeDate && 'active']"
          @click="activeDate = type.id">
          {{ type.label }}
        </span>
      </div>
    </div>
    <div class="card-content">
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: "cardLayout",
  props: {
    title: String,
    collapseDir: {
      type: String,
      default: "left"
    },
    isDate: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      dateTypes: [
        {id: 3, label: "日"},
        {id: 2, label: "月"},
        {id: 1, label: "年"}
      ],
      activeDate: 1,
      collapse: undefined
    }
  },
  computed: {
    collapseIcon() {
      return "/center/collapse-expand.png"
    }
  },
  methods: {
    handleCollapse() {
      this.collapse = !this.collapse
      this.$emit("collapse", this.collapse)
    }
  },
  watch: {
    activeDate: {
      handler() {
        this.$emit("changeDateType", this.activeDate)
      },
      immediate: true
    }
  }
}
</script>

<style scoped lang="less">
.card-layout {
  display: flex;
  flex-direction: column;
  position: relative;
  border-bottom: 1px solid;
  border-image: linear-gradient(90deg, rgba(198, 207, 219, 0) 0%, rgba(198, 207, 219, .32) 52%, rgba(198, 207, 219, 0) 100%) 1 1;
  transition: width .5s linear;

  &.fold {
    width: 1px !important;
    padding: 0;
    border: 1px solid rgba(105, 129, 155, .41) !important;

    & > div:not(.collapse-button) {
      display: none;
    }
  }

  &.collapse-left {
    .collapse-button {
      right: 0;

    }

    &.fold {
      .collapse-button {
        transform: scaleX(-1);
        right: -16px;
      }
    }
  }

  &.collapse-right {
    .collapse-button {
      left: 0;
      transform: scaleX(-1);
    }

    &.fold {
      .collapse-button {
        left: -16px;
        transform: scaleX(1);
      }
    }
  }

  .collapse-button {
    width: 16px;
    object-fit: contain;
    position: absolute;
    top: 0;
    bottom: 0;
    margin: auto;
    cursor: pointer;
    z-index: 999;
  }

  .card-bg {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    top: 0;
 //    background: linear-gradient(360deg, rgba(60, 75, 89, 0.03) 0%, rgba(60, 75, 89, 0.4) 100%);
    border-radius: 4px;
    opacity: 0.8;
    backdrop-filter: blur(10px);
    z-index: 1;
  }

  .card-header {
    display: flex;
    align-items: center;
    height: 40px;
    flex-shrink: 0;
    padding: 0 8px 0 38px;
    z-index: 2;

    img {
      width: 17px;
      object-fit: contain;
      margin-right: 9px;
    }

    .title {
      font-size: 18px;
      color: #FFFFFF;
      line-height: 22px;
      letter-spacing: 1px;
    }

    .date-types {
      display: flex;
      margin: 6px 0 0 auto;
      align-self: start;

      .type {
        width: 44px;
        height: 24px;
        line-height: 24px;
        text-align: center;
        background-image: url("../../../assets/dark/center/default-btn-bg.png");
        border-radius: 2px;
        margin-left: 10px;
        color: #C9CDD4;
        cursor: pointer;
        font-size: 14px;

        &:hover {
          background-image: url("../../../assets/dark/center/active-btn-bg.png");
        }

        &.active {
          background-image: url("../../../assets/dark/center/active-btn-bg.png");
          color: #2FF8FA;
        }
      }
    }
  }

  .card-content {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    width: 100%;
    height: 100%;
    padding: 16px;
    z-index: 2;
  }
}
</style>
