<template>
  <div class="speed-content">
    <svg-icon icon-class="speed-bg" class-name="content-bg"></svg-icon>
    <div class="inner-content">
      <span>电机转速</span>
      <span class="number-content" v-for="(item,index) in numberList" :key="item+'_'+index">
        <svg-icon icon-class="speed-icon" class-name="number-bg"></svg-icon>
        <span class="number-text">{{item}}</span>
      </span>
      <span>R/min</span>
    </div>
  </div>
</template>

<script>
export default{
  name: "inverterSpeed",
  props: {
    speed: {
      type: [Number, String]
    }
  },
  data() {
    return {
      numberList: []
    }
  },
  mounted () {
    if(this.speed == ""){
      this.numberList = ["-", "-", "-", "-", "-"]
    }else{
      this.getDigits(this.speed)
    }
  },
  methods: {
    getDigits(num) {
      let e = parseInt(num / 10000)
      let d = parseInt(num / 1000) % 10
      let c = parseInt(num / 100) % 10
      let b = parseInt(num / 10) % 10
      let a = num % 10
      this.numberList = [e, d, c, b, a]
    }
  },
  watch: {
    speed(){
      if(this.speed == ""){
        this.numberList = ["-", "-", "-", "-", "-"]
      }else{
        this.getDigits(this.speed)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.speed-content{
  // background: var(--backgroundWhole);
  width: 100%;
  padding: 2px 13px;
  height: 100%;
  position: relative;


  .text{
    font-size: 14px;
    font-weight: 400;
    color: var(--fontColorTitle);
    line-height: 14px;
  }
  .content-bg{
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .inner-content{
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: absolute;
    z-index: 2;
    left: 13px;
    top: 2px;
    width: calc(100% - 26px);
    height: 100%;
    color: var(--fontColorTitle);
    font-size: 1.18rem;

    .number-content{
      min-width: 34px;
      height: 46px;
      position: relative;
      display: flex;
      align-items: center;
      .number-bg{
        position: absolute;
        z-index: 1;
        width: 100%;
        height: 100%;
      }
      .number-text{
        position: absolute;
        width: 100%;
        height: 100%;
        z-index: 2;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 20px;
        font-weight: bold;
      }
    }
  }
}
</style>
