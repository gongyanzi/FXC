<template>
  <div class="empty">
    <!--    <img :src="emptyImg"/>-->
    <span>{{ text }}</span>
  </div>
</template>

<script>
import {EMPTY_IMG} from "../../utils/constants"

export default {
  name: "empty",
  props: {
    text: {
      type: String,
      default: () => "暂无数据"
    }
  },
  data() {
    return {
      emptyImg: EMPTY_IMG
    }
  }
}
</script>

<style lang="less" scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 20px 0;
  justify-content: center;

  span {
    color: #a9aaaf;
    margin-top: 20px;
  }
}
</style>
