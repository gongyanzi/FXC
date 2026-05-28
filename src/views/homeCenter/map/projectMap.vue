<template>
  <div ref="container" :class="{ fullscreen: isFullscreen }" class="main">
    <div class="main-center">
      <div class="ml-top newbox " style="overflow:hidden">
        <div id="projectMap" ref="map"/>
      </div>
    </div>
    <div style="display:none;">
      <site-info ref="infoWindow" :site="currentMarkerData" class="info-window"
                 :contact-label="contactLabel"/>
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import SiteInfo from "./siteInfo"
import {debounce, find, isEqual} from "lodash"

export default {
  name: "projectMap",
  components: {
    SiteInfo
  },
  props: {
    selectedStoreType: String,
    roomTypes: Array,
    storeType: String
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getCustomizeStationList"]),
    ...mapGetters("fireStore", ["alarmStatics"])
  },
  data() {
    return {
      rooms: [],
      markersData: [],
      AMap: {},
      map: null,
      markerCluster: null,
      mapZoom: 5,
      isFullscreen: false,
      isShowInfoWindow: false,
      currentMarkerData: {},
      infoWindow: null,
      keepInfoWindow: false,
      contactLabel: {},
      centerMap: [],
      debouncedUpdate: null,
      markerSize: {width: 48, height: 83}
    }
  },
  mounted() {
    this.queryMapZoom()
    this.debouncedUpdate = debounce(this.loadMarkersData, 1000)
    this.queryContactPersonLabel()
    this.loadMap()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    ...mapMutations("fireStore", {resetFireStore: "resetStore"}),
    queryContactPersonLabel() {
      http(api.queryFireContactorConfig, {projectId: this.getStationCode})
        .then(res => {
          this.contactLabel = res 
        })
    },
    queryMapZoom() {
      http(api.queryProjectMapZoom, {projectId: this.getStationCode})
        .then(res => {
          this.mapZoom = res?.zoomLevel || 5
          this.map && this.map?.setZoom(this.mapZoom)
        })
    },
    updateMapZoom(zoomLevel) {
      http(api.updateProjectMapZoom, {projectId: this.getStationCode, zoomLevel})
    },
    loadRooms() {
      this.cancelRequest(api.pointListGIS?.url)
      if(this.getStationCode){
        http(api.pointListGIS, {projectId: this.getStationCode, roomType: this.selectedStoreType, queryType: this.storeType})
          .then(res => {
            if (this.map) {
              this.showMarkers(res)
            }
          })
      }
    },
    loadMap() {
      this.$loadAMap({plugins: ["AMap.GeometryUtil", "AMap.MarkerCluster"]})
        .then(AMap => {
          this.AMap = AMap
          this.initMap()
        }).catch(() => console.error("load AMap failed"))
    },
    initMap() {
      if (!this.AMap || !this.AMap.Map || this.map) {
        return
      }
      const buildingLayer = new this.AMap.Buildings({
        heightFactor: 1,
        wallColor: "#161925",
        roofColor: "#2B3241"
      })
      const {positionX, positionY} = this.getStationInfo
      let center = positionX && positionY ? [positionX, positionY] : [108.552500, 34.322700]
      this.map = new this.AMap.Map("projectMap", {
        resizeEnable: true, //是否监控地图容器尺寸变化
        rotateEnable: true,
        pitchEnable: true,
        zoom: this.mapZoom,
        pitch: 50,
        rotation: -15,
        // viewMode: '3D', //开启3D视图,默认为关闭
        center: center,
        showLabel: true,
        skyColor: "rgba(10, 17, 22, .1)",
        mapStyle: "amap://styles/blue",
        features: ["bg", "point", "road", "building"],
        layers: [this.AMap.createDefaultLayer(), buildingLayer],
        zooms: [2, 30]
      })
      this.setMapContextMenu()
    },
    showMarkers(rooms) {
      if (this.map) {
        this.showMarkerCluster(rooms)
      }
    },
    showMarkerCluster(rooms) {
      const clusterMarkerData = []
      rooms.forEach((data) => {
        const {positionX, positionY, isAbnormal} = data
        if (positionX && positionY) {
          clusterMarkerData.push({
            weight: isAbnormal ? 10 : 1,
            lnglat: [positionX, positionY],
            data
          })
        }
      })
      if (this.markerCluster) {
        this.markerCluster.setData(clusterMarkerData)
      } else {
        const markerClusterOptions = {
          gridSize: 120,
          renderClusterMarker: context => {
            const extData = context.clusterData.map(data => data.data)
            this.renderMarker(context, context.clusterData[0]?.data, extData)
          },
          renderMarker: context => {
            const markerData = context.data[0]?.data
            this.renderMarker(context, markerData, [markerData])
          }
        }
        this.markerCluster = new this.AMap.MarkerCluster(this.map, clusterMarkerData, markerClusterOptions)
      }
    },
    renderMarker(context, markerData, extData) {
      const markerClass = "map-marker " + (markerData.isAbnormal ? "error" : "")
      const roomType = find(this.roomTypes, ["domainType", markerData?.roomType])?.domainTypeName || "其他"
      const bgName = {
        "服务": "store-1",
        "零售": "store-2",
        "餐饮": "store-3",
        "住宅": "store-4",
        "其他": "store-5"
      }[roomType]
      const color = markerData?.isAbnormal ? "-red" : "-green"
      const markerBg = context.count > 1 ? require("../../../assets/dark/center/store-10.png") : require(`../../../assets/dark/center/${bgName ?? "store-5" }${color}.png`)
      const content = `
            <div class="${markerClass}">
              <img src="${markerBg}" class="marker-center"/>
            </div>`
      context.marker.setAnchor("bottom-center")
      context.marker.setOffset([0, 0])
      context.marker.setContent(content)
      context.marker.setExtData(extData)

      context.marker.on("click", event => {
        const data = {
          position: event.target.getPosition(),
          extData: event.target?.getExtData(),
          count: context?.count
        }
        this.handleMarkerClick(data)
      })
    },
    handleMarkerClick(markerData) {
      if (markerData !== this.currentMarkerData) {
        this.closeInfoWindow()
        this.currentMarkerData = markerData
        this.$nextTick(() => {
          this.showInfoWindow()
          this.$emit("clickMarker", this.currentMarkerData)
        })
      }
    },
    closeInfoWindow() {
      if (this.infoWindow) {
        this.infoWindow.close()
        this.isShowInfoWindow = false
      }
    },
    showInfoWindow() {
      let offset = [0, -(this.markerSize.height + 10)]
      this.infoWindow = new this.AMap.InfoWindow({
        content: this.$refs.infoWindow.$el,
        isCustom: true,
        offset,
        closeWhenClickMap: true,
        anchor: "center"
      })
      this.infoWindow.open(this.map, this.currentMarkerData.position)

      this.isShowInfoWindow = true
      this.infoWindow.on("close", () => {
        this.isShowInfoWindow = false
        this.currentMarkerData = {}
        this.$emit("clickMarker", this.currentMarkerData)
      })
    },
    loadMarkersData() {
      this.loadRooms()
    },
    setMapContextMenu() {
      const contextMenu = new this.AMap.ContextMenu()
      contextMenu.addItem("设为地图默认缩放", () => {
        this.mapZoom = this.map?.getZoom() || this.mapZoom
        this.updateMapZoom(this.mapZoom)
        contextMenu.close()
      }, 0)
      this.map.on("rightclick", (event) => {
        contextMenu.open(this.map, event?.lnglat)
      })
    }
  },
  beforeDestroy() {
    this.cancelRequest(api.pointListGIS?.url)
    this.map?.destroy()
    this.debouncedUpdate?.cancel?.()
    this.resetFireStore()
  },
  watch: {
    alarmStatics(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.debouncedUpdate?.()
      }
    },
    selectedStoreType() {
      this.keepInfoWindow = false
      this.loadRooms(false)
      this.map?.setZoom(this.mapZoom)
    },
    storeType() {
      this.keepInfoWindow = false
      this.loadRooms(false)
      this.map?.setZoom(this.mapZoom)
    }
  }
}
</script>

<style lang="less" scoped>
.main {
  width: 100%;
  height: 100%;
  position: relative;
  text-align: center;

  .main-center {
    width: 100%;
    height: 100%;
    text-align: center;
    background-size: 50% 100%;
    background-position: center;
    // display: flex;
    flex-direction: column;
    // justify-content: space-between;

    .ml-top {
      height: calc(100%);
      width: 100%;
      margin: 0 auto;
      background-size: 100% 100%;

      img {
        width: 100%;
        height: 100%;
      }
    }

    .ml-bottom {
      width: 100%;
      color: #909bbc;
      // height: 150px;
      padding-bottom: 10px;
      font-size: 1.4rem;
      line-height: 1rem;
      background: url("../../../assets/white/newW/homeICONBg.png") no-repeat;
      background-size: 100% 50%;
      background-position: 0 100%;
      z-index: 100;
      margin-top: 10px;

      .m-c {
        width: 60%;
        margin: 10px auto;
        display: flex;
        height: 100%;
        justify-content: space-between;
        align-items: center;

        div {
          cursor: pointer;
          text-align: center;
          position: relative;
        }

        p {
          margin-top: 10px;
        }

        img {
          width: 70px;
        }
      }

      .toppad {
        margin-top: -10px;
      }

      .bottompad {
        margin-top: 10px;
      }
    }
  }
}

#projectMap {
  width: 100%;
  height: calc(100% + 20px + 38vh);
  margin-top: -38vh;
  margin-bottom: -20px;
  background-color: var(--contentBackground) !important;
}

.fullscreen {
  .side-bar {
    right: 3%;
  }
}

.side-bar {
  position: absolute;
  z-index: 2;
  right: 22%;
  margin: auto;
}

/deep/ .amap-info {
  z-index: 99999;
}

.amap-info-contentContainer {
  z-index: 99999;
}

.status-count-bar {
  position: absolute;
  z-index: 999;
}

@keyframes errorMarkerAnim {
  from {
    opacity: 1;
  }
  to {
    opacity: .6;
  }
}

/deep/ .map-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 48px;
  height: 83px;
  background: url("../../../assets/dark/center/map-marker-bg-green.png") no-repeat;
  background-size: 100% 100%;

  &.error {
    background: url("../../../assets/dark/center/map-marker-bg-red.png") no-repeat;
    -webkit-animation: errorMarkerAnim 1s infinite; /* Chrome, Safari, Opera */
    animation: errorMarkerAnim 1s infinite;
  }

  img {
    margin-top: 12px;
    width: 24px;
    object-fit: contain;
  }
}
</style>
