<template>
  <div class="settingBox">
    <template v-for="(item, index) in classesArr">
      <div class="date"  :key="index" v-if="item.status === 1">
        <div class="date_box" :style="{ 'background-color': item.bgColor }"></div>
        <div class="date_text">{{ item.text }}</div>
        <div class="date_time">{{ item.startTime }}-{{ item.endTime }}</div>
      </div>
    </template>
    <el-tooltip v-if="isShowButton.find(obj => obj.menuId === 10205)" 
      class="item" effect="dark" content="班次设置" placement="top-start">
      <el-button class="sets" size="small" @click="openClasses">
        <svg-icon icon-class="personIcon5" class-name="personIcon5"></svg-icon>
      </el-button>
    </el-tooltip>
    <classModal :visible.sync="isShowClasses" @getDayTime="getDayTime" :current-month-date="currentMonthDate"/>
  </div>
</template>

<script>
import {Tooltip} from "element-ui"
import classModal from "./classModal"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import bus from "components/common/bus"
import {map, flatten} from "lodash"
import moment from "moment"
export default {
  name: "classSetting",
  components: {
    classModal,
    elTooltip: Tooltip
  },
  data() {
    return {
      currentMonthDate: "",
      firstCurrentMonth: moment().format("YYYY-MM"),
      isShowClasses: false,
      classesArr: [],
      classMap: {
        morning: {
          bgColor: "rgba(0, 128, 255, 0.5)",
          text: "早"
        },
        middle: {
          bgColor: "rgba(242, 162, 48, 0.5)",
          text: "中"
        },
        evening: {
          bgColor: "rgba(0, 216, 195, 0.5)",
          text: "晚"
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isShowButton() {
      let buttons = []
      let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
      children.forEach(item=>{
        if (item.menuName == "运维排班") {
          buttons = item.button
        }
      })
      return buttons
    }
  },
  mounted(){
    this.initClasses()
    // 切换年月的时候查询班次
    bus.$on("getCurrentMonth", (data)=>{
      if (data) {
        this.currentMonthDate = data
        this.initClasses(data)
      }
    })
  },
  methods: {
    // 初始化班次
    initClasses(currentMonthDate) {
      http(api.initClasses, {
        projectId: this.getStationCode,
        date: currentMonthDate ? currentMonthDate : this.firstCurrentMonth
      }).then(() => {
        this.findClasses(currentMonthDate)
      })
    },
    // 查询启用状态下的班次
    findClasses(currentMonthDate) {
      http(api.findClasses, {
        projectId: this.getStationCode,
        date: currentMonthDate ? currentMonthDate : this.firstCurrentMonth,
        status: 1 //只查取启用的
      }).then(res => {
        this.classesArr = map(res, element => ({...element, ...(this.classMap[element.shift] || {})}))
        // bus.$emit("trendsSchedule", this.classesArr)
      })
    },
    openClasses() {
      this.isShowClasses = true
    },
    // 班次设置时间
    getDayTime(data){
      this.classesArr = map(data, element => ({...element, ...(this.classMap[element.shift] || {})}))
    }
  },
  watch: {
    classesArr() {
      this.$emit("classChange", this.classesArr)
    }
  }
}
</script>

<style scoped lang="less">
.settingBox {
  display: flex;
  align-items: center;

  .date {
    display: flex;
    align-items: center;
    margin-right: 20px;

    .date_box {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      opacity: 0.5;
    }

    .date_text {
      margin: 0 8px;
      font-size: 16px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      color: var(--fontColorTitle);
      line-height: 16px;
    }

    .date_time {
      font-size: 16px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 400;
      color: var(--fontColorSecondary);
    }
  }

  .sets {
    width: 32px;
    height: 32px;
    border-radius: 4px;
    border: 1px solid var(--border);
    text-align: center;

    .personIcon5 {
      width: 20px;
      height: 20px;
    }
  }
}
</style>
