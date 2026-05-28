<template>
  <base-card-layout title="分析与运维策略">
    <div slot="content" class="analysis-wrapper">
      <div class="analysis-content">
        <div v-for="(item, i) in content" :key="i" class="analysis">
          <img :src="$loadImg(item.icon)"/>
          <div class="detail">
            <p class="label">{{ item.label }}</p>
            <p class="value">{{ $formatUiValue(item.value) }}</p>
          </div>
        </div>
      </div>
      <div class="analysis-result">
        <img :src="$loadImg('/new/smart-diagnose-result.png')">
        <span class="label">诊断结果</span>
        <span class="result">{{ result }}</span>
      </div>
    </div>
  </base-card-layout>
</template>

<script>
import {get} from "lodash"
import BaseCardLayout from "../monitor/baseCardLayout"

export default {
  name: "analysisOperationCard",
  components: {
    BaseCardLayout
  },
  props: {
    data: {}
  },
  computed: {
    content() {
      const fault = get(this.data, "realAction") || {}
      return [
        {icon: "/icon/smart-reason.png", label: "可能故障及原因", value: fault.cause},
        {icon: "/icon/smart-strategy.png", label: "运维策略", value: fault.strategyId},
        {icon: "/icon/smart-suggest.png", label: "建议", value: fault.suggest}
      ]
    },
    result() {
      const action = get(this.data, "realAction") || {}
      return `操作${action.isError ? "异常" : "正常"} ${action.isDiagnosed ? "已诊断" : "未诊断"}`
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .title-mark {
  display: none;
}

.analysis-wrapper {
  display: flex;
  margin-top: 30px;
  margin-bottom: 10px;
  flex: 1;
}

.analysis-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 40px;
  border-right: 1px solid #E5EAEF;
  flex: 1;

  .analysis {
    display: flex;
    font-size: 14px;
    line-height: 20px;

    img {
      width: 36px;
      height: 36px;
      object-fit: contain;
      margin-right: 15px;
    }

    .label {
      color: #778CA2;
      margin-bottom: 2px;
    }
  }
}

.analysis-result {
  display: flex;
  flex-direction: column;
  font-size: 14px;
  padding: 0 76px;
  align-items: center;
  justify-content: center;
  line-height: 20px;

  img {
    width: 60px;
    height: 60px;
    object-fit: contain;
    margin-bottom: 20px;
  }

  .label {
    color: #778CA2;
    margin-bottom: 20px;
  }
}
</style>
