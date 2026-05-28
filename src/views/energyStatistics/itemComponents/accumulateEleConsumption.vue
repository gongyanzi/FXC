<template>
  <div class="accumulate-box">
    <svg-icon icon-class="accum-bg" class-name="accumulate-box-bg"></svg-icon>
    <div class="top-info">
      <div>
        <p class="title">累计用电量</p>
        <p class="time">{{timeText}}</p>
      </div>
      <svg-icon icon-class="accumulate" class-name="right-icon"></svg-icon>
    </div>
    <div class="bot-value">
      <span class="value">{{$formatUiValue(data?.value)}}<span class="unit">{{data?.unit}}</span></span>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    filterData: {
      type: Object
    },
    timeData: {
      type: [Array, String]
    },
    data: {
      type: Object
    }
  },
  computed: {
    timeText(){
      let text = this.filterData.type == 0 ? "年" : this.filterData.type == 1 ? "月" : ""
      return typeof this.timeData === "string" ? this.timeData :
        this.timeData?.[0] + text + "至" + this.timeData?.[1] + text
    }
  }
}
</script>

<style lang="less" scoped>
.accumulate-box{
  padding: 16px 32px;
  width: 320px;
  height: 136px;
  background: linear-gradient(90deg, var(--themeColorActive) 0%, var(--themeColor) 100%);
  position: relative;
  border-radius: 8px;
  &-bg{
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }
  .top-info{
    width: calc(100% - 40px);
    z-index: 2;
    left: 20px;
    top: 16px;
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: transparent;
    .title{
      font-size: 18px;
      font-weight: 500;
      color: var(--background1stLvContainer);
      line-height: 18px;
      margin-bottom: 8px;
    }
    .time{
      font-size: 14px;
      font-weight: 400;
      color: var(--background1stLvContainer);
      opacity: .8;
      line-height: 14px;
    }
    .right-icon{
      width: 56px;
      height: 56px;
    }
  }
  .bot-value{
    width: calc(100% - 45px);
    left: 20px;
    bottom: 12px;
    position: absolute;
    z-index: 2;
    margin-top: 5px;
    height: 48px;
    background: var(--backgroundTransparent20);
    border-radius: 8px;
    border: 1px solid var(--backgroundTransparent20);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    .value{
      font-size: 38px;
      color: var(--background1stLvContainer);
      line-height: 48px;
      text-shadow: 0px 2px 4px rgba(0,22,26,0.1);
      .unit{
        font-size: 14px;
        font-family: Akrobat, Akrobat;
        font-weight: 800;
        color: var(--background1stLvContainer);
        line-height: 14px;
        text-shadow: 0px 2px 4px rgba(0,22,26,0.1);
        margin-left: 5px;
      }
    }
  }
}
</style>
