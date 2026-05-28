<template>
  <div class="bottom-status-card">
    <div class='one' @click="handleClick('jt_lx')">
      <img v-if="status?.offLineNum > 0" :src="$loadImg('/center/c-bicon1y.png')">
      <img v-else :src="$loadImg('/center/c-bicon1.png')">
      <span v-if="status?.offLineNum > 0" class="posNum1">{{ status.offLineNum }}</span>
      <p>离线</p>
    </div>
    <div class='two' @click="handleClick('jt_zx5tyj')">
      <img v-if="status?.warningNum > 0" :src="$loadImg('/center/c-bicon2y.png')">
      <img v-else :src="$loadImg('/center/c-bicon2.png')">
      <span v-if="status?.warningNum > 0" class="posNum">{{ status.warningNum }}</span>
      <p>告警</p>
    </div>
    <div class="toppad three" @click="handleClick('jt_zx5tgz')">
      <img v-if="status?.faultNum > 0" :src="$loadImg('/center/c-bicon3y.png')">
      <img v-else :src="$loadImg('/center/c-bicon3.png')">
      <span v-if="status?.faultNum > 0" class="posNum3">{{ status.faultNum }}</span>
      <p>故障</p>
    </div>
    <div class='two' @click="handleClick('jt_zx5tgd')">
      <img v-if="status?.oamWorkNum > 0" :src="$loadImg('/center/c-bicony.png')">
      <img v-else :src="$loadImg('/center/c-bicon4.png')">
      <span v-if="status?.oamWorkNum > 0" class="posNum">{{ status.oamWorkNum }}</span>
      <p>运维</p>
    </div>
    <div class='one' @click="handleClick('history')"><img :src="$loadImg('/center/c-bicon5.png')">
      <p>历史</p>
    </div>
  </div>
</template>

<script>
import speaker from "../js/speaker"

export default {
  mixins: [speaker],
  name: "bottomStatusCard",
  data() {
    return {}
  },
  mounted() {

  },
  beforeDestroy() {

  },
  computed: {},
  methods: {},
  watch: {}
}
</script>

<style lang="less" scoped>
.bottom-status-card {
  //width: 90%;
  //height: 80%;
  margin: 0 auto;
  display: flex !important;
  justify-content: center;
  flex-direction: row !important;
  align-items: flex-end;

  & > div {
    padding-bottom: 10px;

    p {
      line-height: 14px;
    }

    & + div {
      margin-left: 48px;
    }
  }

  .one {
    img {
      width: 80px;
    }
  }

  .two {
    img {
      width: 100px;
    }
  }

  .three {
    img {
      width: 120px;
    }
  }

  div {
    position: relative;
    cursor: pointer;
    text-align: center;

    img {
      position: relative;
      margin-bottom: 10px;
    }

    .posNum {
      position: absolute;
      width: 100%;
      display: inline-block;
      left: 0;
      text-align: center;
      font-size: 2rem;
      line-height: 65px;
    }

    .posNum3 {
      position: absolute;
      width: 100%;
      display: inline-block;
      font-size: 2.2rem;
      left: 0;
      text-align: center;
      line-height: 80px;
    }

    .posNum1 {
      position: absolute;
      width: 100%;
      display: inline-block;
      left: 0;
      font-size: 1.8rem;
      text-align: center;
      line-height: 50px;
    }
  }
}
</style>
