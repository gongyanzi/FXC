export default {
  data() {
    return {
      collapse: false
    }
  },
  methods: {
    changeCollapse(collapse) {
      this.collapse = collapse
    }
  },
  watch: {
    collapse() {
      if (!this.collapse) {
        this.$nextTick(() => {
          this.loadData?.()
        })
      }
    }
  }
}
