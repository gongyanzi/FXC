<template>
  <div class="container2 contentCenter">
    <TopHeader class="top" :getAccountNameCn='getAccountNameCn' :user='user' falg='yes'></TopHeader>
    <img :src="$loadImg('/center/bottomBgCenter.png')" class="bottom-bg"/>
    <div class="main" v-if="hasMap">
      <span class="data-sources">地图数据来源：阿里云</span>
      <div class="main-center">
        <div class="ml-top newbox " style="overflow:hidden">
          <maps :stationMapList="stationMapList" ref="map"/>
        </div>
      </div>
    </div>

    <template v-for="card in cardShowList">
      <component v-bind:is="card.component" :id="card.id" :key="card.id"
                 :class="'absolut' +card.cardSort"
                 :energy-types="consumerTypes" :position="card.cardSort" class="boxs"
                 @showMore="dialogShow"/>

    </template>

    <el-dialog :visible.sync="dialogFormVisible" class="dialogSheng" width="500px"
               :close-on-press-escape="false" :close-on-click-modal="false">
      <div class="radioBox" id="login">
        <el-input class="login_input" placeholder="输入项目名称" v-model="keywords">
          <template slot="append">
            <div> 查询</div>
          </template>
        </el-input>
        <div class="listModal">
          <p>项目列表</p>
          <ul class="seamless-warps scrollCenter" v-if="dialogProjects?.length">
            <li v-for="(item, i) in dialogProjects" @click="handleDialogProjectClick(item)" :key="i">
              <span class="listicon"
                    :class="[getListItemType(item)]">{{ item[listCountTypeMap[modalType]] }}</span>
              <span class="project-name">{{ item.projectName }}</span>
            </li>
          </ul>
          <span v-else class="nodata">暂无数据</span>
        </div>
      </div>

    </el-dialog>
  </div>
</template>
<script>
import {Dialog} from "element-ui"
import {filter, find, includes, map, orderBy, trim} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import list from "./common/list"
import listStatus from "./common/listStatus" //
import maps from "./common/map"
import TopHeader from "./common/top"
import SitesTopElectric from "./common/sitesTopElePrice"
import SitesTopPower from "./common/sitesTopPower"
import TotalEnergy from "./common/totalEnergy"
import TotalPrice from "./common/totalPrice"
import bus from "../../components/common/bus"
import CenterEnergyCompare from "./common/centerEnergyCompare"
import BreakerTrends from "./common/breakerTrends"
import EnergyCurve from "./common/energyCurve"
import BreakerStatistics from "./common/breakerStatistics"
import CenterEnergyPredict from "./common/centerEnergyPredict"
import BottomStatusCard from "./common/bottomStatusCard"
import TotalCarbonEmission from "./common/totalCarbonEmission"
import TotalPvEmissionReduction from "./common/totalPvEmissionReduction"
import ProjectOrderRanking from "./common/projectOrderRanking"
import EnergyBenefits from "./common/energyBenefits"
import PhcEleRank from "view/center/common/phcEleRank.vue"
import EmissionReductionRank from "view/center/common/emissionReductionRank.vue"
import {changeTheme} from "@/theme/handler/theme"
import routerMenu from "view/center/js/routerMenu"
import http from "http"
import api from "api"
import {trackCardsUse} from "@/service/userTrackingService"
import {TrackEvent} from "utils/eventTrack"

export default {
  mixins: [routerMenu],
  components: {
    TopHeader,
    maps,
    elDialog: Dialog,
    list,
    listStatus,
    SitesTopElectric,
    SitesTopPower,
    TotalEnergy,
    TotalPrice,
    EnergyCurve,
    CenterEnergyCompare,
    BreakerTrends,
    BreakerStatistics,
    CenterEnergyPredict,
    BottomStatusCard,
    TotalCarbonEmission,
    TotalPvEmissionReduction,
    ProjectOrderRanking,
    EnergyBenefits,
    PhcEleRank,
    EmissionReductionRank
  },
  data() {
    return {
      keywords: "",
      dialogFormVisible: false,
      stationPop: {},
      overSize: "1",
      stationEnergy: {},
      obj: {},
      CustomizeTopList: [],
      user: {},
      modalType: "",
      timerPer5Min: null,
      timerPer15Min: null,
      consumerTypes: [],
      cards: {
        "jt_zx5tgz": "list",
        "jt_zx5tyj": "list",
        "jt_zx5tgd": "list",
        "jt_sbqs": "BreakerTrends",
        "jt_sbtj": "BreakerStatistics",
        "jt_sbzt": "listStatus",
        "jt_nhyc": "CenterEnergyPredict",
        "jt_nhthb": "CenterEnergyCompare",
        "jt_nhqx": "EnergyCurve",
        "jt_fyphb": "SitesTopElectric",
        "jt_ynphb": "SitesTopPower",
        "jt_byzdf": "TotalPrice",
        "jt_byznh": "TotalEnergy",
        "jt_tpf": "TotalCarbonEmission",
        "jt_gfjpzl": "TotalPvEmissionReduction",
        "jt_xmgdtj": "ProjectOrderRanking",
        "jt_jnsy": "EnergyBenefits",
        "jt_dbywxx": "BottomStatusCard",
        "jt_gffdlph": "PhcEleRank",
        "jt_jpph": "EmissionReductionRank"
      },
      cardShowList: [],
      listCountTypeMap: {
        jt_zx5tgz: "faultRecordNum",
        jt_zx5tyj: "warningRecordNum",
        jt_lx: "offLineNum",
        jt_zx5tgd: "oamWorkRecordNum"
      },
      listCountRouterMap: {
        jt_zx5tgz: {path: "/faultMag", query: {activeName: 0}},
        jt_zx5tyj: {path: "/faultMag", query: {activeName: 1}},
        jt_lx: {path: "/faultMag/offLineMag"},
        jt_zx5tgd: {path: "/repairMag/repairList"},
        history: {path: "/eventMag"}
      },
      stationMapList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn", "getStations", "getCustomizeTopList", "getSoundSwitch"]),
    ...mapGetters("theme", ["getThemeColor", "getNavBg", "getTheme"]),
    dialogProjects() {
      const searchVal = trim(this.keywords)
      const sortKey = this.listCountTypeMap[this.modalType]
      const list = this.stationMapList
      return orderBy(filter(list, (project) => {
        const hasSearchedValue = includes(project?.projectName, searchVal)
        return sortKey ? hasSearchedValue && project?.[sortKey] > 0 : hasSearchedValue
      }), [sortKey], ["desc"])
    },
    hasMap() {
      return !!find(this.getCustomizeTopList, ["cardCode", "jt_jtzjdt"])
    }
  },
  created() {
    changeTheme(this.getTheme, this.getThemeColor, this.getNavBg)
    this.initCardList(this.getAccountNameCn, 1)
  },
  mounted() {
    this.cardsEnergyType()
    this.loadProjects()
    this.setIntervalTask()
    window.addEventListener("resize", this.adder, true)
    document.addEventListener("visibilitychange", this.handleWindowVisibleChange)
    // this.websocket();
  },
  beforeDestroy() {
    this.clearIntervalTask()
    window.removeEventListener("resize", this.adder, true)
    document.removeEventListener("visibilitychange", this.handleWindowVisibleChange)
  },
  methods: {
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setStations"]),
    ...mapMutations("login", ["setCustomizeTopList"]),
    handleWindowVisibleChange() {
      if (document.visibilityState === "visible") {
        setTimeout(this.$refs.map.drawMap, 10)
      } else {
        this.$refs.map.clearMap()
      }
    },
    handleDialogProjectClick(project) {
      const url = this.listCountRouterMap[this.modalType]
      if (url) {
        this.goJump(project, url)
      } else {
        this.goProjectHome(project)
      }
    },
    cardsEnergyType() {
      http(api.getCenterCardEnergyTypes)
        .then((res) => {
          this.consumerTypes = map(res, item => {
            // let
            return {value: item.energyType, name: item.energyName, energyId: item.energyId, disabled: item.energyFlag}
          })
        })
    },
    getListItemType(item) {
      if (item[this.listCountTypeMap[this.modalType]] > 0) {
        if (this.listCountTypeMap[this.modalType] === "faultRecordNum") {
          return "red"
        } else if (this.listCountTypeMap[this.modalType] === "warningRecordNum") {
          return "yellow"
        } else if (this.listCountTypeMap[this.modalType] === "offLineNum") {
          return "grey"
        } else if (this.listCountTypeMap[this.modalType] === "oamWorkRecordNum") {
          return "green"
        }
      } else if (item[this.listCountTypeMap[this.modalType]] === 0) {
        return "green"
      }
    },
    initCardList(res, type) {
      const {userId, customId} = res
      http(api.cardList, {userId, customId, type: type}).then((res) => {
        if(res){
          this.setCustomizeTopList(res)
          this.cardShowList = res?.filter(item => item.locationType !== 3).map((item) => (
            {id: item.cardCode, component: this.cards[item.cardCode], ...item}
          ))
          trackCardsUse(res, TrackEvent.Cards_Use_Group_Home)
        }
      })
    },
    loadProjects() {
      http(api.projectMaplist).then(res => {
        this.stationMapList = res
        this.setStations(res?.map(project => ({...project, projectId: Number(project.projectId)})) || [])
      })
    },
    setIntervalTask() {
      this.timerPer5Min = setInterval(() => {
        this.loadProjects()
        bus.$emit("refreshCenterCardPer5Min")
      }, 300000)
      this.timerPer15Min = setInterval(() => bus.$emit("refreshCenterCardPer15Min"), 900000)
    },
    clearIntervalTask() {
      clearInterval(this.timerPer5Min)
      clearInterval(this.timerPer15Min)
      bus.$off("refreshCenterCardPer15Min")
      bus.$off("refreshCenterCardPer5Min")
      this.timerPer5Min = null
      this.timerPer15Min = null
    },
    adder() {
      bus.$emit("refreshCenterCardPer5Min")
      bus.$emit("refreshCenterCardPer15Min")
    },
    dialogShow(modalType) {
      this.modalType = modalType
      this.keywords = ""
      if (this.stationMapList?.length > 1) {
        this.dialogFormVisible = true
      } else {
        this.stationMapList?.[0] && this.handleDialogProjectClick(this.stationMapList[0])
      }
    }
  }
}
</script>
<style lang="less" media="screen" scoped>
@import "less/center";

.container2 {
  background: url("../../assets/white/center/BGcenter.png");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-color: #000;
  width: 100%;
  text-align: center;
  height: 100%;
  overflow: hidden;
}

.main {
  width: 100%;
  height: 100%;
  position: relative;
  text-align: center;

  .data-sources {
    position: absolute;
    //right: 25%;
    //bottom: 15%;
    left: 37%;
    bottom: 48%;
    color: rgba(135, 144, 149, 0.8);
    font-size: 12px;
  }

  .main-center {
    width: 55%;
    padding: 0px 20px 0 20px;
    height: 85%;
    margin: 0px auto 0 auto;
    text-align: center;
    background-size: 50%;
    background-position: center center;

    .ml-top {
      height: 100%;
      padding-top: -2%;
      width: 100%;
      margin: 0 auto;
      overflow: visible;
    }

    .ml-bottom {
      position: fixed;
      width: 60%;
      padding: 0 10%;
      color: #fff;
      bottom: 0px;
      left: 20%;
      height: 30%;
      font-size: 1.4rem;
      line-height: 1rem;
      background: url("../../assets/white/center/bottomBgCenter.png") no-repeat;
      background-size: 100% 30%;
      background-position: 0 100%;

      .toppad {
        margin-top: -5px;
        position: relative;
      }
    }
  }
}

.radioBox {
  text-align: left;
  padding: 0 20px;

  .listModal {
    color: #fff;
    font-size: 1.6rem;

    .nodata {
      height: 400px;
      margin-bottom: 30px;
      font-size: 16px !important;
    }

    p {
      margin: 10px 0;
    }

    ul {
      margin-bottom: 30px;
      list-style: none;
      background-size: 100% 100%;
      height: 400px;
      overflow: auto;

      li {
        //background-size: 100% 3px;
        //background-position: left bottom;
        cursor: pointer;
        display: flex;
        align-items: center;

        .project-name {
          //margin-left: 60px;
          line-height: 60px;
          height: 60px;
          width: 100%;
          display: inline-block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }
}

.fr {
  float: right;
  font-size: 1.2rem;
  color: #fff2ed;
  margin-right: 20px;
  //margin-top: 2%;
}

.flexC {
  display: flex;
  align-items: center;
}

.nodata {
  height: 80%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: rgba(255, 255, 255, 0.8);
}

.dialogSheng {
  z-index: 100000000 !important;

  .login_input {
    /deep/ .el-input__inner {
      color: #fff !important;
    }
  }
}

.bottom-bg {
  position: absolute;
  bottom: 0;
  margin: auto;
  left: 0;
  right: 0;
  width: 1162px;
}

.listicon {
  display: inline-flex;
  width: 6rem;
  height: 6rem;
  line-height: 6rem;
  text-align: center;
  font-size: 1.2rem;
  vertical-align: middle;
  align-items: center;
  justify-content: center;
  //padding-left: 2px;
  background-repeat: no-repeat;
  background-position: center;
  flex-shrink: 0;
}

.red {
  background-image: url("../../assets/white/new/modallisticon1.png");
}

.green {
  background-image: url("../../assets/white/new/modallisticon4.png");
}

.yellow {
  background-image: url("../../assets/white/new/modallisticon2.png");
}

.grey {
  background-image: url("../../assets/white/new/modallisticon3.png");
}

/deep/ .el-dialog__close:hover {
  color: var(--decideButton) !important;
}

</style>
