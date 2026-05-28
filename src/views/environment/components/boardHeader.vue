<template>
  <div class="board-header">
    <div class="left-wrapper">
      <span class="domain-name">{{ asset.domainName }}</span>
      <el-select v-if="showLoopSelector" v-model="loop" placeholder="请选择回路" size="small"
                 :clearable="isLoopClearable" value-key="domainCode"
                 @change="changeLoop">
        <el-option v-for="loop in loops" :key="loop.domainCode" :label="loop.domainName"
                   :value="loop"/>
      </el-select>
    </div>
    <div v-if="isShowHealthyDesc&&isShowHealthy" class="evaluation">
      <span>环境量健康度综合评估</span>
      <svg-icon v-if="isHealthy" icon-class="env-healthy" class-name="img-icon"></svg-icon>
      <svg-icon v-else icon-class="env-unhealthy" class-name="img-icon"></svg-icon>
      <!-- <img :src="$loadImg(isHealthy ? '/icon/env-healthy.svg' : '/icon/env-unhealthy.svg')"> -->
    </div>
  </div>
</template>

<script>
import {Select, Option} from "element-ui"
import {isCabinet, isDistributionRoom} from "../../../utils/breakers"
import {get, includes} from "lodash"

export default {
  name: "boardHeader",
  components: {
    elSelect: Select,
    elOption: Option
  },
  props: {
    isHealthy: {
      type: Boolean
    },
    asset: {
      type: Object
    },
    loops: {
      type: Array
    },
    isLoopClearable: {
      type: Boolean
    },
    isShowHealthy: {
      type: Boolean
    }
  },
  data() {
    return {
      loop: undefined
    }
  },
  methods: {
    selectFirstLoop() {
      this.loop = this.loops[0]
      this.changeLoop()
    },
    changeLoop() {
      this.$emit("changeLoop", this.loop || {})
    }
  },
  computed: {
    showLoopSelector() {
      return isCabinet(this.asset.domainType) && this.loops.length
    },
    isShowHealthyDesc() {
      return isCabinet(this.asset.domainType) || isDistributionRoom(this.asset.domainType)
    },
    isLoop() {
      return isCabinet(this.asset.domainType) && !!get(this.loop, "domainCode")
    }
  },
  watch: {
    "$route.query.domainCode"() {
      if (includes(this.$route.path, "environment")) {
        this.loop = undefined
      }
    }
  }
}
</script>

<style lang="less" scoped>
.board-header {
  display: flex;
  justify-content: space-between;
  margin: 0 20px;
  height: 32px;

  .left-wrapper {
    display: flex;
    align-items: center;
  }

  .domain-name {
    font-size: 18px;
    font-weight: bold;
    margin-right: 20px;
  }

  .evaluation {
    display: flex;
    align-items: center;

    img {
      height: 25px;
      object-fit: contain;
    }
    .img-icon{
      height: 25px;
      width: 25px;
    }

    span {
      font-size: 16px;
      margin-right: 16px;
    }
  }
}
</style>
