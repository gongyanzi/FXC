<template>
  <div class="station-map">
    <el-form size="small" :model="position" inline>
      <el-form-item label="项目位置">
        <el-input placeholder="请输入地址搜索" v-model.trim="searchText" clearable
          @input="handleSearch" @clear="closeInitMap" />
      </el-form-item>
      <div v-show="isShowPanel" id="panel"></div>
      <!-- <el-form-item label="经度">
        <el-input v-model="position.positionX" placeholder="" style="width:200px;"></el-input>
      </el-form-item>
      <el-form-item label="纬度">
        <el-input v-model="position.positionY" placeholder="" style="width:200px;"></el-input>
      </el-form-item>
      <template v-if="polygonEditor">
        <el-button type="primary" size="small" v-if="polyGonTarget" @click="handleClearFence">清空电子围栏</el-button>
        <el-button type="primary" size="small" v-else @click="handleAddFence">添加电子围栏</el-button>
      </template> -->
      <el-button type="primary" size="small" v-on:click.native="save()">保存
      </el-button>
    </el-form>
    <el-row class="maps" style="height: 100%;">
      <!-- <div class="postions">{{ addressRes?.formattedAddress }}</div> -->
      <div class="postions">{{ projectLocation }}</div>
      <div id="station_map" style="width:100%;height:100%;"></div>
    </el-row>
  </div>
</template>
<script>
// import api from "api"
// import http from "http"
import {mapGetters} from "vuex"
import {THEME} from "@/store/modules/theme"
import {find, uniq, isEmpty} from "lodash"
import {regionData} from "element-china-area-data"
import {getCurrentProject} from "view/stationSet/js/map"
import {isValidLat, isValidLong} from "utils/rules"

export default {
  name: "stationMap",
  props: {
    editForm: Object,
    mapVisible: Boolean
  },
  data() {
    return {
      isShowPanel: false,
      placeSearch: null,
      searchText: "",
      projectLocation: "",
      position: {
        positionX: "",
        positionY: ""
      },
      addressRes: {},
      marker: null,
      polygonEditor: null,
      AMap: null,
      polyGonTarget: null,
      detailsAddress: ""
    }
  },
  mounted() {
    // this.loadMap()
  },
  computed: {
    ...mapGetters("theme", ["getTheme"]),
    mapStyleName() {
      return "amap://styles/" + (this.getTheme === THEME.DARK ? "grey" : "normal")
    },
    isValidPosition() {
      const {positionX, positionY} = this.position || {}
      return isValidLong(positionX) && isValidLat(positionY)
    }
  },
  watch: {
    mapVisible: {
      handler(val){
        if(val){
          this.position.positionX = this.editForm.positionX
          this.position.positionY = this.editForm.positionY
          this.searchText = this.editForm.projectLocation
          this.projectLocation = this.editForm.projectLocation
          this.loadMap()
          // this.showMarker(this.position.positionX, this.position.positionY)
        }
      },
      immediate: true
    },
    mapStyleName() {
      if (this.map) {
        this.map.setMapStyle(this.mapStyleName)
      }
    }
  },
  methods: {
    handleSearch() {
      this.isShowPanel = true
      this.placeSearch?.setPageIndex(1)
      this.placeSearch?.search(this.searchText)
    },
    handleClear() {
      this.searchText = ""
      this.isShowPanel = false
    },
    handleClearFence() {
      if (this.polygonEditor) {
        this.map?.remove(this.polygonEditor.getTarget())
        this.polygonEditor.setTarget()
        this.polygonEditor.close()
        this.polygonEditor.clearAdsorbPolygons()
        this.polyGonTarget = null
      }
    },
    handleAddFence() {
      this.map?.off("click", this.handleMapClick)
      this.polygonEditor?.close()
      this.polygonEditor?.setTarget()
      this.polygonEditor?.open()
    },
    closeInitMap() { 
      this.searchText = ""
      this.projectLocation = ""
      this.isShowPanel = false
      this.position.positionX = ""
      this.position.positionY = ""
      this.map?.clearMap()
      this.map?.destroy()
      this.map = null
      this.marker = null
      this.polygonEditor = null
      this.polyGonTarget = null
      this.loadMap()
    },
    loadMap() {
      this.$loadAMap({plugins: ["AMap.Geolocation", "AMap.Geocoder", "AMap.PolygonEditor", "AMap.PlaceSearch"
      ]}).then(
        (AMap) => {
          this.AMap = AMap
          const {positionX, positionY} = this.position
          const center = positionX && positionY ? [positionX, positionY] : undefined
          if (center) {
            this.getAddressByPosition()
          }
          this.map = new AMap.Map("station_map", {
            zoom: 5,
            center,
            level: "country",
            defaultCursor: "crosshair",
            resizeEnable: true,
            mapStyle: this.mapStyleName
          })
          this.marker = center ? this.getMarker(center) : null
          this.marker && this.map.add(this.marker)
          this.initPolygon()
          this.map?.on("click", this.handleMapClick)

          this.placeSearch = new this.AMap.PlaceSearch({
            pageSize: 5, // 单页显示结果条数
            pageIndex: 1, // 页码
            city: "上海", // 兴趣点城市
            citylimit: false,  //是否强制限制在设置的城市内搜索
            map: this.map, // 展现结果的地图实例
            panel: "panel", // 结果列表将在此容器中进行展示。
            autoFitView: true // 是否自动调整地图视野使绘制的 Marker点都处于视口的可见范围
          })
          //关键字查询
          this.placeSearch?.on("markerClick", (event) => {
            console.log(event, "markerClick")
            this.addressRes = {}
            const {location, pname, cityname, adname, address} = event?.data || {}
            this.position.positionX =  location?.lng
            this.position.positionY =  location?.lat
            this.showMarker(this.position.positionX, this.position.positionY)
            this.position.provinceName = pname
            this.position.cityName = cityname
            this.position.countyName = adname 
            this.position.address = address
            this.searchText = uniq([pname, cityname, adname, address]).join("")
            this.projectLocation = uniq([pname, cityname, adname, address]).join("")
          })
          this.placeSearch.on("listElementClick", (event) =>{
            console.log(event, "listElementClick")
            this.addressRes = {}
            const {location, pname, cityname, adname, address} = event?.data || {}
            this.position.positionX =  location?.lng
            this.position.positionY =  location?.lat
            this.showMarker(this.position.positionX, this.position.positionY)
            this.position.provinceName = pname
            this.position.cityName = cityname
            this.position.countyName = adname 
            this.position.address = address
            this.searchText = uniq([pname, cityname, adname, address]).join("")
            this.projectLocation = uniq([pname, cityname, adname, address]).join("")
          })
        }
      )
    },
    showMarker(positionX, positionY) {
      const fitView = !this.marker
      this.marker && this.map.remove(this.marker)
      if (this.isValidPosition) {
        this.marker = this.getMarker([positionX, positionY])
        this.map.add(this.marker)
        if (fitView) {
          const zoom = this.map.getZoom()
          this.map.setZoomAndCenter(Math.max(15, zoom), [positionX, positionY])
        }
      }
    },
    initPolygon() {
      const path = JSON.parse(getCurrentProject()?.electronicFence || null)
      if (path?.length) {
        this.polyGonTarget = new this.AMap.Polygon({path})
        this.map.add([this.polyGonTarget])
        this.map.setFitView()
        this.polygonEditor = new this.AMap.PolygonEditor(this.map)
        this.polygonEditor.addAdsorbPolygons(this.polyGonTarget)
        this.polygonEditor.setTarget(this.polyGonTarget)
        this.polygonEditor.open()
      } else {
        this.polygonEditor = new this.AMap.PolygonEditor(this.map)
      }
      this.polygonEditor.on("add", (data) => {
        this.polyGonTarget = data
        this.map?.on("click", this.handleMapClick)
      })
    },
    handleMapClick(event) {
      this.position.positionX = event.lnglat.getLng()
      this.position.positionY = event.lnglat.getLat()
      this.getAddressByPosition()
      this.marker && this.map.remove(this.marker)
      this.marker = this.getMarker([
        this.position.positionX,
        this.position.positionY
      ])
      this.map.add(this.marker)
    },
    getMarker(position) {
      return new this.AMap.Marker({
        position: new this.AMap.LngLat(...position),
        animation: "AMAP_ANIMATION_BOUNCE",
        offset: [0, 0]
      })
    },
    getAddressByPosition(callback) {
      const geocoder = new this.AMap.Geocoder()
      const lnglat = [this.position.positionX, this.position.positionY]
      geocoder.getAddress(lnglat, (status, result) => {
        if (status === "complete" && result.regeocode) {
          this.addressRes = result?.regeocode || {}
        } else {
          this.addressRes = {}
        }
        this.detailsAddress = this.addressRes.formattedAddress || ""
        this.searchText = this.addressRes.formattedAddress || ""
        this.projectLocation = this.addressRes.formattedAddress || ""
        if (callback) {
          callback()
        }
      })
    },
    save() {
      if (!this.isValidPosition) {
        this.$message.error("请输入有效的经纬度")
        return
      }
      const path = this.polygonEditor?.getTarget()?.getPath()?.map(point => ([point.lng, point.lat])) || ""
      const {positionX, positionY} = this.position
      const payload = {
        positionX,
        positionY,
        projectId: this.editForm.projectId,
        electronicFence: JSON.stringify(path)
      }
      if (!isEmpty(this.addressRes)) {
        if (this.isValidPosition) {
          let {formattedAddress, addressComponent} = this.addressRes || {}
          let {province, city, district} = addressComponent || {}
          const largeAddress = (province || "") + (city || "") + (district || "")
          payload.detailsAddress = formattedAddress?.replace(largeAddress, "")
          payload.provinceName = province
          payload.cityName = city
          payload.countyName = district
          if (!city) {
            const cities = find(regionData, ["label", province])?.children
            payload.city = find(cities, city => find(city.children, ["label", district]))?.label
          }
        }
      }else{
        payload.detailsAddress = this.position.address || ""
        payload.provinceName = this.position.provinceName || ""
        payload.cityName = this.position.cityName || ""
        payload.countyName = this.position.countyName || ""
      }
      // http(api.modifyLatitudeAndLongitude, payload)
      //   .then(() => {
      //     this.$message({type: "success", message: "保存地址成功"})
      //     this.$router.back()
      //   })
      this.placeSearch?.clear()
      this.isShowPanel = false
      this.$emit("getMapData", payload)
    }
  }
}
</script>
<style lang="less" scoped>
.station-map {
  // height: 100%;
  height: 765px;
  display: flex;
  flex-direction: column;
  // margin: 16px;
  border-radius: 8px;
  background: var(--background1stLvContainer);
  // padding: 16px;
}
#panel {
  position: absolute;
  left: 92px;
  top: 112px;
  width: 300px;
  border-radius: 0;
  bottom: 20px;
  z-index: 9;
  background: rgba(255, 255, 255, .8);
  height: fit-content;
}
::v-deep .el-input--small .el-input__inner {
  width: 300px !important;
}
.tableBox {
  margin-top: 50px;
}

.maps {
  position: relative;
}

.postions {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 999;
  background: var(--backgroundTransparent30);
  padding: 16px;
  border-radius: 6px;
  font-weight: bold;
  color: var(--fontColorRegular);
}

#station_map {
  border-radius: 6px;
}
</style>

