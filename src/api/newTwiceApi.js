let api = {
  //  NDM3E配电型 - 脱扣试验命令下发
  breakerCmdTrialM3ep: {
    url: "cloud-api-breaker/api/breaker/cmd/breakerCmdTrialM3ep",
    method: "post",
    loding: false
  },
  //  设备运行状态
  getRunningState: {
    url: "cloud-api-breaker/api/breaker/dashboard/v2/getRunningState",
    method: "post"
  }
}

export default api
