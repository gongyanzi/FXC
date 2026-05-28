<template>
  <div :id="cardId" class="card-layout">
    <card-header :titleCenter="titleCenter" :showTitle="showTitle" :title="title" :has-chart="hasChart"
                 :has-more="hasMore" :has-history="hasHistory"
                 :download-canvas-selector="'#' + cardId" :is-low-voltage="isLowVoltage"
                 :is-medium-voltage="isMediumVoltage"
                 v-on="$listeners"
                 @refresh="$emit('refresh')">
      <slot name="header"/>
    </card-header>
    <slot name="content"/>
    <span v-if="timeStamp" class="time-stamp">{{ formattedTime }}</span>
  </div>
</template>

<script>
import {formatDate} from "../../../../utils"
import CardHeader from "./cardHeader"

export default {
  name: "baseCardLayout",
  props: {
    title: {
      type: String
    },
    showTitle: {
      type: Boolean,
      default: true
    },
    titleCenter: {
      type: Boolean,
      default: false
    },
    hasChart: {
      type: Boolean
    },
    hasMore: {
      type: Boolean
    },
    hasHistory: {
      type: Boolean
    },
    isMediumVoltage: {
      type: Boolean
    },
    isLowVoltage: {
      type: Boolean
    },
    downloadCanvasSelector: {
      type: String
    },
    timeStamp: {
      type: Number
    }
  },
  components: {
    CardHeader
  },
  computed: {
    formattedTime() {
      return formatDate(this.timeStamp)
    },
    cardId() {
      return "monitor-card" + this.$route.query.domainCode + this.title
    }
  }
}
</script>

<style lang="less" scoped>
.card-layout {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  border: 1px solid var(--border);
}

.time-stamp {
  position: absolute;
  bottom: 2px;
  right: 10px;
  color: #C1C8D4;
}
</style>
