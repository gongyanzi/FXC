<template>
  <div>
    <!--背景-点击可关闭卡片-->
    <mark class="bgCard" v-if="showSeason" @click.stop="showSeason = false"></mark>
    <!-- 显示输入框 -->
    <el-input v-model="value" placeholder="请选择季度" size='small' style="width:220px;" @clear="clearClick"
              @focus="focusClick">
      <i slot="prefix" class="el-input__icon el-icon-date"></i>
    </el-input>
    <!-- 季度选择器卡片 -->
    <el-card class="box-card" v-if="showSeason">
      <div slot="header" class="clearfix" style="text-align:center;padding:0">
        <el-button type="text" aria-label="前一年"
                   class="el-picker-panel__icon-btn el-date-picker__prev-btn el-icon-d-arrow-left"
                   @click="prevSub"></el-button>
        <span role="button" class="el-date-picker__header-label">{{ year }}年</span>
        <el-button type="text" aria-label="后一年" @click="nextAdd"
                   class="el-picker-panel__icon-btn el-date-picker__next-btn el-icon-d-arrow-right" :disabled="isturen">
        </el-button>
      </div>
      <!-- 季度选择器 -->
      <div class="quarter-block">
        <div class="text-item">
          <el-button :class="[
            'common-quarter',
            'quarter-one',
            quarterActive === '1' ? 'is-active' : ''
          ]" :disabled="disabled['1']" size="medium" type="text" @click="selectQuarter('1')">第一季度
          </el-button>
          <el-button :class="[
            'common-quarter',
            'quarter-two',
            quarterActive === '2' ? 'is-active' : ''
          ]" :disabled="disabled['2']" size="medium" type="text" @click="selectQuarter('2')">第二季度
          </el-button>
        </div>
        <div class="text-item">
          <el-button :class="[
            'common-quarter',
            'quarter-three',
            quarterActive === '3' ? 'is-active' : ''
          ]" :disabled="disabled['3']" size="medium" type="text" @click="selectQuarter('3')">第三季度
          </el-button>
          <el-button :class="[
            'common-quarter',
            'quarter-four',
            quarterActive === '4' ? 'is-active' : ''
          ]" :disabled="disabled['4']" size="medium" type="text" @click="selectQuarter('4')">第四季度
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
/**
 * @file:  View 组件 季节选择控件
 * @date: 2021-03-22
 * @description: UI组件  可选择季节
 */
import {Card} from "element-ui"
import {get} from "lodash"

export default {
  props: {
    showValue: {
      type: String
    },
    format: {
      type: String
    }
  },
  components: {
    elCard: Card
  },
  data() {
    return {
      showSeason: false,
      year: "", //默认当前年
      value: "",
      quarterActive: "",
      // disabled: {},
      thisyear: ""
    }
  },
  computed: {
    isturen() {
      let day = new Date().getFullYear().toString()
      if (day == this.year) {
        return true
      } else {
        return false
      }

    }
  },
  mounted() {
    this.updatedDisplayValue()
  },
  watch: {
    showValue() {
      this.updatedDisplayValue()
    }
  },
  methods: {
    updatedDisplayValue() {
      this.value = this.format ? this.dateFormat(this.format, this.showValue) : this.showValue
      this.quarterActive = this.showValue ? get(this.showValue.split("-"), "[1]") : ""
    },
    dateFormat(f, d) {
      let fmt = f || "yyyy-MM-dd hh:mm:ss"
      let date = d ? new Date(d) : new Date()
      let ret
      let weekArr = ["日", "一", "二", "三", "四", "五", "六"]
      const opt = {
        "y+": date.getFullYear().toString(), // 年
        "M+": (date.getMonth() + 1).toString(), // 月
        "d+": date.getDate().toString(), // 日
        "h+": date.getHours().toString(), // 时
        "m+": date.getMinutes().toString(), // 分
        "s+": date.getSeconds().toString(), // 秒
        "W+": date.getDay(), // 星期 
        "Q+": Math.ceil((date.getMonth() + 1)) // 季度   // 有其他格式化字符需求可以继续添加，必须转化成字符串
      }
      for (let k in opt) {
        ret = new RegExp("(" + k + ")").exec(fmt)
        if (ret) {
          fmt = fmt.replace(
            ret[1],
            ret[1].length == 1
              ? k === "W+" || k === "Q+"
                ? weekArr[opt[k]]
                : opt[k]
              : opt[k].padStart(ret[1].length, "0")
          )
        }
      }
      return fmt
    },
    // 上一年
    prevSub() {
      this.year = +this.year - 1
      this.updateDisabled()
    },
    // 下一年
    nextAdd() {
      this.year = +this.year + 1
      this.updateDisabled()
    },
    // 季度选择
    selectQuarter(quarter) {
      const result = {
        date: `${this.year}-${quarter}`,
        year: this.year,
        quarter: quarter
      }
      //发送事件给父元素
      this.$emit("getQuarterValue", result)
      this.showSeason = false
    },
    // 清除
    clearClick() {
      this.showSeason = false
      const result = {date: "", year: "", quarter: ""}
      this.$emit("getQuarterValue", result)
    },
    // 聚焦触发,若是年已存在，则不需要重新赋值
    focusClick() {
      if (!this.year) {
        this.year = new Date().getFullYear().toString()
      }
      this.updateDisabled()
      this.showSeason = true
    },
    updateDisabled() {
      const month = new Date().getMonth()
      let day = new Date().getFullYear().toString()
      if (day == this.year) {
        this.disabled = {
          "1": false,
          "2": month < 3,
          "3": month < 6,
          "4": month < 9
        }
      } else {
        this.disabled = {
          "1": false,
          "2": false,
          "3": false,
          "4": false
        }
      }

    }
  }
}
</script>

<style scoped lang='less'>
.bgCard {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0);
  z-index: 999;
}

.box-card {
  width: 220px;
  padding: 0 3px;
  margin-top: 10px;
  position: fixed;
  z-index: 9999;
  border: 1px solid var(--border) !important;
  box-shadow: 0 2px 12px 0 var(--boxShadow);
}

.common-quarter {
  width: 40%;
  color: var(--fontColorRegular);

  &:hover {
    color: var(--themeColor);
  }
}

.quarter-one,
.quarter-three {
  float: left;
}

.quarter-two,
.quarter-four {
  float: right;
}

.text-item {
  text-align: center;

  & + .text-item {
    margin-top: 20px;
  }
}

.quarter-block {
  display: flex;
  flex-direction: column;
}

.is-active {
  color: var(--themeColor);
  border: hidden;
  font-weight: 700;
}

.el-input {
  width: 100% !important;
}

.is-disabled.common-quarter {
  background: var(--fontColorDisabled) !important;
  color: var(--fontColorSecondary) !important;
  opacity: 0.6 !important;
}

/deep/ .el-picker-panel__icon-btn {
  margin-top: -5px;
}
</style>
