<template>
  <div class="iw-collapse" :class="[collapsable && (collapse ? 'fold' : 'expand')]">
    <slot/>
    <div class="collapse-button" v-if="collapsable" @click="handleClick">
      <i :class="[collapse ? 'el-icon-arrow-right' : 'el-icon-arrow-left']"/>
    </div>
  </div>
</template>

<script>
import {mapMutations} from "vuex"

export default {
  name: "iwCollapse",
  props: {
    collapsable: {
      type: Boolean,
      default: () => true
    },
    value: Boolean
  },
  data() {
    return {
      collapse: false
    }
  },
  mounted() {
    this.collapse = this.value
  },
  watch: {
    value() {
      this.collapse = this.value
    }
  },
  methods: {
    ...mapMutations("login", ["setCollapse"]),
    handleClick() {
      this.collapse = !this.collapse
      this.$emit("change", this.collapse)
      this.setCollapse(!this.collapse)
      console.log(this.collapse)
    }
  }
}
</script>

<style scoped lang="less">
.iw-collapse {
  position: relative;
  height: 100%;
  transition: all .5s;
  background: var(--background1stLvContainer);

  &.fold {
    width: 0 !important;
    padding: 0;

    & > div:not(.collapse-button) {
      display: none !important;
    }
  }

  .collapse-button {
    width: 16px;
    height: 32px;
    position: absolute;
    right: -15px;
    top: 0;
    bottom: 0;
    margin: auto;
    background: var(--background1stLvContainer);
    box-sizing: border-box;
    border-radius: 0 16px 16px 0;
    border: 1px solid var(--border);
    cursor: pointer;
    text-align: center;
    line-height: 30px;
    display: flex;
    align-items: center;

    i {
      color: var(--fontColorRegular);
      font-weight: bold;
      font-size: 12px;
    }
  }
}
</style>
