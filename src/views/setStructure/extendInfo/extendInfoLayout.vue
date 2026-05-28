<template>
  <div class="extend-info-layout">
    <div class="systems" v-if="systems && systems.length">
      <span class="system-btn" v-for="system in systems" :key="system.value"
            :class="{active: system.systemCode === currentSystem.systemCode}" @click="handleSystemClick(system)">
        {{ system.systemName }}
      </span>
    </div>
    <info-layout @submit="handleSubmit">
      <slot/>
    </info-layout>
  </div>
</template>

<script>
import InfoLayout from "../basicInfo/infoLayout"

export default {
  name: "extendInfoLayout",
  props: {
    systems: Array,
    currentSystem: {}
  },
  components: {
    InfoLayout
  },
  methods: {
    handleSystemClick(system) {
      this.$emit("changeSystem", system)
    },
    handleSubmit(callback) {
      this.$emit("submit", callback)
    }
  }
}
</script>

<style scoped lang="less">
.extend-info-layout {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .systems {
    display: flex;
    padding: 8px 32px 8px;

    .system-btn {
      color: var(--fontColorRegular);
      font-size: 16px;
      font-weight: 500;
      line-height: 16px;
      padding: 12px 16px;
      margin-right: 16px;
      cursor: pointer;

      &:hover, &.active {
        background: var(--themeColorAlpha10Per);
        border-radius: 8px;
        border: 1px solid var(--themeColorAlpha10Per);
        color: var(--themeColor);
      }
    }
  }

  /deep/ .el-form {
    & > .el-form-item:first-of-type {
      margin-top: 16px;
    }
  }
}
</style>
