<template>
  <div class="card-layout">
    <div class="card-title">
      <div class="title">
        <img src="../../../assets/dark/titleIconCenter.png"> {{ title }}
      </div>
      <div class="title-slot">
        <slot name="card-title"/>
      </div>
    </div>
    <div class="card-body">
      <slot/>
    </div>
  </div>
</template>

<script>
export default {
  name: "cardLayout",
  props: {
    title: String,
    position: String // left, right
  }
}
</script>

<style lang="less" scoped>
.card-layout {
  overflow: hidden;
  background-size: 100% 100%;

  .card-title {
    display: flex;
    align-items: center;
    margin: 4% 16px 0 20px;

    .title {
      text-align: left;
      height: 2rem;
      line-height: 2rem;
      font-size: 1.4rem;
      color: #fff;
      font-weight: bold;
      vertical-align: middle;
      text-shadow: 0 0 5px #50E3C2;
      letter-spacing: 2px;
      flex: 1;

      img {
        width: 2rem;
        height: 2rem;
        vertical-align: middle;
        margin-right: 10px;
      }
    }

    .title-slot {
      line-height: 20px !important;
      font-size: 12px;
      color: #FFFFFF;
      cursor: pointer;
      text-shadow: 0 0 5px #50e3c2;
    }
  }

  .card-body {
    height: 100%;
    width: 100%;
    overflow: hidden;
    padding: 16px;
  }
}

/deep/ .nodata {
  height: 100%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: rgba(255, 255, 255, 0.8);
}
</style>
