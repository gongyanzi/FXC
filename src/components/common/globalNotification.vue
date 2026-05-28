<template>
  <div class="notification-container">
    <div v-show="projectId == getStationCode">
      <transition-group name="notification">
        <div v-for="(msg, index) in messages" :key="msg.id" class="notification-item" :class="`type-${msg.type}`">
          <span>{{ msg.content }}</span>
          <i class="el-icon-right" @click="goPage"></i>
          <i class="el-icon-close" @click="remove(index)"></i>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script>
import {socket} from "utils/websocket"
import {mapGetters} from "vuex"
export default {
  data() {
    return {
      projectId: "",
      messages: []
    }
  },
  created() {
    socket.registerCallback("notification", this.handleMessage)
  },
  beforeDestroy() {
    socket.unregisterCallback("notification")
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    handleMessage(data) {
      if (data.cmd === "globalNotify") {
        this.projectId = data.projectId
        this.messages = [{
          id: Date.now(),
          type: data.type || "info",
          content: data.msg,
          projectId: this.getStationCode
        }]
        // 10秒后自动消失
        setTimeout(() => {
          this.messages = []
        }, 10000)
      }
    },
    goPage() {
      if(this.$route.path === "/faultMag"){
        this.$router.go(0)
      }else{
        this.$router.push("/faultMag")
      }
    },
    remove(index) {
      this.messages.splice(index, 1)
    }
  }
}
</script>

<style scoped>
.notification-container {
  position: fixed;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
}
.notification-item {
  padding: 12px 16px;
  margin-bottom: 10px;
  border-radius: 4px;
  color: white;
  position: relative;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1); 
}
.el-icon-right {
  margin-left: 2px;
  font-weight: bold;
  cursor: pointer;
}
.el-icon-close {
  margin-left: 20px;
  cursor: pointer;
}

.type-info { background: #1890ff; }
.type-success { background: #52c41a; }
.type-warning { background: #faad14; }
.type-error { background: #f5222d; }
.type-1 { background: #faad14; }

.notification-enter-active,
.notification-leave-active {
  transition: all 0.5s;
}

.notification-enter,
.notification-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
