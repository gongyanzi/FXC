<template>
  <base-card-layout :no-show="noShow" has-more>
    <template slot="content">
      <div v-if="noData" class="no-data">暂无数据</div>
      <div v-else class="conentZLP">
        <div class="conentZLP-left">
          <div class="title">供电端</div>
          <div class="left-bottom bottom-background">
            <div class="outputBox">
              <div class="data-itemZLP">
                <div>
                  输入端
                </div>
                <div class="data-itemZLP-top">
                  AC ~
                </div>
              </div>
              <div v-for="item in labelMapLeft" :key="item.key">
                <div class="data-itemZLPLevel">
                  <div>
                    {{ item.name }}
                  </div>
                  <div class="data-itemZLP-left">
                    {{ item.value || "--" }}
                  </div>
                </div>
              </div>
            </div>
            <div class="arrowLine">
              <!-- <img :src="$loadImg('/center/arrowIcon.svg')" /> -->
              <svg-icon icon-class="arrowIcon" class-name="arrowIcon" />
            </div>
            <div class="outputBox1">
              <div class="data-itemZLP">
                <div>
                  输出端（控母）
                </div>
                <div class="data-itemZLP-top">
                  DC -
                </div>
              </div>
              <div class="ssssss" v-for="item in labelMapCenter" :key="item.key">
                <div class="data-itemZLPLevel">
                  <div>
                    {{ item.name }}
                  </div>
                  <div class="data-itemZLP-left">
                    {{ item.value || "--" }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="conentZLP-center">
          <img :src="$loadImg('/center/zlpLine.png')" />
        </div>
        <div class="conentZLP-right">
          <div class="title">电池端</div>
          <div class="right-bottom">
            <div v-for="(item) in labelMapRight" :key="item.key" class="bottom-background">
              <div class="flexInfo">
                <div class="line">
                  <div class="images">
                    <svg-icon :icon-class="item.icon" class-name="battery" />
                    <!-- <span class="postionWarn">状态</span> -->
                  </div>
                  <div class="title">{{ item.name }}</div>
                </div>
                <div style="width: 30%;">
                  <div class="vlaueDate">{{ item.voltage || "--" }}</div>
                  <div>{{ item.voltageName }}</div>
                </div>
                <div>
                  <div class="vlaueDate">{{ item.current || "--" }}</div>
                  <div>{{ item.currentName }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </base-card-layout>
</template>

<script>
import BaseCardLayout from "./baseCardLayout"
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import bus from "../../../../components/common/bus"

const defaultDataRight = [
  {
    name: "电池组",
    icon: "zlpEleIcon1",
    currentName: "电池电流",
    voltageName: "总电池电压"
  },
  {
    name: "1#DC-DC",
    icon: "zlpEleIcon2",
    currentName: "电流",
    voltageName: "电压"
  },
  {
    name: "2#DC-DC",
    icon: "zlpEleIcon2",
    currentName: "电流",
    voltageName: "电压"
  },
  {
    name: "3#DC-DC",
    icon: "zlpEleIcon2",
    currentName: "电流",
    voltageName: "电压"
  },
  {
    name: "逆变器",
    icon: "zlpEleIcon3",
    currentName: "逆变器电流",
    voltageName: "逆变器电压"
  }
]
export default {
  name: "zlpgElectricalLeft",
  components: {
    BaseCardLayout
  },
  inject: ["domain"],
  data() {
    return {
      labelMapLeft: [],
      labelMapCenter: [],
      labelMapRight: [],
      unit: "",
      workstatus: {},
      noShow: true,
      gridHeight: 700
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    noData() {
      return isEmpty(this.labelMapLeft && this.labelMapCenter && this.labelMapRight)
    }
  },
  mounted() {
    bus.$on("refreshRealTime", this.refresh)
    this.loadChartData()
  },
  beforeDestroy() {
    bus.$off("refreshRealTime")
  },
  methods: {
    loadDataItemIcon(item) {
      const imgName = item
      return this.$loadImg(imgName)
    },
    refresh() {
      this.loadChartData()
    },
    loadChartData() {
      http(api.queryGZDWDcScreenElectricalParameters, {
        sn: this.domain.breakerCode
        // domainCode: this.domain.code,
        // stationCode: this.getStationCode
      }).then(res => {
        this.labelMapRight = defaultDataRight.map(item1 => {
          const item2 = res.batteryEnd.find(item2 => item2.name === item1.name)
          return item2 ? {...item1, ...item2} : item1
        })
        this.labelMapLeft = res.powerSupply.inputs
        this.labelMapCenter = res.powerSupply.output
      })
    }
  },
  watch: {}
}
</script>

<style lang="less" scoped>
.conentZLP {
  display: flex;
  text-align: center;
  height: 100%;

  .title {
    margin-bottom: 10px;
    font-size: 16px;
    font-size: 16px;
    font-family: PingFangSC, PingFang SC;
    font-weight: 600;
    color: var(--fontColorTitle);
  }

  .bottom-background {
    border-radius: 5px;
    border: 1px solid var(--border);
  }

  .conentZLP-left {
    width: 43%;
    height: 100%;
    margin: auto 0;

    .left-bottom {
      height: calc(100% - 40px);
      display: flex;
      padding: 20px;

    }

  }

  .conentZLP-center {
    width: 20%;
    padding-top: 26px;
    display: flex;
    align-items: center;

    img {
      height: 84%;
      width: 100%;
    }
  }

  .conentZLP-right {
    width: 37%;

    .right-bottom {
      height: calc(100% - 40px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .bottom-background {
        // height: 30%;
        height: 56px;
        padding: 8px 15px;
        text-align: left;
        background: var(--background2ndLvContainer);

        .title {
          margin-bottom: 5px;
          color: var(--themeColor);
          font-weight: bold;
          font-size: 14px;
        }
      }
    }
  }

}

.no-data {
  color: #a5a7aa;
  font-size: 14px;
  line-height: 279px;
  text-align: center;
}

// .light-theme {
//   .bottom-background {
//     background: var(--background2ndLvContainer);
//   }
// }

.outputBox,
.outputBox1 {
  width: 45%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}


.data-itemZLP {
  border: 1px solid var(--border);
  text-align: center;
  margin-bottom: 20px;
  border-radius: 5px;
  line-height: 35px;
  color: var(--fontColorTitle);
  font-size: 16px;
  background: var(--background3stLvContainer);

  .data-itemZLP-top {
    border-top: 1px solid var(--border);
    color: var(--fontColorRegular);
    background: var(--background1stLvContainer);
    font-size: 14px;
  }
}

.data-itemZLPLevel {
  border: 1px solid var(--border);
  text-align: center;
  margin-bottom: 20px;
  border-radius: 5px;
  line-height: 30px;
  color: var(--fontColorTitle);
  font-size: 14px;
  display: flex;

  >div {
    width: 50%
  }

  .data-itemZLP-left {
    border-left: 1px solid var(--border);
    background: var(--background3stLvContainer);
  }
}
.outputBox1::after {
  content: "";
  height: 53px;
}

.flexInfo {
  display: flex;
  justify-content: flex-start;
  align-items: center;

  .line {
    display: flex;
    // width: 40%;
    width: 30%;
    height: 32px;
    align-items: center;
    border-right: 1px solid var(--border);
    margin-right: 30px;
  }
  .images {
    width: 32px;
    padding: 0 !important;
    position: relative;
    text-align: center;
    display: flex;
    align-items: center;
    flex-direction: column;
    margin-right: 10px;

    img {
      width: 100%;
    }
    .battery{
      width: 100%;
      height: 40px;
    }

    .postionWarn {
      position: absolute;
      bottom: -6px;
      background: #FF9F19;
      border-radius: 6px;
      padding: 0 2px;
      line-height: 16px;
      font-size: 12px;
      color: var(--themeColor);
      //left:10%;
    }
  }

  >div {
    // width: 40%;
    // padding-left: 15px;
    color: var(--fontColorRegular);
  }

  .vlaueDate {
    color: var(--fontColorTitle);
    font-weight: bold;
    font-size: 14px;
  }

  .outLine {
    border-left: 1px solid var(--border);
  }
}

.arrowLine {
  padding: 5% 1% 0 1% !important;
  width: 8% !important;

  .arrowIcon {
    width: 100% !important;
    height: 10px;
  }
}
</style>
