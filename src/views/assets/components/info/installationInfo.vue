<template>
  <div class="installation-info-wrapper">
    <div class="info-item" v-for="(item, index) in installationInfo" :key="index">
      <span class="marker">•</span>
      <div class="item-content">
        <p class="label">{{ item.label }}</p>
        <p class="value">{{ $formatUiValue(item.value) }}</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "installationInfo",
  props: {
    installationInfo: {
      type: Array
    }
  }
}
</script>

<style lang="less" scoped>
.installation-info-wrapper {
  display: flex;
  margin-left: 20px;
  margin-top: 20px;
}

.info-item {
  display: flex;
  margin-right: 70px;
}

.marker {
  color: var(--themeColor);
  font-size: 18px;
  line-height: 18px;
}

.item-content {
  margin-left: 7px;

  .label {
    color: var(--fontColorSecondary);
    margin-bottom: 9px;
    font-size: 14px;
  }

  .value {
    color: var(--fontColorRegular);
    font-size: 16px;
    font-weight: bold;
  }
}
</style>
