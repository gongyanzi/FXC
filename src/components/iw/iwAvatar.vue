<template>
  <div>
    <div class="imgs" v-if="headImage" :style="'width:'+ size +'px;height:'+ size +'px'">
      <img :src="this.$imageUrls + headImage" :width="size" alt="">
    </div>
    <el-avatar v-else class="el-avatar" :size="size" :style="`background:${avatarColor}`">
      {{ userName?.substr(0, 1) }}
    </el-avatar>
  </div>

</template>

<script>
import {Avatar} from "element-ui"
import {extractColorByName} from "utils"

export default {
  name: "iwAvatar",
  components: {
    elAvatar: Avatar
  },
  props: {
    userName: String,
    headImage: String,
    size: Number
  },
  computed: {
    avatarColor() {
      return extractColorByName(this.userName || "")
    }
  }
}
</script>

<style scoped lang="less">
.imgs {
  border-radius: 40px;
  overflow: hidden;
  border: 1px solid var(--border);
  box-sizing: border-box;

  img {
    width: 100%;
  }
}
</style>
