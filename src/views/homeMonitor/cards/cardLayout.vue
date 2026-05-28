<template>
  <div class="card-layout" ref="card"
    :class="[collapse === true ? 'fold' : (collapse === false ? 'expand' : ''), 'collapse-' + collapseDir]" >
    <!-- <div class="card-bg">
      <img :src="require('@/assets/dark/center/collapse-expand.png')" class="collapse-button" @click="handleCollapse" />
    </div> -->
    <div class="card-header">
      <span class="title">{{ title }}</span>
      <div class="rightTitle"><slot name="rightTitle"></slot></div>
      <div class="date-types" v-if="isDate">
        <span v-for="type in dateTypes" :key="type.id" @click="activeDate = type.id" 
         :class="['type', type.id === activeDate && 'active']">{{ type.label }}</span>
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
      default: false
    }
  },
  data() {
    return {
      dateTypes: [
        {id: "month", label: "月"},
        {id: "year", label: "年"}
      ],
      activeDate: "month",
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
  border: 1px solid var(--border);
  border-radius: 16px;
  background-color: var(--borderTransparent10);
  background: var(--cardLayoutBg);
  backdrop-filter: blur(10px);
  // border-image: linear-gradient(90deg, rgba(198, 207, 219, 0) 0%, rgba(198, 207, 219, .32) 52%,
  //  rgba(198, 207, 219, 0) 100%) 1 1;
  transition: width .5s linear;

  &.fold {
    width: 1px !important;
    padding: 0;
    border: 1px solid var(#001926) !important;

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
    // background: linear-gradient(360deg, rgba(60, 75, 89, 0.03) 0%, rgba(60, 75, 89, 0.4) 100%);
    border-radius: 4px;
    opacity: 0.8;
    backdrop-filter: blur(10px);
    z-index: 1;
  }

  .card-header {
    display: flex;
    align-items: center;
    height: 60px;
    line-height: 60px;
    flex-shrink: 0;
    padding: 5px 8px 0 45px;
    z-index: 2;

    img {
      width: 17px;
      object-fit: contain;
      margin-right: 9px;
    }

    .title {
      font-size: 18px;
      color: var(--fontColorTitle);
      line-height: 22px;
      letter-spacing: 1px;
    }

    .date-types {
      display: flex;
      height: 100%;
      margin-left: auto;

      .type {
        width: 32px;
        height: 100%;
        text-align: center;
        margin-left: 10px;
        cursor: pointer;
        font-size: 16px;
        font-family: PingFangSC, PingFang SC;
        font-weight: 600;
        color: var(--fontColorTitle);

        &:hover {
          background-image: url("../../../assets/dark/center/cardDeteActhive.png");
          background-repeat: no-repeat;
          background-position: bottom;
          background-size: 32px 18px;
        }

        &.active {
          background-image: url("../../../assets/dark/center/cardDeteActhive.png");
          background-repeat: no-repeat;
          background-position: bottom;
          background-size: 32px 18px;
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

  .rightTitle{
    margin-left: auto;
    margin-right: 16px;
  }
}
</style>
