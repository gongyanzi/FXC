<template>
  <div class="container">
    <div class="container_left_box_bot">
      <div class="container_left_box_bot_content scrollWarrp">
        <div class="container_left_box_bot_card" v-for="(item, index) in activeTabContent" :key="index">
          <div :class="item.value == 0 ? 'card_top' : 'card_top abnormal'">
            <p><span></span></p>
            <span>{{ $formatUiValue(item.dictValue) }}</span>
          </div>
          <div class="card_bot">{{ item.name }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  inject: ["domain", "updateIsOnline"],
  props: {
    activeTabContent: Object
  },
  data() {
    return {
    }
  },
  mounted() {
  },
  methods: {
    
  }
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  .container_left_box_bot {
    // width: 820px;
    margin-top: 20px;

    .container_left_box_bot_title {
      margin: 15px 0;
      font-size: 16px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 600;
      color: var(--fontColorTitle);
    }

    .container_left_box_bot_content {
      display: flex;
      flex-wrap: wrap;
      height: 140px;
      overflow: auto;

      // width: 700px;
      .container_left_box_bot_card {
        font-size: 14px;
        margin: 0 10px 10px 0;

        .card_top {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 128px;
          height: 32px;
          // background: linear-gradient(180deg, var(--themeColorAlpha10Per) 0%, var(--overviewBg2) 100%);
          background: linear-gradient(180deg, rgba(0, 216, 195, 0.15) 0%, rgba(255, 255, 255, 0) 100%);
          border-radius: 4px 4px 0px 0px;
          border: 1px solid var(--border);
          color: var(--fontColorRegular);

          p {
            width: 16px;
            height: 16px;
            border-radius: 50%;
            // background-color: var(--themeColorAlpha20Per);
            background-color: rgba(0, 216, 195, 0.2);
            text-align: center;
            line-height: 13px;
            margin-right: 8px;

            span {
              display: inline-block;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              // background-color: var(--themeColor);
              background-color: rgba(0, 216, 195, 1);
            }
          }
        }

        .card_top.abnormal {
          background: linear-gradient(180deg, rgba(255, 77, 90, 0.15) 0%, rgba(255, 77, 90, 0) 100%);

          p {
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background-color: rgba(255, 77, 90, 0.2);
            text-align: center;
            line-height: 13px;
            margin-right: 8px;

            span {
              display: inline-block;
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background-color: #FF4D5A;
            }
          }

        }

        .card_bot {
          width: 128px;
          height: 32px;
          text-align: center;
          line-height: 32px;
          background: var(--background1stLvContainer);
          border-radius: 0px 0px 4px 4px;
          border: 1px solid var(--border);
          border-top: none;
          color: var(--fontColorSecondary);
        }
      }
    }
  }
}
</style>
