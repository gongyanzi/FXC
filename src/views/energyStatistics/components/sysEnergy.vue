<template>
  <div class="sysEnergy" :class="{download: downImg}">
    <title-card :titles="'综合能耗'" :propmptS="true" @mouseShow="mouseShow" @onDownload="onDownload" ref="titleCard">
      <template slot="amplify">
        <div v-loading="loading">
          <div class="energyCont" ref="suibiandeqiming" id="downloadCanvasImg" v-if="dataListLeft.length">
            <div class="navNew" v-for="(item,index) in dataListLeft" :key="index"
                :style="{width: dataListLeft.length == 1 ? '100%' : 'calc(50% - 5px)',
            height: dataListLeft.length < 3 ? '265px' : '127px'}">
              <div class="navNewContent">
                <div class="navTop">
                  <div class="navTopLeft">
                    <el-progress type="circle" :width="64" :stroke-width="4"
                                :percentage="item.DiscountedCoalTotalUsageOccupancy" :format="format"
                                :color="index == 0 ? '#00EEE3' : index == 1 ? 'rgb(0,170,255)' : index == 2 ?
                  'rgb(255,187,51)' : 'rgb(102,128,255)'" :define-back-color="progressBackground">
                    </el-progress>
                    <div class="navTopLeftContent">
                      <svg-icon :icon-class="item?.icon" class-name="enIcon"/>
                      <div class="navTopLeftText">{{ item.DiscountedCoalTotalUsageOccupancy }}%</div>
                    </div>
                  </div>
                  <div class="navTopRight">
                    <div class="navTopRightTitle">{{ item.name }}</div>
                    <div class="navTopRightText">{{ $formatUiValue(item.EnergyTotalUsage) }}<span
                        class="navTopRightUnit">{{ item.EnergyTotalUsageUnit }}</span></div>
                  </div>
                </div>
                <div class="navBot" :style="{ borderTopColor: index == 0 ? 'rgba(0, 216, 195, 0.1)' :
              index == 1 ? 'rgba(0,170,255,0.1)' : index == 2 ? 'rgba(255,187,51,0.1)' : 'rgba(102,128,255,0.1)' }">
                  <div class="navBotText">{{ index < 2 ? "用" : '' }}{{ item.name }}折标煤</div>
                  <div class="navBotUnit">
                    {{ $formatUiValue(item.DiscountedCoalTotalUsage) }} {{ item.DiscountedCoalTotalUsageUnit }}
                  </div>
                </div>
              </div>
              <img class="navNewBack" :src="$loadImg('/monitor/monitor' + (index + 1) + '.png')"/>
            </div>
          </div>
          <div class="nodata" v-else>
            暂无数据
          </div>
        </div>
      </template>
    </title-card>
    <div class="reference" :class="{'show' : refShow } ">
      <div class="tTit">能源折标煤系数参考值</div>
      <el-table :data="referenceList" style="width: 100%" class="fixed-height">
        <el-table-column label="序号" prop="index" width="50"></el-table-column>
        <el-table-column label="能源名称" prop="Name"></el-table-column>
        <el-table-column label="计量单位" prop="unit"></el-table-column>
        <el-table-column label="等价折标系数(吨标煤)" prop="referen" min-width="100px"></el-table-column>
      </el-table>
    </div>

  </div>
</template>
<script>
import {Progress, Table, TableColumn} from "element-ui"
import titleCard from "./energyCard.vue"
import {mapGetters} from "vuex"
import {screenshotDomToPng} from "utils/exports"

export default {
  props: {
    comprehensiveEnergyUsage: {},
    timeData: [],
    energyList: {
      type: Array,
      default: () => []
    },
    loading: {type: Boolean, default: false}
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"]),
    progressBackground() {
      // eslint-disable-next-line no-unused-vars
      const theme = this.getTheme // 监听theme变化
      return document.documentElement.style.getPropertyValue("--topologyBorder")
    }
  },
  data() {
    return {
      refShow: false,
      downImg: false,
      dataListLeft: [],
      referenceList: [
        {
          index: "1",
          Name: "电力",
          unit: "万千瓦时",
          referen: "1.2290"
        },
        {
          index: "2",
          Name: "天然气",
          unit: "万立方米",
          referen: "13.30000"
        },
        {
          index: "3",
          Name: "水",
          unit: "吨",
          referen: "0.0857"
        },
        {
          index: "4",
          Name: "蒸汽",
          unit: "吨",
          referen: "0.1286"
        }
      ],
      nameList: [
        "EnergyTotalUsage",
        "EnergyTotalUsageUnit",
        "DiscountedCoalTotalUsage",
        "DiscountedCoalTotalUsageUnit",
        "DiscountedCoalTotalUsageOccupancy"
      ]
    }
  },
  watch: {
    comprehensiveEnergyUsage: {
      deep: true,
      handler() {
        this.dataListLeft = JSON.parse(JSON.stringify(this.energyList))
        this.energyList.forEach((v, i) => {
          let keys = this.energyList[i].key
          this.nameList.forEach(j => {
            this.dataListLeft[i][j] = this.comprehensiveEnergyUsage[keys + j]
          })
          this.dataListLeft[i].icon = "energySys" + this.energyList[i].icon.slice(-1)
        })
      }
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    titleCard,
    elProgress: Progress
  },
  methods: {
    format() {
      return ""
    },
    mouseShow(a) {
      this.refShow = a
    },
    onDownload() {
      let times = typeof this.timeData === "string" ? this.timeData : this.timeData?.[0] + "-" + this.timeData?.[1]
      let title = times + this.getStationInfo.projectName + "综合能耗图表.png"
      this.downImg = true
      let a = document.getElementById("downloadCanvasImg")
      screenshotDomToPng(a, title, {scale: 1.5})
    }
  }
}
</script>
<style lang="less" scoped>
.sysEnergy {
  width: 440px;
  border-radius: 8px;
  padding: 16px;
  position: relative;
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  height: 100%;

  .reference {
    display: none;
    width: 538px;
    position: absolute;
    padding: 16px;
    right: -500px;
    z-index: 999;
    top: 70px;
    border-radius: 8px;
    background: var(--background1stLvContainer);
    // border: 1px solid var(--border);
    // box-shadow: 1px 1px 1px 1px var(--boxShadow);
    box-shadow: 0 2px 12px 0 var(--boxShadow);

    .tTit {
      font-size: 18px;
      line-height: 18px;
      font-weight: bold;
      color: var(--fontColorTitle);
      margin-bottom: 16px;
    }

    /deep/ th.el-table__cell {
      height: 48px;
      line-height: 48px;
    }
  }

  .show {
    display: inline-block;
  }
}

.energyCont {
  // height: 274px;
  background: var(--background1stLvContainer);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  overflow: hidden;

  .navNew {
    position: relative;

    .navNewContent {
      display: flex;
      flex-direction: column;
      color: var(--fontColorTitle);
      font-size: 14px;
      overflow: hidden;
      position: absolute;
      width: 100%;
      height: 100%;
      z-index: 2;
      padding: 0 10px;
      font-size: 14px;

      .navTop {
        width: 100%;
        flex: 2.3;
        display: flex;
        align-items: center;

        .navTopLeft {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          position: relative;

          /deep/ .el-progress--circle {
            width: 64px;
            height: 64px;
          }

          .navTopLeftContent {
            width: 56px;
            height: 56px;
            position: absolute;
            border-radius: 50%;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 3;

            .enIcon {
              width: 16px;
              height: 16px;
            }

            .navTopLeftText {
              color: var(--fontColorTitle);
            }
          }


        }

        .navTopRight {
          flex: 1;
          display: flex;
          flex-direction: column;

          .navTopRightTitle {
            color: var(--fontColorRegular);
            margin-bottom: 8px;
          }

          .navTopRightText {
            font-size: 18px;
            color: var(--fontColorTitle);
            font-weight: bold;

            .navTopRightUnit {
              font-size: 12px;
            }
          }
        }
      }

      .navBot {
        width: 100%;
        flex: 1;
        display: flex;
        align-items: center;
        border-top: 1px solid;

        .navBotText {
          color: var(--fontColorRegular);
          margin-right: 24px;
        }

        .navBotUnit {
          color: var(--fontColorTitle);
        }
      }
    }

    .navNewBack {
      position: absolute;
      width: 100%;
      height: 100%;
      z-index: 1;
    }
  }

  .navNew:nth-child(-n + 2) {
    margin-bottom: 10px;
  }

  .nav {
    border: 1px solid var(--border);
    border-radius: 4px;
    height: 40px;
    line-height: 40px;
    display: flex;
    justify-content: space-between;
    margin-top: 16px;
    color: var(--fontColorTitle);
    font-size: 14px;
    overflow: hidden;

    .nLabel {
      display: flex;
      align-items: center;

      .enIcon {
        width: 24px;
        height: 24px;
        margin-left: 16px;
        margin-right: 4px;
      }
    }

    .nValue {
      width: 50%;
      background: var(--background2ndLvContainer);
      padding-left: 24px;
      border-left: 1px solid var(--border);
    }

    .valWei {
      font-weight: bold;
    }
  }

  .bigNav {
    height: 60px;
    line-height: 60px;
    font-size: 16px;
  }
}

.bigenergyCont {
  height: auto;
}

.nodata {
  text-align: center;
  line-height: 265px;
  color: var(--fontColorDisabled);
  font-size: 12px;
}
</style>
