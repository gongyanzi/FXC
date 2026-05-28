<template>
  <div class="card" :id="cardId">
    <card-header :title="title" :has-chart="true" :download-canvas-selector="'#' + cardId" @refresh="$emit('refresh')">
      <slot name="header"/>
    </card-header>
    <div class="info">
      <slot name="info"></slot>
    </div>
  </div>
</template>

<script>
import CardHeader from "../monitor/cardHeader.vue"

export default {
  props: {
    title: {
      type: String
    }

  },
  components: {
    CardHeader
  },
  computed: {
    cardId() {
      return "monitor-card" + this.$route.query.domainCode + this.title
    }
  },
  data() {
    return {}
  },
  methods: {},
  mounted() {

  },
  watch: {}
}
</script>

<style lang="less" scoped>
.card {
  background: #fff;
}

.title {
  font-size: 1.6rem;
  font-weight: bold;
}

.info {
  height: calc(100% - 20px)
}

.operations {
  float: right;
}
</style>
