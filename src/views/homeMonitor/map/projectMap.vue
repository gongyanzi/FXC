<template>
  <div ref="container" :class="{ fullscreen: isFullscreen }" class="main" >
    <div class="main-center">
      <div class="ml-top newbox " style="overflow:hidden">
        <div id="projectMap" ref="map" :class="getTheme === 'dark' ? 'dark-theme' : 'light-theme'"/>
      </div>
    </div>
    <div style="display:none;">
      <infoWindow ref="infoWindow" />
    </div>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import bus from "components/common/bus"
import {isEqual} from "lodash"
import {mapGetters, mapMutations} from "vuex"
import infoWindow from "./infoWindow.vue"

export default {
  name: "projectMap",
  components: {
    infoWindow
  },
  props: {
    storeType: String,
    roomType: String
  },
  computed: {
    ...mapGetters("login", ["getStationInfo", "getStationCode"]),
    ...mapGetters("theme", ["getTheme"]),
    ...mapGetters("fireStore", ["alarmStatics"])
  },
  data() {
    return {
      AMap: {},
      multiMarker: null,
      styleName: "",
      rooms: [],
      map: null,
      markerCluster: null,
      mapZoom: 18,
      isFullscreen: false,
      isShowInfoWindow: false,
      currentMarkerData: {},
      infoWindow: null
    }
  },
  mounted() {
    this.loadMap() // 初始化地图
    bus.$on("mapInfoWindowClose", () => { 
      this.closeInfoWindow()
    })
  },
  beforeDestroy() {
    this.cancelRequest(api.mapPoint?.url)
    this.map?.destroy()
    this.resetFireStore()
  },
  watch: {
    alarmStatics(newV, oldV) {
      if (!isEqual(newV, oldV)) {
        this.loadRooms()
      }
    },
    roomType() {
      this.loadRooms()
    },
    storeType() {
      this.loadRooms()
    },
    getTheme: {
      handler(val) {
        this.styleName = val === "dark" ? "amap://styles/grey" : "amap://styles/normal"
        const mapContainer = document.getElementById("projectMap")
        if (mapContainer) {
          mapContainer.className = val === "dark" ? "dark-theme" : "light-theme"
        }
        if (this.map) {
          this.map.setMapStyle(this.styleName)
        } else {
          this.loadMap()
        }
      },
      immediate: true
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    ...mapMutations("fireStore", {resetFireStore: "resetStore"}),
    loadMap() {
      this.$loadAMap({plugins: ["AMap.GeometryUtil", "AMap.MarkerCluster"]})
        .then(AMap => {
          this.AMap = AMap
          this.getProjectpositionXY()
        }).catch(() => console.error("load AMap failed"))
    },
    getProjectpositionXY() {
      http(api.queryProjectMapCity, {projectId: this.getStationCode})
        .then(res => {
          let {positionX, positionY} = res
          let center = positionX && positionY ? [positionX, positionY] : [116.397438, 39.908642]
          this.initMap(center)
        })
    },
    initMap(center) {
      if (!this.AMap || !this.AMap.Map || this.map) {
        return
      }
      // const {positionX, positionY} = this.getStationInfo
      // let center = positionX && positionY ? [positionX, positionY] : [108.552500, 34.322700]
      this.map = new this.AMap.Map("projectMap", {
        resizeEnable: true, //是否监控地图容器尺寸变化
        rotateEnable: true,
        pitchEnable: true,
        zoom: this.mapZoom,
        pitch: 50,
        center: center,
        showLabel: true,
        skyColor: "rgba(10, 17, 22, .1)",
        mapStyle: this.styleName,
        features: ["bg", "point", "road", "building"],
        zooms: [2, 30]
      })
      this.loadRooms()
    },
    clearMarkers() {
      if (this.multiMarker) {
        this.multiMarker.setMap(null) // 从地图移除
        this.multiMarker = null
      }
    },
    loadRooms() {
      this.cancelRequest(api.mapPoint?.url)
      http(api.mapPoint, {
        projectId: this.getStationCode, 
        roomType: this.roomType, 
        type: this.storeType
      }).then(res => {
        if (this.map) {
          const filteredData = res.filter(item => 
            item.positionX !== null && item.positionY !== null
          )
          if (filteredData?.length > 0) {
            this.closeInfoWindow()
            this.showMarkerCluster(filteredData)
          }else{
            this.closeInfoWindow()
          }
        }
      })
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
          // 聚合点的自定义样式函数
          renderClusterMarker: cluster => {
            const extData = cluster.clusterData.map(data => data.data)
            this.renderMarker(cluster, cluster.clusterData[0]?.data, extData)
          },
          // 非聚合点的自定义样式函数（单个）
          renderMarker: marker => {
            const markerData = marker.data[0]?.data
            this.renderMarker(marker, markerData, [markerData])
          }
        }
        this.markerCluster = new this.AMap.MarkerCluster(this.map, clusterMarkerData, markerClusterOptions)
      }
    },
    renderMarker(context, markerData, extData) {
      const {eventId, domainName} = markerData
      const markerBg = eventId?.length > 0 ? require("../../../assets/dark/homeCenter/store_red.png") 
        : require("../../../assets/dark/homeCenter/store_green.png")
      // <div class="marker-tooltip">${domainName}</div>
      const tooltipText = domainName && domainName.trim()
        ? domainName.trim()
        : "未知名称"
      const content = `
        <div class="marker-content">
          <div class="marker-tooltip">
            <div class="tooltip-inner">${tooltipText}</div>
            <div class="tooltip-arrow"></div>
          </div>
          <p class="marker-title">${tooltipText?.length > 3 ? tooltipText.substring(0, 3) + "..." : tooltipText}</p>
          <img src="${markerBg}" class="marker-center"/>
        </div>`
      context.marker.setAnchor("bottom-center")
      context.marker.setContent(content)
      context.marker.setExtData(extData)
      context.marker.on("click", event => {
        this.closeInfoWindow()
        const data = {
          position: event.target.getPosition(),
          extData: event.target?.getExtData(),
          markerData,
          count: context?.count
        }
        if (eventId?.length > 0) {
          this.isShowInfoWindow = true
          this.showInfoWindow(data)
        }
      })
    },
    closeInfoWindow() {
      if (this.infoWindow) {
        this.infoWindow.close()
        this.isShowInfoWindow = false
        this.currentMarkerData = {}
        bus.$emit("mapInfoWindowDataChange", this.currentMarkerData)
      }
    },
    showInfoWindow(event) {
      if (this.isShowInfoWindow) {
        this.closeInfoWindow()
        this.infoWindow = new this.AMap.InfoWindow({
          isCustom: true,
          autoMove: true,
          closeWhenClickMap: false,
          position: event.position,
          enableCustom: true,
          content: this.$refs.infoWindow.$el,
          anchor: "center",
          offset: {x: 0, y: -230} //设置信息窗相对position偏移像素
        })
        this.infoWindow.open(this.map, this.currentMarkerData.position)
        this.currentMarkerData = event.markerData
        bus.$emit("mapInfoWindowDataChange", this.currentMarkerData)
      }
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
    flex-direction: column;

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
  z-index: 1;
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

// /deep/ .map-marker {
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   width: 48px;
//   height: 83px;
//   background: url("../../../assets/dark/center/map-marker-bg-green.png") no-repeat;
//   background-size: 100% 100%;

//   &.error {
//     background: url("../../../assets/dark/center/map-marker-bg-red.png") no-repeat;
//     -webkit-animation: errorMarkerAnim 1s infinite; /* Chrome, Safari, Opera */
//     animation: errorMarkerAnim 1s infinite;
//   }

//   img {
//     margin-top: 12px;
//     width: 24px;
//     object-fit: contain;
//   }
// }
// ::v-deep .marker-content{
//   position: relative;
//   .marker-title{
//     position: absolute;
//     top: 6px;
//     left: 9px;
//     font-size: 14px;
//     font-weight: 400;
//     color: var(--fontColorTitle);
//     margin-bottom: 5px;
//     min-width: 50px;
//   }
//   .marker-tooltip{
//     position: absolute; 
//     top: -60%;
//     left: 50%;
//     transform: translateX(-50%);
//     background: rgba(0,0,0,0.7); 
//     color: white; 
//     padding: 4px 8px; 
//     border-radius: 4px; 
//     font-size: 12px; 
//     white-space: nowrap; 
//     opacity: 0; 
//     pointer-events: none; 
//     transition: opacity 0.3s; 
//   }
// }
// ::v-deep .marker-content:hover .marker-tooltip { 
//   opacity: 1; 
// }

// 核心优化：marker-tooltip 样式美化与交互优化
::v-deep .marker-content {
  position: relative;
  width: fit-content;
  height: fit-content;
  text-align: center;

  .marker-title{
    position: absolute;
    top: 6px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 14px;
    font-weight: 400;
    color: var(--fontColorTitle);
    margin-bottom: 5px;
    min-width: 50px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .marker-tooltip {
    min-width: 100px;
    position: absolute;
    top: 50px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    pointer-events: none;
    transition: opacity 0.3s ease, top 0.3s ease;
    opacity: 0;

    .tooltip-inner {
      background: rgba(0, 0, 0, 0.85);
      color: #ffffff;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      line-height: 1.4;
      max-width: 200px;
      white-space: pre-wrap;
      word-break: break-word;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }

    .tooltip-arrow {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-bottom: 6px solid rgba(0, 0, 0, 0.85);
    }
  }

  &:hover .marker-tooltip {
    opacity: 1;
    top: 50px;
  }
}

// 亮色主题适配
::v-deep .dark-theme .marker-content .marker-tooltip {
  .tooltip-inner {
    background: #ffffff;
    color: #00161A;
    border: 1px solid var(--border);
  }
  .tooltip-arrow {
    position: absolute;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 6px solid #fff;
  }
}
</style>
