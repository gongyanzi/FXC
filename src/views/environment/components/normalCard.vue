<template>
  <div :class="{'has-error': data.status}" class="normal-card-wrapper">
    <div class="top-name">{{ data.sensorTypeName }}</div>
    <svg-icon :icon-class="data.icon + (data.status ? '-warn' : '')" class-name="image"/>

    <div v-if="data.id != 'dust'" class="main-content">
      <template v-for="(item, i) in tempData">
        <div :key="i" class="normal-data-wrapper">
          <div class="value-wrapper">
            <span class="value">{{ $formatUiValue(item.value) }}</span>
          </div>
          <span class="sub-title">
            {{ item.subTitle }}<span class="unit" v-if="item.unit">{{'(' + item.unit + ')' }}</span>
          </span>
        </div>
        <!-- <span v-if="i==0&&tempData.length>1" :key="item.subTitle" class="line-box">
          <span class="line"></span>
        </span> -->
      </template>
    </div>
    <div v-else class="main-content-column">
      <template v-if="data.pmList">
        <div v-for="(item, i) in data.pmList" :key="i" class="normal-data-wrapper">
          <span>{{ item.pmName }}</span>
          <span class="normal-data-content">
            {{ 
              item.value == 0 ? item.value + item.unit :
              item.value == null && item.maxValue == null && item.minValue == null ? '--' :
              item.value != "" && item.value != null ? item.value + item.unit :
              item.minValue + "~" + item.maxValue + item.unit
            }}
          </span>
        </div>
      </template>
      <template v-else>
        <div class="normal-data-content no-data">
          --
        </div>
      </template>
    </div>
    <div class="time">{{ time }}</div>
  </div>
</template>

<script>
export default {
  name: "normalCard",
  props: {
    data: {
      type: Object
    },
    time: {
      type: String
    }
  },
  data() {
    return {
      tempData: []
    }
  },
  mounted() {
    // console.log(this.data)
    this.formatData()
  },
  methods: {
    formatData() {
      if (!this.data.maxValue) {
        this.tempData = [{value: this.data.value, unit: this.data.unit}]
      } else if (this.data.maxValue === this.data.minValue) {
        this.tempData = [{value: this.data.maxValue, unit: this.data.unit}]
      } else {
        this.tempData = [
          {value: this.data.maxValue, subTitle: "最高", unit: this.data.unit},
          {value: this.data.minValue, subTitle: "最低", unit: this.data.unit}
        ]
      }
    }
  },
  watch: {
    data: {
      deep: true,
      handler(val, oldVal){
        if( oldVal !== val.keywords ){
          this.formatData()
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.normal-card-wrapper {
  border-radius: 10px;
  padding: 15px 16px 16px;
  display: flex;
  flex-direction: column;

  .image {
    height: 80px;
    margin: 10px 0 10px -10px;
  }

  .top-name {
    font-size: 14px;
    color: var(--fontColorTitle);
    margin-bottom: 24px;
    font-weight: bold;
    margin-top: 9px;
    font-weight: bold;
  }

  .main-content {
    display: flex;
    margin-top: 10px;
    margin-bottom: 10px;
    overflow: hidden;
    flex: 1;
    justify-content: space-between;
    // flex-wrap: wrap;

    // align-items: center;

    .normal-data-wrapper {
      // flex: 1;
      height: 50px;

      & + .normal-data-wrapper {
        // margin-left: 10px;
        // border-left: 1px solid var(--border);
      }

      .value-wrapper {
        margin-bottom: 6px;
      }
    }

    .line-box {
      width: 1px;
      flex: 1;
      height: 100%;
      margin: 0 auto;

      .line {
        width: 1px;
        height: 40px;
        background: var(--border);
      }
    }

    .sub-title {
      font-size: 12px;
      color: #9AA1AC;
      text-align: right;
      height: 22px;
    }

    .value {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 5px;
      color: var(--fontColorTitle);
    }

    .unit {
      font-size: 12px;
      // font-weight: bold;
      margin-left: 2px;
    }
  }

  .main-content-column{
    display: flex;
    margin-top: 10px;
    margin-bottom: 10px;
    overflow: hidden;
    flex: 1;
    flex-direction: column;

    .normal-data-wrapper {
      // flex: 1;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--fontColorSecondary);


      .value-wrapper {
        margin-bottom: 6px;
      }
    }
    .normal-data-content{
      color: var(--fontColorTitle);
      font-weight: bold;
    }
    .no-data{
      height: 21px;
    }
  }

  .label {
    font-size: 14px;
    color: #9AA1AC;
    margin-bottom: 15px;
  }

  .time {
    font-size: 12px;
    height: 20px;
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

</style>
