<template>
  <card-layout :title="titleMap[id]">
    <div class="more" slot="card-title" @click="showMore">
      更多<i class="el-icon-caret-right"/>
    </div>
    <div class="list-container" v-if="breakerFaultList?.length" ref="container" @mouseover="handleMouseOver"
         @mouseout="handleMouseOut">
      <ul class="seamless-warps scrollCenter" ref="ul">
        <template v-for="(item, index) in breakerFaultList">
          <li  :key="index" class="listbox"
              @click="childMethod(id, item)">
            <div :class="{'threeBg':(id==='jt_zx5tgd'),'twoBg':(id==='jt_zx5tyj'),'oneBg':(id==='jt_zx5tgz')}"
                 class="listIndex">{{
                index + 1
              }}
            </div>
            <div class="listR">
              <div class="listBot">
                <span class="three">{{ $formatUiValue(item?.[listValueMap[id]]) }}</span>
                <span class="one">{{ $formatUiValue(item?.[listTimeMap[id]]) }}</span>
              </div>
              <div class="listBot">
            <span class="two">{{ item.breakerName }}    <span v-if="id==='jt_zx5tgd'"> - {{ item.reason }}</span>
              <span v-else>{{ item.paramName }}{{ item.alarmValue }}{{ item.limitValue }}</span>
            </span>

              </div>
            </div>
          </li>
        </template>
      </ul>
      <ul ref="ulEmpty" class="seamless-warps scrollCenter"/>
    </div>
    <div v-else class="nodata">暂无数据</div>
  </card-layout>

</template>

<script>
import api from "api"
import http from "http"
import bus from "../../../components/common/bus"
import CardLayout from "./cardLayout"
import routerMenu from "view/center/js/routerMenu"
import {mapGetters} from "vuex"
import {find} from "lodash"

export default {
  components: {
    CardLayout
  },
  mixins: [routerMenu],
  data() {
    return {
      apiMap: {
        jt_zx5tgz: api.groupHomeFaultTop5,
        jt_zx5tyj: api.groupHomeWarningTop5,
        jt_zx5tgd: api.workTop5GroupHome
      },
      titleMap: {
        jt_zx5tgz: "最新10条故障记录",
        jt_zx5tyj: "最新10条告警记录",
        jt_zx5tgd: "最新10条工单记录"
      },
      breakerFaultList: [],
      listCountRouterMap: {
        jt_zx5tgz: {path: "/faultMag", query: {activeName: 0}},
        jt_zx5tyj: {path: "/faultMag", query: {activeName: 1}},
        jt_zx5tgd: {path: "/faultMag-warningDetail", query: {activeName: 1}}
      },
      listValueMap: {
        "jt_zx5tgz": "faultType",
        "jt_zx5tyj": "warningType",
        "jt_zx5tgd": "type"
      },
      listTimeMap: {
        "jt_zx5tgz": "faultTime",
        "jt_zx5tyj": "warningTime",
        "jt_zx5tgd": "time"
      },
      scrollTimer: null,
      scrollTop: 0
    }
  },
  props: {
    id: String,
    position: Number
  },
  computed: {
    ...mapGetters("login", ["getStations"])
  },
  mounted() {
    bus.$on("refreshCenterCardPer5Min", this.loadData)
    this.loadData()
  },
  methods: {
    // eslint-disable-next-line no-unused-vars
    childMethod(id, item) {
      if (this.id === "jt_zx5tgd") {
        let obj = {
          path: "/faultMag-warningDetail",
          query: {
            type: item.workType,
            deputy: 2,
            taskId: item.taskId,
            workNo: item.workNo
          }
        }
        const project = find(this.getStations, ["projectId", item?.projectId])
        if (project) {
          const url = obj
          this.goJump(project, url)
        }
      }
    },
    rollStart(interval) {
      this.rollStop()
      this.scrollTimer = setInterval(() => {        // 当滚动高度大于列表内容高度时恢复为0
        this.scrollTop = this.$refs.container.scrollTop >= this.$refs.ul.scrollHeight ? 0 : (this.scrollTop + 1)
        this.$refs.container.scrollTop = this.scrollTop
      }, interval)
    },
    rollStop() {
      if (this.scrollTimer) {
        clearInterval(this.scrollTimer)
        this.scrollTimer = null
      }
    },
    handleMouseOver() {
      this.rollStop()
    },
    handleMouseOut() {
      if (this.$refs.ul?.clientHeight > this.$refs.container?.clientHeight) {
        this.rollStart(60)
      }
    },
    startAutoScroll() {
      if (this.$refs.ul?.clientHeight > this.$refs.container?.clientHeight) {
        this.$refs.container.scrollTop = 0
        this.scrollTop = 0
        this.$refs.ulEmpty.innerHTML = this.$refs.ul.innerHTML
        this.rollStart(50)
      }
    },
    showMore() {
      this.$emit("showMore", this.id)
    },
    loadData() {
      http(this.apiMap[this.id]).then(res => this.breakerFaultList = res || [])
    }
  },
  beforeDestroy() {
    this.rollStop()
  },
  watch: {
    breakerFaultList() {
      if (this.breakerFaultList?.length) {
        this.$nextTick(this.startAutoScroll)
      } else {
        this.rollStop()
      }
    }
  }
}
</script>

<style lang="less" scoped>
.list-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
  width: 100%;
}

.seamless-warps {
  overflow: auto;
  padding-left: 3%;
  flex-shrink: 0;
}

ul li:nth-child(odd) {
  background-size: 100% 100%;
}

.listbox {
  font-size: 12px;
  line-height: 16px;
  text-align: left;
  list-style: none;
  cursor: pointer;
  margin-top: 6px;
  display: flex;
  align-items: flex-start;

  background-size: 100% 1px !important;
  background: url("../../../assets/white/new/listLine.png") no-repeat left bottom;

  .oneBg {
    background: url("../../../assets/white/center/listiconCenter1.png") no-repeat;
    color: rgba(247, 41, 41, 1);
  }

  .twoBg {
    background: url("../../../assets/white/center/listiconCenter2.png") no-repeat;
    color: rgba(255, 238, 51, 1)
  }

  .threeBg {
    background: url("../../../assets/white/center/listiconCenter3.png") no-repeat;
    color: rgba(0, 250, 226, 1);
  }

  .listIndex {
    background-size: 100% 100%;
    width: 27px !important;
    height: 27px;
    margin-right: 10px;
    text-align: center;
    line-height: 27px;
    font-weight: bold;
  }

  .listR {
    width: calc(100% - 47px);
  }

  .one {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: rgba(135, 144, 149, 0.8);
  }

  .listBot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;

    .two {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: rgba(147, 152, 153, 1);
    }

    .three {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #FFFFFF;
    }
  }
}

.nodata {
  height: 100%;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: space-around;
  color: rgba(255, 255, 255, 0.8);
}

.more {
  font-size: 12px;
  color: #FFFFFF;
  cursor: pointer;
  text-shadow: 0 0 5px #50e3c2;
  background: none !important;

  i {
    margin-left: 4px;
  }
}

.record-info {
  margin-left: 10px;
}
</style>
