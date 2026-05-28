import loadBMap from "../../stationSet/js/map.js"

export default {
  data() {
    return {
      typeList: [], //搜索条件
      typeObj: {},
      timeId: "",
      objImage: {},
      imageDioag: false,
      cip: ""
    }
  },
  computed: {},
  created() {
    this.initMap()
  },
  methods: {
    initMap() {
      let _this = this
      loadBMap()
        .then(() => {
          // 百度地图API功能
          // eslint-disable-next-line no-undef
          let native = new BMap.LocalCity() //此类用于获取用户所在的城市位置信息
          let cityname
          native.get(function (r) {
            cityname = r.name //城市名
            _this.loadMap(cityname)
          })
        })
    },
    loadMap(cityname) {
      let that = this
      this.$loadAMap({plugins: ["AMap.Weather"]})
        .then(AMap => {
          let AMapweather = new AMap.Weather()
          //执行实时天气信息查询
          AMapweather.getLive(cityname, function (err, data) {
            that.wearther = data
          })
        })
    }
  }
}
