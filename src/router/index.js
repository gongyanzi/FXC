import {getSen} from "utils"
import Vue from "vue"
import Router from "vue-router"
import store from "../store"
import routers from "./router"

Vue.use(Router)
const originalPush = Router.prototype.push

Router.prototype.push = function push (location) {

  return originalPush.call(this, location).catch(err => err)

}
let route = new Router(
  {
    mode: "hash",
    routes: routers
  }
)

let chunkErrorTimes = 0

route.onError(error => {
  const pattern = /Loading ?(\w)* ?chunk ?(\w)*-?(\w)* ?failed/
  const isChunkLoadFailed = pattern.test(error?.message)
  const targetPath = route?.history?.pending?.fullPath
  console.log("route error", error?.message, isChunkLoadFailed, targetPath)
  if (isChunkLoadFailed) {
    chunkErrorTimes++
    if (chunkErrorTimes <= 1) {
      // route.replace(targetPath)
      location.reload()
    }
  }
})
route.beforeEach((to, from, next) => {
  if(to.path == "/" || to.path == "/password" ) {
    next()
  } else {
    store.commit("login/clearCancelToken")
    next()
    if(getSen("token")) {
      next()
    } else {
      next({path: "/"})
    }
  }
})
export default route
