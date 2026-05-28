const initialState = {
  alarmStatics: {
    roomCount: 0,
    alarmRoomCount: 0,
    handledAlarmCount: 0,
    unhandledAlarmCount: 0
  }
}

const state = {
  alarmStatics: {...initialState.alarmStatics}
}

const getters = {
  alarmStatics: state => state.alarmStatics
}

const mutations = {
  setAlarmStatics: (state, data) => {
    state.alarmStatics = data
  },
  resetStore(state) {
    Object.assign(state, initialState)
  }
}

const actions = {}

export default {
  namespaced: true, //用于在全局引用此文件里的方法时标识这一个的文件名
  state,
  getters,
  mutations,
  actions
}
