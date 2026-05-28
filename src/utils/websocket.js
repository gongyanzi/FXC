
class SocketService {
  static get Instance() {
    if (!this.instance) {
      this.instance = new SocketService()
    }
    return this.instance
  }

  constructor(config = {}) {
    this.url = config.url || window.notificationUrl
    this.reconnectInterval = config.reconnectInterval || 5000
    this.heartbeatInterval = config.heartbeatInterval || 30000
    this.ws = null
    this.callbacks = {}
    this.connected = false
  }

  connect() {
    if (!window.WebSocket) {
      console.error("浏览器不支持WebSocket")
      return
    }

    this.ws = new WebSocket(this.url)

    this.ws.onopen = () => {
      console.log("WebSocket连接成功")
      this.connected = true
      this.ws.send(JSON.stringify({cmd: "declare"}))
    }

    this.ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data)
      if (data.client_id && data.client_id !== "undefined") {
        this.startHeartbeat()
      }
      Object.values(this.callbacks).forEach(fn => fn(data))
    }

    this.ws.onclose = () => {
      console.log("WebSocket连接关闭")
      this.connected = false
      this.stopHeartbeat()
      setTimeout(() => this.connect(), this.reconnectInterval) // 断线重连
    }

    this.ws.onerror = (error) => {
      console.error("WebSocket error:", error)
      this.ws.close()
    }
  }
  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.connected) {
        this.ws.send(JSON.stringify({cmd: "ping", sign: "@123456@"}))
      }
    }, this.heartbeatInterval)
  }

  stopHeartbeat() {
    clearInterval(this.heartbeatTimer)
  }

  registerCallback(eventName, callback) {
    this.callbacks[eventName] = callback
  }

  unregisterCallback(eventName) {
    delete this.callbacks[eventName]
  }

  send(data) {
    if (this.connected) {
      this.ws.send(JSON.stringify(data))
    }
  }
}

export const socket = SocketService.Instance
