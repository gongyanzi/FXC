<template>
  <div class="container">
    <el-tooltip :content="data.domainName" v-if="showTooltip">
      <span class="one" v-html="formatAssetName(data.domainName)" />
    </el-tooltip>
    <span class="one" v-else v-html="formatAssetName(data.domainName)" />
    <div ref="totalName" class="totalName">{{ data.domainName }}</div>
  </div>
</template>
<script>
import {trim} from "lodash"
export default {
  props: {
    data: {}
  },
  data() {
    return {
      showTooltip: false
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      console.log(this.$refs.totalName.clientWidth)
      if (this.$refs.totalName.clientWidth > 228) {
        this.showTooltip = true
      }
    },
    formatAssetName(name) {
      const searchValue = trim(this.keywords)
      return name.replace(searchValue, `<span class="highlight">${searchValue}</span>`)
    }
  }
}
</script>
<style scoped lang="less">
@import '../style/assets-tree';

.container {
  position: relative;

  .totalName {
    position: absolute;
    left: -1000px;
  }
}
</style>
