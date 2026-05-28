<template>
  <div :class="{'has-error': data.status === 1}" class="guard-card-wrapper">
    <div class="top-name">{{ data.sensorTypeName }}</div>
    <img :src="$loadImg('/icon/' + data.icon)" class="image"/>

    <div v-if="data.doorSensors.length" ref="valueWrapper" class="main-content scrollWarrp margin-left-10">
      <div v-for="(item,i) in data.doorSensors" :key="i" :class="{'margin-left-10': i % 2 !==0}"
           class="data-wrapper">
        <p class="value">{{ $formatUiValue(item.value) == 1 ? '开' : "关" }}</p>
        <div class="label">{{ item.breakerName }}</div>
      </div>
    </div>
    <div v-else class="empty-content margin-left-10">
      <span class="value">--</span>
      <span class="label">门禁</span>
    </div>
    <div class="time margin-left-10">{{ time }}</div>
  </div>
</template>

<script>
export default {
  name: "accessCard",
  props: {
    data: {
      type: Object
    },
    size: {
      type: Object
    },
    time: {
      type: String
    }
  },
  data() {
    return {
      guardData: []
    }
  }
}
</script>

<style lang="less" scoped>
.guard-card-wrapper {
  border-radius: 10px;
  padding: 15px 16px 16px;
  display: flex;
  flex-direction: column;

  .image {
    height: 80px;
    width: fit-content;
    margin: 10px 0;
  }

  .top-name {
    font-size: 14px;
    color: var(--fontColorTitle);
    margin-bottom: 24px;
    margin-top: 9px;
  }

  .main-content {
    display: flex;
    flex: 1;
    margin-top: 10px;
    margin-bottom: 10px;
    flex-wrap: wrap;
    overflow: auto;

    .data-wrapper {
      width: calc((100% - 20px) / 4);
    }

    .data-wrapper.margin-left-10 {
      margin-left: 10px;
    }
  }

  .value {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 5px;
  }

  .label {
    font-size: 14px;
    color: #9AA1AC;
  }

  .time {
    font-size: 14px;
  }
}

.dark-theme {
  .time {
    color: var(--fontColorSecondary);
  }
}

.light-theme {
  .time {
    color: #72777B;
  }
}

.margin-left-10 {
  margin-left: 10px;
}


.empty-content {
  margin-bottom: 15px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .label {
    font-size: 20px;
    color: #9AA1AC;
  }

  .value {
    font-size: 28px;
    font-weight: bold;
    margin-bottom: 5px;
  }
}

</style>
