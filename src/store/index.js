import Vue from "vue"
import Vuex from "vuex"
import modules from "./modules/index.js"

Vue.use(Vuex)
const store = new Vuex.Store({
  modules: {
    ...modules
  },
  mutations: {
    resetStore() {
      Object.keys(modules).forEach(modulesName => {
        store.commit(modulesName + "/resetStore")
      })
    }
  }
})
export default store
