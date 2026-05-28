import bus from "../../../components/common/bus"
import {mapGetters} from "vuex"
import Speech from "speak-tts"
import api from "api"
import http from "http"

export default {
  data() {
    return {
      speaker: null,
      status: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getSoundSwitch"]),
    ...mapGetters("login", ["getStations"])
  },
  beforeDestroy() {
    this.cancelSpeech()
  },
  created() {

  },
  mounted() {
    bus.$on("refreshCenterCardPer5Min", this.loadData)
    this.initSpeaker()
    this.$nextTick(()=>{
      this.loadData()
    })
  },
  methods: {
    loadData() {
      http(api.bottomCardBreakerStatusNum).then(res => {
        this.status = res || {}
        this.speak()
      })
    },
    initSpeaker() {
      this.speaker = new Speech()
      this.speaker.init({
        volume: 0.5,
        lang: "zh-CN",
        rate: 1,
        pitch: 1,
        listeners: {
          onvoiceschanged: voices => {
            console.log("Voices changed", voices)
          }
        }
      }).then(() => {
        console.log("语音播报初始化完成...")

      })
    },
    handleClick(type) {
      this.$emit("showMore", type)
    },
    speak() {
      if (!this.getSoundSwitch || !this.speaker) {
        return
      }
      let text = ""
      if (this.status.faultNum && this.status.faultNum != "0") {
        text += "故障数量" + this.status.faultNum + "条"
      }
      if (this.status.warningNum && this.status.warningNum != "0") {
        text += "告警数量" + this.status.warningNum + "条"
      }
      this.speaker.speak({text}).then(() => {
        console.log("播报完成...")
      }).catch(e => console.log("error", e))
    },
    cancelSpeech() {
      this.speaker?.cancel?.()
    }
  },
  watch: {

    getSoundSwitch() {
      if (this.getSoundSwitch) {
        this.speak()
      } else {
        this.cancelSpeech()
      }
    }
  }
}
