const initialState = {
  assetsTree: [],
  buildingRoomTree: [],
  breakerLargeGroups: [],
  isPowerRoomMode: false,
  nodeAddedMap: {} // 节点在工作流上的添加状态 {domainCode: Boolean},
}

const getters = {
  assetsTree: state => state.assetsTree,
  buildingRoomTree: state => state.buildingRoomTree,
  breakerLargeGroups: state => state.breakerLargeGroups,
  isPowerRoomMode: state => state.isPowerRoomMode,
  nodeAddedMap: state => state.nodeAddedMap
}

const mutations = {
  setAssetsTree(state, data) {
    state.assetsTree = data
  },
  setBuildingRoomTree(state, data) {
    state.buildingRoomTree = data
  },
  setBreakerLargeGroups(state, data) {
    state.breakerLargeGroups = data
  },
  setIsPowerRoomMode(state, data) {
    state.isPowerRoomMode = data
  },
  setNodeAddedMap(state, data) {
    state.nodeAddedMap = data
  },
  resetStore(state) {
    Object.assign(state, initialState)
  }
}

const actions = {}

export default {
  namespaced: true, //用于在全局引用此文件里的方法时标识这一个的文件名
  state: {...initialState},
  getters,
  mutations,
  actions
}
