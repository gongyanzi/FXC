<template>
  <iw-modal :title="title" :visible="visible" @close="handleClose" width="80%">
    <div class="input-wrapper">
      <!-- <span class="label">经度</span>
      <el-input v-model="form.positionX" placeholder="请输入经度" type="number" size="small"/>
      <span class="label">纬度</span>
      <el-input v-model="form.positionY" placeholder="请输入纬度" type="number" size="small"/> -->
      <!-- <span class="label">地址</span>
      <span v-if="addressDisabled">：{{form.address}}</span> -->
      <el-input v-model="form.address" placeholder="请在地图中选择地址" maxlength="50"
        style="width: 600px;"/>
    </div>
    <div id="locationMap">
      <div class="search">
        <el-input placeholder="请输入地址搜索" size="small" v-model.trim="searchText" clearable
                  @keyup.enter.native="handleSearch"/>
        <el-button icon="el-icon-search" size="small" type="primary" @click="handleSearch"/>
      </div>
      <div id="panel"></div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button size="medium" @click="handleClose">取消</el-button>
      <el-button size="medium" type="primary" @click="handleSubmit">确定</el-button>
    </div>
  </iw-modal>
</template>

<script>
import IwModal from "components/iw/iwModal.vue"
import {mapGetters} from "vuex"
import {THEME} from "@/store/modules/theme"
import {uniq} from "lodash"
import {isNumber, isValidLat, isValidLong} from "utils/rules"

export default {
  name: "locationModal",
  components: {
    IwModal
  },
  props: {
    visible: Boolean,
    position: Array,
    title: String,
    address: String,
    addressDisabled: Boolean
  },
  computed: {
    ...mapGetters("login", ["getStationInfo"]),
    ...mapGetters("theme", ["getTheme"]),
    mapStyle() {
      return  "amap://styles/" + (this.getTheme === THEME.DARK ? "grey" : "normal")
    }
  },
  data() {
    return {
      AMap: null,
      map: null,
      marker: null,
      form: {},
      searchText: "",
      placeSearch: null
    }
  },
  methods: {
    handleSearch() {
      this.placeSearch?.setPageIndex(1)
      this.placeSearch?.search(this.searchText)
    },
    handleSubmit() {
      if (isValidLong(this.form.positionX) && isValidLat(this.form.positionY)) {
        this.$emit("handleLocationChange", this.form) 
      } else {
        this.$message.error("请在地图中选择地址")
      }
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    loadMap() {
      if (!this.AMap) {
        this.$loadAMap({plugins: ["AMap.Geolocation", "AMap.Geocoder", "AMap.PlaceSearch"]})
          .then(AMap => {
            this.AMap = AMap
            this.initMap()
          }).catch((error) => console.error("load AMap failed", error))
      }
    },
    initMap() {
      const center = this.getCenter()
      this.map = new this.AMap.Map("locationMap", {
        zoom: 5,
        center,
        level: "country",
        defaultCursor: "crosshair",
        resizeEnable: true,
        mapStyle: this.mapStyle,
        features: ["bg", "point", "road", "building"]
      })
      this.map?.on("click", this.handleMapClick)

      if (this.position && this.position === center) {
        this.showMarker(...this.position)
      }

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
        const {location, pname, cityname, adname, address} = event?.data || {}
        this.form.positionX =  location?.lng
        this.form.positionY =  location?.lat
        this.showMarker(this.form.positionX, this.form.positionY)
        this.form.address = uniq([pname, cityname, adname, address]).join("")
      })
    },
    getCenter() {
      const {positionX, positionY} = this.getStationInfo
      return this.isValidPosition(...(this.position || []))
        ? this.position
        : (this.isValidPosition(positionX, positionY) ? [positionX, positionY] : undefined)
    },
    handleMapClick(event) {
      const positionX = event.lnglat?.getLng?.()
      const positionY = event.lnglat?.getLat?.()
      this.form.positionX = positionX
      this.form.positionY = positionY
      this.$emit("change", [positionX, positionY])
      this.showMarker(positionX, positionY)
      this.updateAddressByPosition()
    },
    getMarker(position) {
      return new this.AMap.Marker({
        position: new this.AMap.LngLat(...position),
        animation: "AMAP_ANIMATION_BOUNCE",
        offset: [0, 0]
      })
    },
    showMarker(positionX, positionY) {
      const fitView = !this.marker
      this.marker && this.map.remove(this.marker)
      if (this.isValidPosition(positionX, positionY)) {
        this.marker = this.getMarker([positionX, positionY])
        this.map.add(this.marker)
        if (fitView) {
          const zoom = this.map.getZoom()
          this.map.setZoomAndCenter(Math.max(15, zoom), [positionX, positionY])
        }
      } else {
        this.map?.setZoomAndCenter(5, this.getCenter())
      }
    },
    isValidPosition(positionX, positionY) {
      return isNumber(positionX) && isNumber(positionY)
    },
    updateAddressByPosition() {
      const geocoder = new this.AMap.Geocoder()
      geocoder.getAddress([this.form.positionX, this.form.positionY], (status, result) => {
        if (status === "complete" && result?.regeocode) {
          this.form.address = result.regeocode.formattedAddress
        }
      })
    }
  },
  watch: {
    visible() {
      if (this.visible) {
        this.form = {
          positionX: this.position[0],
          positionY: this.position[1],
          address: this.address
        }
        this.searchText = ""
        if (this.AMap) {
          this.showMarker(...this.position)
          this.placeSearch?.clear?.()
        } else {
          this.loadMap()
        }
      } else {
        this.marker && this.map?.remove?.(this.marker)
        this.marker = null
      }
    },
    mapStyle() {
      this.map && this.map.setMapStyle?.(this.mapStyle)
    }
  }
}
</script>


<style scoped lang="less">
#locationMap {
  height: 100%;
  width: 100%;
  position: relative;

  .search {
    position: absolute;
    right: 0;
    top: 26px;
    width: 300px;
    z-index: 9;
    background: var(--background1stLvContainer);
    padding: 10px;
    border-radius: 2px;
    display: flex;

    .el-button {
      margin-left: 4px;
    }
  }

  #panel {
    position: absolute;
    right: 0;
    top: 80px;
    width: 300px;
    border-radius: 0;
    bottom: 20px;
    z-index: 9;
    background: rgba(255, 255, 255, .8);
    height: fit-content;
  }
}

/deep/ .el-dialog {
  margin-top: 10vh !important;
  height: 90vh;

  .el-dialog__body {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow-y: hidden;
    padding: 0 24px;
  }
}

.input-wrapper {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  color: var(--fontColorRegular);
  margin: 16px 0;

  .label {
    margin-right: 10px;
  }

  .el-input {
    width: fit-content;
    margin-right: 20px;
  }
}
// .dialog-footer{
//   margin-top: 20px;
// }
</style>
