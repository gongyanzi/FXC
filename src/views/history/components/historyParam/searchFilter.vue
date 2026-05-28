<template>
  <div class="router-con">
    <div class="search">
      <el-date-picker type="daterange" class="search-inp" @change="searchClick" v-model="filter.dateList"
       range-separator="至" style="width: 100%;" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :clearable="false" 
       :picker-options="pickerOptions" start-placeholder="开始时间" end-placeholder="结束时间" @blur="setpickerMinDate" />
      <div class="search-inp types" placeholder="请选择类型" @click="dialogVisible=!dialogVisible">
        <div class="place" v-if="checkName.length==0">请选择</div>
        <div class="min" v-if="checkName.length<=3">
          <span class="tags" v-for="item in checkName" :key="item.groupName">{{ item.groupName }}
          <span @click.stop="clickDelete(item)">x</span>
          </span>
        </div>
        <div class="min" v-else>
          <span class="tags" v-for="item in checkName.slice(0,3)" :key="item.groupName">{{ item.groupName }}
          <span @click.stop="clickDelete(item)">x</span></span>
          <span class="tags" @click.stop="dialogVisible=!dialogVisible">+{{ checkName.length-3 }}</span>
        </div>
      </div>
      <transition name="fade">
        <div class="checks" v-show="dialogVisible&&phaseCurrent.length">
          <div class="checkList scrollWarrp">
            <div class="check-content" v-for="(item,index) in phaseCurrent" :key="index">
              <div class="check-name">{{item?.groupTagName}}</div>
              <el-checkbox-group v-model="checkLists">
                <el-checkbox v-for="(i, indexs) in item?.confVoList" :checked="i.sortFlag?true:false"
                 :key="indexs" :label="i">
                  {{i.groupName }}</el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
          <div class="footer">
            <el-button size="small" @click="cleanUps">清除选择</el-button>
            <el-button size="small" @click="close">取消</el-button>
            <el-button size="small" type="primary" @click="searchClick">确定</el-button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>
<script>
import {DatePicker, Checkbox, CheckboxGroup} from "element-ui"
import api from "api"
import http from "http"
export default {
  components: {
    elDatePicker: DatePicker,
    elCheckboxGroup: CheckboxGroup,
    elCheckbox: Checkbox
  },
  data() {
    return {
      cleanUp: false,
      dialogVisible: false,
      pickerMinDate: null,
      pickerOptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today = new Date(new Date().toLocaleDateString())
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime()// 直接return需要禁止的选择的日期
        }
      },
      group: [],
      controlType: "",
      tableList: [],
      phaseCurrent: [],
      checkLists: [],
      checkName: [],
      filter: {
        checkList: [],
        dateList: []
      }
    }
  },
  created() {
    this.filter.dateList.push(this.getDateStr(-6))
    this.filter.dateList.push(this.getDateStr(0))
  },
  watch: {
    filterDatas: {
      deep: true,
      immediate: true,
      handler() {
        this.checkLists = []
        this.filter.checkList = []
        this.checkName = []
        this.phaseCurrent = []
        this.dialogVisible = false
        if (!this.filterDatas?.breakerCode) {
          return
        }
        http(api.historyParameterPointList, {breakCode: this.filterDatas.breakerCode}).then(res => {
          this.$nextTick(() => {
            this.searchCode(res)
          })
        })
      }
    }
  },
  props: {
    filterDatas: Object
  },
  methods: {
    cleanUps(){
      this.checkName = []
      this.filter.checkList = []
      this.checkLists = []
      this.dialogVisible = !this.dialogVisible
      this.$emit("searchClicks", this.filter)
    },
    clickDelete(item){
      this.checkName = this.checkName.filter(items=>items != item)
      this.filter.checkList = this.filter.checkList.filter(i=>i != item.groupCode)
      this.checkLists = this.checkLists.filter(i=>i.groupCode != item.groupCode)
      this.$emit("searchClicks", this.filter)
    },
    close() {
      let groupCodes = []
      for(let i in this.checkLists){
        groupCodes.push(this.checkLists[i].groupCode)
      }
      const resultArray = groupCodes.filter(item => !this.filter.checkList.includes(item))
      for(let i in this.checkLists){
        for(let j in resultArray){
          if(this.checkLists[i].groupCode == resultArray[j]){
            this.checkLists.splice(i, 1)
          }
        }
      }
      this.cleanUp = false
      this.dialogVisible = false
    },
    searchClick() {
      if(this.cleanUp){
        this.checkLists = []
      }
      console.log(this.checkLists, "00000")
      this.filter.checkList = []
      this.checkName = []
      this.dialogVisible = false
      this.checkLists.forEach(item => {
        this.filter.checkList.push(item.groupCode)
        this.checkName.push(item)
      })
      this.$emit("searchClicks", this.filter)
    },
    searchCode(res) {
      for (let i in res) {
        if (res[i].confVoList.length) {
          this.filter.checkList.push(res[i].confVoList[0].groupCode)
          this.checkName.push(res[i].confVoList[0])
          console.log( this.checkName, res)
          this.phaseCurrent = res || []
          this.$emit("searchClicks", this.filter)
          return
        }
      }
    },
    getDateStr(AddDayCount) {
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear()
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    setpickerMinDate() {
      this.pickerMinDate = null
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  height: 100%;
  border: none;
  padding: 0;
  display: flex;
  justify-content: space-between;
}
.search {
  width: 100% !important;
  display: flex;
  padding-top: 16px;
  .search-inp {
    width: 240px !important;
    margin-right: 16px;
  }
  .types {
    min-width: 240px;
    width: auto !important;
    border: 1px solid var(--border);
    height: 40px;
    line-height: 40px;
    border-radius: 4px;
    padding: 0 10px;
    .tags {
      background: var(--background2ndLvContainer) !important;
      border: 1px solid var(--border) !important;
      color: var(--fontColorTitle);
      padding: 3px 5px;
      border-radius: 4px;
      margin-right: 8px;
        cursor: pointer;
      span{
        margin-left: 4px;
        color: var(--fontColorSecondary);
      }
    }
    .place {
      color: var(--fontColorSecondary);
    }
  }
  .checks {
    padding: 8px 24px 24px;
    width: 688px;
    position: absolute;
    top: 140px;
    left: 790px;
    background: var(--background1stLvContainer);
    z-index: 2001;
    box-shadow: 0px 0px 10px 0px var(--boxShadow);
    .checkList {
      max-height: 500px;
      overflow: auto;
    }
    .check-content {
      .check-name {
        font-size: 16px;
        line-height: 16px;
        margin: 16px 0;
        color: var(--fontColorSecondary);
      }
      /deep/.el-checkbox {
        width: 130px;
      }
    }
    .footer {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
.fade-enter-active, .fade-leave-active {
  transition: opacity .5s; /* 定义过渡属性及持续时间 */
}
 
.fade-enter, .fade-leave-to {
  opacity: 0; /* 定义起始值和结束值 */
}
/deep/.is-checked {
  .el-checkbox__label {
    color: var(--themeColor) !important;
  }
}
</style>
