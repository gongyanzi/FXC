<template>
  <div class="ctcw-container">
    <ctcw-left-temperature class="ctcw-left"></ctcw-left-temperature>
    <div class="ctcw-right">
      <ctcwtemp-curve :id="'inChart'" class="ctcw-chart" :title="'进线温度曲线'"></ctcwtemp-curve>
      <ctcwtemp-curve :id="'outChart'" class="ctcw-chart" :title="'出线温度曲线'"></ctcwtemp-curve>
    </div>
  </div>
</template>

<script>
import ctcwLeftTemperature from "./ctcwLeftTemperature"
import ctcwtempCurve from "./ctcwtempCurve.vue"
export default {
  name: "ctcwElectricalRight",
  components: {
    ctcwLeftTemperature,
    ctcwtempCurve}

}
</script>

<style lang="less" scoped>
.ctcw-container {
  height: 100%;
  background-color: var(--background1stLvContainer);
  display: flex;
  align-items: center;
  .ctcw-left{
    width: 662px;
    height: 100%;
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 16px;
  }
  .ctcw-right{
    margin-left: 16px;
    flex:1;
    display: flex;
    flex-direction: column;
    width: calc(100% - 680px);
    height: 100%;
    .ctcw-chart{
      width: 100%;
      padding: 16px 16px 0;
      height: 100%;
      +.ctcw-chart{
        margin-top: 16px;
      }
    }
  }
}
</style>
