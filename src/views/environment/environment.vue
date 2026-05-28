<template>
  <div class="environment-wrapper">
    <iw-tree-collapse class="env-tree">
      <env-tree ref="envTree" :domain="domain" class="tree" @changeAsset="changeAsset"/>
    </iw-tree-collapse>
    <div ref="board" class="environment-board scrollWarrp">
      <div class="board-content" v-loading="loading">
        <board-header ref="boardHeader" :asset="asset" :isShowHealthy="isShowHealthy" :is-healthy="!healthyStatus"
                      :loops="loops"
                      :is-loop-clearable="isBindCabinet" @changeLoop="changeLoop"/>

        <grid-layout v-if="layout.length" :key="domain.code" ref="gridLayout" :col-num="colNum"
                     :is-draggable="false" :is-resizable="false"
                     :layout.sync="layout" :margin="[colItemMargin, colItemMargin]" :row-height="rowHeight">
          <grid-item v-for="item in layout"
                     :key="item.i"
                     :class="[(item.data && item.data.status) &&'has-error', item.i,
                      ((activeCard.i === item.i) && isClickableCard(item.i)) &&'is-active']"
                     :h="item.h"
                     :i="item.i"
                     :static="true"
                     :w="item.w"
                     :x="item.x"
                     :y="item.y"
                     drag-ignore-from="a, button, .el-dropdown"
                     @container-resized="containerResized">
            <div :class="{'clickable':isClickableCard(item.i)}" class="grid-item-content"
                 @click="changeActiveCard(item)">
              <component v-bind:is="componentMap[item.i].component" v-if="componentMap[item.i]" ref="cards"
                         :active-card="activeCard.data || {}" :asset="isLoop ?loop: asset" :data="item.data"
                         :domain="domain"
                         :loop="loop"
                         :size="itemsSize[item.i] || {width: 100, height: 100}" :time="time"/>
            </div>
          </grid-item>
        </grid-layout>
        <div class="nomenu" v-if="!isShowHealthy">暂无数据</div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import http from "http"
import {find, get, includes, invoke, isEmpty, keys, toNumber, values} from "lodash"
import {GridItem, GridLayout} from "vue-grid-layout"
import {mapGetters, mapMutations} from "vuex"
import {formatDate} from "../../utils"
import {isCabinet, isLoop, isTransformer, isRoom} from "../../utils/breakers"
import AccessCard from "./components/accessCard"
import BoardHeader from "./components/boardHeader"
import BusbarCard from "./components/busbarCard"
import DetailChartCard from "./components/detailChartCard"
import EnvTree from "./components/envTree"
import NormalCard from "./components/normalCard"
import ThreePhaseCard from "./components/threePhaseCard"
import {CARD_IDS, CARDS_MAP} from "./utils/layouts"

export default {
  name: "environment",
  components: {
    EnvTree,
    GridItem,
    GridLayout,
    NormalCard,
    BusbarCard,
    DetailChartCard,
    ThreePhaseCard,
    AccessCard,
    BoardHeader,
    IwTreeCollapse
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isRoomOrCabinet() {
      return isCabinet(this.asset.domainType) || isRoom(this.asset.domainType)
    },
    isTransformer() {
      return isTransformer(this.asset.domainType)
    },
    isShowHealthy() {
      return Object.keys(this.cardDataMap).length > 0
    },
    isEnvHealthy() {
      return !find(values(this.cardDataMap), "status")
    },
    isLoop() {
      return isCabinet(this.asset.domainType) && !!get(this.loop, "domainCode")
    }
  },
  data() {
    return {
      domain: {
        code: "",
        type: ""
      },
      layout: [],
      asset: {},
      colNum: 7,
      colItemMargin: 16,
      itemsSize: {},
      componentMap: CARDS_MAP,
      rowHeight: 0,
      topRowH: 6,
      loopTopRowH: 5,
      transTopRowH: 3,
      bottomRowH: 8.5,
      activeCard: {},
      itemMinWidth: 200,
      boardHeight: 0,
      cardDataMap: {},
      healthyStatus: null,
      cardKeys: "",
      time: "",
      busCardW: 2,
      loop: {},
      loops: [],
      timer: undefined,
      isBindCabinet: false,
      lastSize: null,
      loading: false
    }
  },
  mounted() {
    this.boardHeight = this.$refs.board.offsetHeight
    this.domain.code = this.$route.query.domainCode || "-1"
    window.onresize = () => {
      this.boardHeight = this.$refs.board.offsetHeight
      this.initRowHeight()
    }
  },
  beforeDestroy() {
    this.clearTimer()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    changeActiveCard(card) {
      if (this.isClickableCard(card.i)) {
        this.activeCard = card
        this.$refs.envTree.refreshRoomList()
      }
    },
    isClickableCard(cardId) {
      return CARDS_MAP[cardId] &&
        ["BusbarCard", "NormalCard", "TemperatureCard", "AccessCard"].includes(CARDS_MAP[cardId].component)
    },
    initRowHeight() {
      const topRowH = this.isLoop ? this.loopTopRowH : (this.isRoomOrCabinet ? this.topRowH : this.transTopRowH)
      const rowH = topRowH + this.bottomRowH
      const gridHeight = this.boardHeight - 20 - 8
      this.rowHeight = Math.floor((gridHeight - this.colItemMargin * (rowH + 2)) / rowH)
    },
    changeLoop(loop) {
      this.loop = loop || {}
      this.activeCard = {}
      if (isCabinet(this.asset.domainType)) {
        this.updateLayouts()
        this.startTimer()
      }
    },
    containerResized(i, newH, newW, newHPx, newWPx) {
      this.$set(this.itemsSize, i, {w: newW, h: newH, width: toNumber(newWPx), height: toNumber(newHPx)})
    },
    changeAsset(asset) {
      this.clearTimer()
      if (!asset) {
        this.layout = []
        this.asset = {}
        this.cardDataMap = {}
        return
      }
      if (asset.disabled) {
        return
      }
      this.layout = []
      this.asset = asset
      this.loop = {}
      this.activeCard = {}
      this.updateLayouts()
      this.startTimer()
      if (asset.domainCode !== this.domain.code) {
        const query = {domainCode: asset.domainCode}
        this.$router.replace({path: "/monitor/ele/environment", query})
      }
    },
    rebuild(res) {
      const nameMap = {
        "温度": {cardName: "temperature"},
        "湿度": {cardName: "humidity"},
        "烟雾": {cardName: "smoke"},
        "水浸": {cardName: "water"},
        "粉尘": {cardName: "dust"},
        "门禁": {cardName: "access"}
      }
      const resultMap = {}

      res.commonSensor?.forEach(item => {
        resultMap[nameMap[item.sensorTypeName].cardName] = item
      })
      if(res.dustSensor){
        resultMap[nameMap[res.dustSensor.sensorTypeName].cardName] = res.dustSensor
      }

      if (res.doorSensor) {
        resultMap.access = res.doorSensor
      }
      // resultMap.access = {
      //   "sensorType": "04",
      //   "sensorTypeName": "门禁",
      //   "refKey": "门禁",
      //   "refValue": null,
      //   "status": 0,
      //   "doorSensors": [
      //     {
      //       "breakerName": "1#门禁",
      //       "value": "1"
      //     },
      //     {
      //       "breakerName": "2#门禁",
      //       "value": "0"
      //     },
      //     {
      //       "breakerName": "1#门禁",
      //       "value": "1"
      //     }
      //   ]
      // }
      
      
      return resultMap
    },
    updateLayouts() {
      this.loading = true
      this.cancelRequest(api.getEnvMonitorFindSensorCards.url)
      const domainCode = this.isLoop ? this.loop.domainCode : this.asset.domainCode
      http(api.getEnvMonitorFindSensorCards, {domainCode})
        .then(res => {
          this.healthyStatus = res.status
          res = this.rebuild(res)
          
          this.cardDataMap = res
          if (isCabinet(this.asset.domainType) && !this.isLoop) {
            if (isEmpty(res) && this.loops.length) {
              this.$refs.boardHeader.selectFirstLoop()
            }
            if (!isEmpty(res)) {
              this.isBindCabinet = true
            }
          }
        })
        .catch(() => this.cardDataMap = {})
        .finally(() => {
          console.log(this.cardDataMap, "-0-")
          this.cardKeys = keys(this.cardDataMap)
          this.time = formatDate(new Date(), "yyyy-MM-dd hh:mm:ss")
          this.layout = this.formatLayouts(this.cardKeys, this.cardDataMap)
          if (isEmpty(this.activeCard)) {
            this.activeCard = this.layout[0] || {}
          }
          this.loading = false
        })
    },
    formatLayouts(cardKeys, cardMap) {
      if (isEmpty(cardKeys)) {
        return []
      }
      this.initRowHeight()
      console.log(this.isLoop, this.isRoomOrCabinet, this.isTransformer)
      if (this.isLoop) {
        return this.formatLoopOrTransformerCards(cardKeys, cardMap, this.loopTopRowH)
      } else if (this.isRoomOrCabinet) {
        return this.formatRoomAndCabinetCards(cardKeys, cardMap)
      } else if (this.isTransformer) {
        return this.formatLoopOrTransformerCards(cardKeys, cardMap, this.transTopRowH)
      }
      return []
    },
    formatLoopOrTransformerCards(cardKeys, cardMap, topRowH) {
      return [
        this.getGridItem(cardKeys[0], 0, 0, this.colNum, topRowH, {
          id: cardKeys[0], ...cardMap[cardKeys[0]],
          refUnit: "℃"
        }),
        this.getGridItem(CARD_IDS.CHART_DETAIL, 0, topRowH, this.colNum, this.bottomRowH)
      ]
    },
    formatRoomAndCabinetCards(cardKeys, cardMap) {
      const layouts = []
      const busCards = []
      cardKeys?.forEach((cardKey, index) => {
        const data = {id: cardKey, ...cardMap[cardKey], icon: CARDS_MAP[cardKey].icon}
        if (!this.isBusCard(cardKey)) {
          layouts.push(this.getGridItem(cardKey, index, 0, cardKey == "access" ? 2 : 1, this.topRowH, data))
        } else {
          busCards.push({i: cardKey, data: {...cardMap[cardKey], id: cardKey}})
        }
      })
      const detailCardW = busCards.length &&
        ((this.busCardW + layouts.length) > this.colNum) ?
        this.colNum - this.busCardW : this.colNum
      if (busCards.length) {
        layouts.push(...this.formatBusCardsLayout(busCards, layouts.length))
      }
      layouts.push(this.getGridItem(CARD_IDS.CHART_DETAIL, 0, this.topRowH, detailCardW, this.bottomRowH))
      return layouts
    },
    formatBusCardsLayout(busCards, normalCardsNum) {
      const [card1, card2] = busCards
      let cardX = normalCardsNum < 4 ? normalCardsNum : this.colNum - this.busCardW
      const cardY = normalCardsNum <= cardX ? 0 : this.topRowH
      if (busCards.length === 1) {
        return [this.getGridItem(card1.i, cardX, cardY, this.busCardW, this.bottomRowH, card1.data)]
      } else {
        return [this.getGridItem(card1.i, cardX, cardY, this.busCardW, this.bottomRowH / 2, card1.data),
          this.getGridItem(card2.i, cardX, cardY + this.bottomRowH / 2, this.busCardW, this.bottomRowH / 2, card2.data)]
      }
    },
    getGridItem(i, x, y, w, h, data) {
      return {i, x, y, w, h, data}
    },
    isBusCard(cardId) {
      return cardId === CARD_IDS.BUSBAR_VIBRATE || cardId === CARD_IDS.BUSBAR_TEMP
    },
    startTimer() {
      this.clearTimer()
      this.timer = setInterval(() => {
        this.updateLayouts()
        this.$refs.cards?.forEach(card => invoke(card, "refresh"))
      }, 60000)
    },
    clearTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    }
  },
  watch: {
    "$route.query.domainCode"() {
      if (includes(this.$route.path, "environment")) {
        this.domain.code = this.$route.query.domainCode
        this.layout = []
        this.isBindCabinet = false
        // this.startTimer()
        // this.updateLayouts()
      }
    },
    asset() {
      if (isCabinet(this.asset.domainType)) {
        this.loops = (this.asset.children || []).filter(kid => isLoop(kid.domainType))
      } else {
        this.loops = []
      }
    }
  }
}
</script>

<style lang="less" scoped>
.environment-wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  overflow: hidden;
}

/deep/ .assets-tree-wrapper {
  overflow: hidden;
}

.env-tree {
  width: 340px;
  box-sizing: border-box;
  height: 100%;
  flex-shrink: 0;
  margin-right: 8px;

  .tree {
    border-right: 1px solid var(--border);
    height: 100%;
    margin: 0;
  }
}

.environment-board {
  width: 100%;
  height: calc(100% - 32px);
  padding-top: 16px;
  overflow: auto;
  background: var(--background1stLvContainer);
  margin: 16px 16px 16px 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.board-content {
  flex-direction: column;
  display: flex;
  height: auto;
  min-height: 100%;
}

.grid-wrapper {
  flex: 1;
}

.dark-theme {
  .vue-grid-item {
    border-color: #1F2C33;
  }
}

.light-theme {
  .vue-grid-item {
    border-color: #E3E9EE;
  }
}

.vue-grid-item {
  border-radius: 10px;
  border: 2px solid;
  -webkit-animation: errorCardAnim 0s; /* Chrome, Safari, Opera */
  animation: errorCardAnim 0s;
  background-image: linear-gradient(to bottom, var(--themeColorAlpha10Per), transparent, transparent);

  &.has-error {
    background-image: linear-gradient(to bottom, var(--warnAlpha20Per), transparent, transparent);
  }

  &.chartDetail {
    background-image: none;
  }

  &.has-error:not(.is-active) {
    border-color: rgba(243, 168, 82, 0.32);
    -webkit-animation: errorCardAnim 1s infinite; /* Chrome, Safari, Opera */
    animation: errorCardAnim 1s infinite;
  }

  &.has-error.is-active {
    border-color: rgba(243, 168, 82, 1);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
    -webkit-animation: activeErrorCardAnim 1s infinite; /* Chrome, Safari, Opera */
    animation: activeErrorCardAnim 1s infinite;
  }

  &.is-active {
    box-shadow: 0px 20px 40px 0px rgba(0, 22, 26, 0.1);
    border-color: var(--themeColor);
  }
}

.grid-item-content {
  width: 100%;
  height: 100%;

  &.clickable {
    cursor: pointer;
  }

  > div {
    width: 100%;
    height: 100%;
  }
}

/* Chrome, Safari, Opera */
@-webkit-keyframes errorCardAnim {
  from {
    border-color: rgba(229, 234, 239, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 0.32);
  }
}

/* Standard syntax */
@keyframes errorCardAnim {
  from {
    border-color: rgba(229, 234, 239, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 0.5);
  }
}

/* Chrome, Safari, Opera */
@-webkit-keyframes activeErrorCardAnim {
  from {
    border-color: rgba(243, 168, 82, 0.32);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 1);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
  }
}

/* Standard syntax */
@keyframes activeErrorCardAnim {
  from {
    border-color: rgba(243, 168, 82, 0.32);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0);
  }
  to {
    border-color: rgba(243, 168, 82, 1);
    box-shadow: 0 23px 55px 0 rgba(243, 168, 82, 0.19);
  }
}

.nomenu {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 18px;
  flex: 1;
  background: var(--background1stLvContainer);
}
</style>
