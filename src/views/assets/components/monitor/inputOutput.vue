<template>
  <div class="container">
    <div v-for="(item, index) in inputOutput" :key="index" class="inputOutputItem">
      <div class="label">{{ item.refName }}</div>
      <div :class="item.refValue == '灰色' ? ' outline' : ' online'" class="statusIcon">
        <div class="center"></div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    activeTabContent: {}
  },
  data() {
    return {
      inputOutput: []
    }
  },
  mounted(){
    this.initData()
  },
  watch: {
    activeTabContent: {
      deep: true,
      handler(){
        this.initData()
      }
    }
  },
  methods: {
    initData(){
      this.inputOutput = this.activeTabContent
    }
  }
}
</script>
<style scoped lang="less">
.container {
  padding-top: 16px;
}

.inputOutputItem {
  width: 33%;
  float: left;
  margin-bottom: 8px;
  display: flex;
  justify-content: left;
  align-items: center;

  .label {
    width: 138px;
    height: 58px;
    background: linear-gradient(180deg, rgba(0, 216, 195, 0.15) 0%, rgba(255, 255, 255, 0) 100%);
    border-radius: 4px;
    border: 1px solid #DFE8F2;
    font-size: 14px;
    font-weight: 400;
    color: #1F364D;
    line-height: 58px;
    text-align: center;

  }

  .statusIcon {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    margin-left: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    .center {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
  }

  .online {
    background: rgba(0, 216, 195, 0.2);

    .center {
      background: rgba(0, 216, 195, 1);
    }
  }

  .outline {
    background: rgba(195, 210, 217, 0.2);

    .center {
      background: rgba(195, 210, 217, 1);
    }

  }
}
</style>
