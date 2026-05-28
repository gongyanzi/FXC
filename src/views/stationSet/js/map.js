export default function loadBMap() {
  return new Promise(function (resolve, reject) {
    if (typeof BMap !== "undefined") {
      // eslint-disable-next-line no-undef
      resolve(BMap)
      return true
    }
    window.onBMapCallback = function () {
      // eslint-disable-next-line no-undef
      resolve(BMap)
    }
    let script = document.createElement("script")
    script.type = "text/javascript"
    script.src =
            "https://api.map.baidu.com/api?v=2.0&ak=nPZ5a2HmF2LHFSvXO9GNW1wsAtj5yKSc&callback=onBMapCallback"
    script.onerror = reject
    document.head.appendChild(script)
  })
}

let currentProject = {}

export const setCurrentProject = project => currentProject = project

export const getCurrentProject = () => currentProject
