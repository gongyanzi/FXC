<template>
  <div class="manage-card-item">
    <img :src="$loadImg(card.thumbnail)"/>
    <div class="title">
      <i :class="[card.type]" class="marker"/>
      <span>{{ card.title }}</span>
    </div>
    <p class="desc">{{ card.desc }}</p>
  </div>
</template>

<script>
export default {
  name: "manageCardItem",
  props: {
    card: {
      type: Object
    }
  }
}
</script>

<style lang="less" scoped>
.manage-card-item {
  padding: 10px 12px 20px;
  border-radius: 10px;
  border: 2px solid #E5EAEF;

  img {
    width: 100%;
    object-fit: contain;
  }

  .title {
    display: flex;
    margin-top: 10px;

    i {
      width: 5px;
      background: #2A79FF;
      border-radius: 3px;
      margin: 2px 10px 2px 0;

      &.ZY {
        background: #FF5F5E;
      }
    }

    span {
      font-size: 16px;
      font-weight: bold;
      color: #222222;
    }
  }

  .desc {
    margin-top: 7px;
    color: #7F8489;
  }
}
</style>
