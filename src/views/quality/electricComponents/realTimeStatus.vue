<template>
  <div class="box">
    <div class="title">实时状态</div>
    <div class="dividerBox">
      <divider></divider>
    </div>
    <div class="subtitle">
      <span>指标项</span>
      <span>不合格回路(个)</span>
    </div>
    <div class="electricCont scrollWarrp">
      <div class="center">
        <div class="nav" v-for="(item, index) in lists" :key="index">
          <svg-icon :icon-class="item.iconClass" class-name="icon"/>
          <div class="navTitle">{{ item.title }}</div>
          <div class="num" :style="{ color: item.num == 0 ? 'var(--fontColorTitle)' : 'var(--warn)' }">{{
              item.num
            }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import {divider} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  data() {
    return {
      lists: [
        {iconClass: "deviation", title: "电压偏差", num: ""},
        {iconClass: "frequency", title: "频率偏差", num: ""},
        {iconClass: "three", title: "三相电压不平衡", num: ""},
        {iconClass: "harmonic", title: "谐波分析与监测", num: ""},
        {iconClass: "decline", title: "电压暂降", num: ""},
        {iconClass: "interrupt", title: "电压短时中断", num: ""}
      ]
    }
  },
  components: {
    divider
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    num(){
      let n = 0
      for(let i in this.lists){
        n += Number(this.lists[i].num)
      }
      return n
    }
  },
  mounted() {
    this.getRealtimeStatus()
  },
  methods: {
    getRealtimeStatus() {
      http(api.getRealtimeStatus, {projectId: this.getStationCode}).then(res => {
        this.lists = [
          {iconClass: "deviation", title: "电压偏差", num: res.voltageMisMatch},
          {iconClass: "frequency", title: "频率偏差", num: res.feqMisMatch},
          {iconClass: "three", title: "三相电压不平衡", num: res.voltage3MisMatch},
          {iconClass: "harmonic", title: "谐波分析与监测", num: res.waveAnaliseNum},
          {iconClass: "decline", title: "电压暂降", num: res.voltageTempDown},
          {iconClass: "interrupt", title: "电压短时中断", num: res.voltageTempInterrupter}
        ]
      })
    }
  }
}
</script>
<style lang="less" scoped>
.box {
  width: 100%;
  height: 464px;
  border-radius: 8px;
  padding: 16px 0 6px 0;
  position: relative;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
}

.title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--fontColorTitle);
  font-weight: 600;
  font-size: 18px;
  padding: 0 16px;
}

.dividerBox {
  padding: 0 16px;

  /deep/ .el-divider {
    margin: 16px 0;
    background-color: var(--border);
  }
}


.subtitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--fontColorSecondary);
  margin-bottom: 10px;
  font-size: 14px;
  padding: 0 16px;
}


.electricCont {
  height: 100%;
  overflow: auto;

  .center {
    padding: 0 16px;

    .nav {
      display: flex;
      align-items: center;
      line-height: 44px;
      height: 44px;
      font-size: 14px;
      position: relative;
      border-bottom: 1px solid var(--border);

      .icon {
        width: 16px;
        height: 16px;
        text-align: center;
        padding: 2px 3px;
        border-radius: 2px;
        font-size: 12px;
        color: var(--themeColor);
        margin-right: 8px;
      }

      .navTitle {
        width: 100%;
        color: var(--fontColorTitle);
      }

      .num {
        position: absolute;
        right: 0;
        font-size: 14px;
        font-weight: 600;
      }
    }

    .nav:nth-last-child(1) {
      border-bottom: none;
    }
  }
}
</style>
