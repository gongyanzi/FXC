import Vue from "vue"
import loding from "./loding"

const LodingBox = Vue.extend(loding)

let instance
function fining(obj) {
  return {
    propsData: {
      ...obj
    },
    data() { },
    methods: {}
  }
}

Vue.prototype.$ingAnimate = {
  open(obj) {
    instance = new LodingBox(fining(obj))
    instance.$mount()
    document.body.appendChild(instance.$el)
  },
  close() {
    document.body.removeChild(instance.$el)
  }
}

export default loding
