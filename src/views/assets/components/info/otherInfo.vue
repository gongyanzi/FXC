<template>
  <div class="installation-info-wrapper">
    <template v-if="otherInfo.length">
      <div class="info-item" v-for="(item, index) in otherInfo" :key="index">
        <span class="marker">•</span>
        <div class="item-content">
          <p class="label">{{ item.paramKey }}</p>
          <p class="value">{{ $formatUiValue(item.paramValue) }}</p>
        </div>
      </div>
    </template>
    <div v-else class="no-data-text">暂无数据</div>
  </div>
</template>

<script>
export default {
  name: "otherInfo",
  props: {
    otherInfo: {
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
  width: 100%;
  height: 100%;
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
.no-data-text {
  font-size: 16px;
  color: var(--fontColorSecondary);
  width: 100%;
  height: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
