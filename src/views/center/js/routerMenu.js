import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {set} from "lodash"


export default {

  name: "routerMenu",
  props: {},

  data() {
    return {
      url: ""
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn", "getStations", "getCustomizeTopList", "getSoundSwitch", "getStationCode"]),
    ...mapGetters("theme", ["getThemeColor", "getNavBg", "getTheme"])
  },
  methods: {
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setStations"]),
    ...mapMutations("login", ["setReadCount"]),
    ...mapMutations("login", ["setStationCode"]),
    ...mapMutations("login", ["setStationInfo"]),
    ...mapMutations("login", ["setSelectmenu"]),
    ...mapMutations("login", ["setSoundSwitch"]),
    ...mapMutations("login", ["setSingleLine"]),
    ...mapMutations("theme", ["setTheme"]),
    ...mapMutations("login", ["setEntrance"]),
    ...mapMutations("login", ["setAccountNameCn"]),
    goProjectHome(item) {
      http(api.getUserMenuByPorId, {
        projectId: item.projectId
      }).then(res => {
        this.setStationCode(item.projectId)
        this.setStationInfo(item)
        const list = ["sideBarTop", "sideBarBottom"]
        const {roleMenuVoMap} = this.getAccountNameCn
        list.forEach(key => set(roleMenuVoMap, key, res[key]))
        this.setAccountNameCn(this.getAccountNameCn)
        this.setEntrance("status")
        const {sideBarTop, sideBarBottom} = res
        if (!sideBarTop.length && !sideBarBottom.length) {
          this.$router.push("/noPermission")
        } else if (sideBarTop) {
          this.each(sideBarTop[0])
        } else if (sideBarBottom) {
          this.each(sideBarBottom[0])
        }
        this.$nextTick(() => {
          this.$router.push(this.url)
        })
      })
    },
    goJump(item, url) {
      http(api.getUserMenuByPorId, {
        projectId: item.projectId
      }).then(res => {
        this.setStationCode(item.projectId)
        this.setStationInfo(item)
        const list = ["sideBarTop", "sideBarBottom"]
        const {roleMenuVoMap} = this.getAccountNameCn
        list.forEach(key => set(roleMenuVoMap, key, res[key]))
        this.setAccountNameCn(this.getAccountNameCn)
        this.setEntrance("status")
        this.$router.push(url)
      })
    },
    each(res, url) {
      if (res.children.length > 0) {
        this.each(res.children[0], url)
      } else {
        this.url = res.routeUrl
      }
    }
  },
  mounted() {

  },
  watch: {}
}
