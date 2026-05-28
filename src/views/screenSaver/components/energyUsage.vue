<template>
  <div class="screenBox">
    <div class="tops">
      <div class="t-left" @click="clickRoute">
        <div class="titles">
          <img src="../../../assets/dark/center//route.png" alt="">
          用能管理
        </div>
        <div class="eng">ENERGY MANAGEMENT</div>

      </div>
      <img class="t-right" src="../../../assets/dark/center/screen3.png" />
    </div>
    <img class="segmentate" src="../../../assets/dark/center/segmentate.png" alt="">
    <div class="selects">
      <div class="sel-left">
        <div class="node" :class="nodeAct=='D02'?'act':''" @click="clickNode('D02')">区域</div>
        <div class="node" :class="nodeAct=='D04'?'act':''" @click="clickNode('D04')">配电室</div>
      </div>
      <div class="sel-right">
        <el-tooltip v-for="items in energyTypeList" :key="items.energyId" :disabled="Boolean(items.energyFlag)" content="能源接入中……" placement="top" effect="dark" popper-class="tooltipZindex">
          <el-button type="text" class="energy" :class="energyType==items.energyType?'act':''" :disabled="!Boolean(items.energyFlag)" @click="clickEnergy(items)">
            {{items.energyName}}</el-button>
        </el-tooltip>
      </div>
    </div>
    <div class="energyCont" v-if="dataLists.length">
      <div class="nav" v-for="(item, index) in dataLists" :key="index">
        <div class="nav-top">
          <span class="domain">{{item.domainName??"--"}}</span>
          <span class="number">{{item.totalEnergy??"--"}}{{ item.totalEnergyUnit }}</span>
        </div>
        <div class="bot">
          <span v-for="item in  proportion(item)" :key="item" class="standard"></span>
          <span v-for="item in (53-proportion(item))" :key="item"></span>
        </div>
      </div>
    </div>
    <div class="nodate" v-else>
      暂无数据
    </div>
  </div>
</template>
<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {Tooltip} from "element-ui"
export default {
  data() {
    return {
      nodeAct: "D02",
      energyTypeList: [],
      energyType: "",
      dataLists: [],
      timer: null
    }
  },
  mounted() {
    this.getEnergy()


  },
  destroyed() {
    clearInterval(this.timer)
  },
  components: {
    elTooltip: Tooltip
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])

  },
  methods: {
    async getEnergy() {
      await http(api.EnergyProjectEnergyType, {projectId: this.getStationCode}).then((res) => {
        if (res) {
          this.energyType = res[0]?.energyType
          this.energyTypeList = res
          if (this.energyTypeList.length) {
            this.getEnergyData()
            this.timer = setInterval(() => {
              this.getEnergyData()
            }, 300000)
          }
        }

      })
    },
    proportion(item) {
      if (!item?.rate) {
        return 0
      } else {
        return parseInt((item?.rate / 100 > 1 ? 1 : item?.rate / 100) * 53) > 0 ? parseInt((item?.rate / 100 > 1 ? 1 : item?.rate / 100) * 53) : 0
      }
    },
    getEnergyData() {
      this.dataLists = []
      let params = {
        projectId: this.getStationCode,
        domainCategory: this.nodeAct,
        energyType: this.energyType
      }
      http(api.queryEnergyManagement, params).then((res) => {
        this.$nextTick(() => {
          this.dataLists = res
        })

      })
    },
    clickEnergy(item) {
      this.energyType = item?.energyType
      this.getEnergyData()
    },
    clickNode(type) {
      this.xList = []
      this.yList = []
      this.$nextTick(() => {
        this.nodeAct = type
        this.getEnergyData()
      })

    },
    clickRoute() {
      this.$emit("clickRout", "/energy/analysis/trends")
    }
  }
}
</script>
<style lang="less" scoped>
.screenBox {
  width: 100%;
  height: calc(100% - 80px);
  background: url('../../../assets/dark/center/screenBox.png') no-repeat;
  background-size: 100% 100%;
  padding: 35px 45px;
  .tops {
    width: 100%;
    height: 160px;
    display: flex;
    justify-content: space-between;
    position: relative;
    .t-left {
      margin-top: 40px;
      cursor: pointer;
      .titles {
        width: 280px;
        height: 60px;
        line-height: 60px;
        background: url(../../../assets//dark/center/titleBg.png) no-repeat;
        background-size: 100% 100%;
        font-size: 32px;
        color: #fff;
        img {
          width: 50px;
          height: 50px;
          vertical-align: middle;
          margin-left: -10px;
        }
      }
      .eng {
        font-size: 12px;
        color: var(--fontColorSecondary);
        margin: 25px 0 0 35px;
      }
    }
    .t-right {
      width: 150px;
      height: 150px;
      position: absolute;
      right: 0;
    }
  }
  .segmentate {
    width: 100%;
    height: 5px;
  }
  .selects {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    .sel-left {
      display: flex;
      .node {
        width: 98px;
        height: 43px;
        line-height: 43px;
        text-align: center;
        font-size: 16px;
        color: var(--fontColorSecondary);
        margin-right: 16px;
        cursor: pointer;
      }
      .act {
        color: #fff;
        background: url('../../../assets/dark/center/btnbg.png') no-repeat;
        background-size: 100% 100%;
      }
    }
    .sel-right {
      display: flex;
      line-height: 43px;
      .energy {
        margin-left: 16px;
        height: 20px;
        margin-top: 20px;
      }
      .act {
        color: #00d8c3;
        border-bottom: 2px solid #00d8c3;
      }
      /deep/.el-button {
        padding: 0 !important;
        padding-bottom: 12px !important;
        border-radius: 0 !important;
      }
    }
  }
  .energyCont {
    width: 100%;
    margin-top: 40px;
    .nav {
      .nav-top {
        display: flex;
        justify-content: space-between;
        .number {
          color: #fff;
        }
      }
      .bot {
        width: 100%;
        height: 15px;
        margin: 16px 0;
        display: flex;
        overflow: hidden;
        span {
          display: inline-block;
          margin-right: 3px;
          width: 4px;
          height: 15px;
          background: var(--fontColorSecondary);
          transform: rotate(8deg);
          transform-origin: top right;
        }
        .standard {
          background: #00d8c3;
        }
      }
    }

    .mvCabintleChart {
      width: 370px;
      height: 450px;
    }
  }
  .nodate {
    text-align: center;
    line-height: 300px;
  }
}
.tooltipZindex {
  z-index: 10000 !important;
}
</style>
