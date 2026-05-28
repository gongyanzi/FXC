<template>
  <div class="container">
    <div class="container_box">
      <svg-icon icon-class="stayTuned"/>
      <p>敬请期待</p>
      <p>功能正在开发中,预计2024年发布...</p>
    </div>
  </div>
</template>
<script>
</script>

<style scoped lang="less">
.container {
  width: 98%;
  height: 100%;
  margin: 16px auto;
  border-radius: 8px;
  // border: 1px solid var(--border);
  // background: var(--background1stLvContainer);

  .container_box {
    width: 320px;
    margin: 200px auto 0 auto;
    text-align: center;

    .svg-icon {
      width: 320px;
      height: 320px;
      object-fit: contain;
    }

    p:nth-child(2) {
      font-size: 24px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: var(--fontColorTitle);
      margin-bottom: 16px;
    }

    p:nth-child(3) {
      font-size: 16px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      color: var(--fontColorSecondary);
    }
  }
}
</style>
