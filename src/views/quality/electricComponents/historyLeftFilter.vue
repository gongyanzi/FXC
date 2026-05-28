<template>
  <div class="filter-bar">
    <div class="searchTop">
      <div class="item">
        <span class="label">日期选择</span>
        <el-date-picker v-if="formData.powerParamType <= 3" class="dataType" v-model="formData.dateList"
          format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="daterange" range-separator="至"
          start-placeholder="开始时间" end-placeholder="结束时间" :picker-options="pickerOptions"
          @change="search($event, 0)" key="dataType" @blur="setpickerMinDate">
        </el-date-picker>
        <el-date-picker v-if="formData.powerParamType >= 4" v-model="formData.dateList" class="dataType"
          type="date" placeholder="选择日期" :picker-options="pickerOptions" @change="search" key="date">
        </el-date-picker>
      </div>
      <div class="item">
        <span class="label">电力参数</span>
        <div class="dataType checkContent">
          <div v-for="item in lists" :key="item.id" class="checkboxs"
            :class="formData.powerParamType == item.id ? 'checkboxsActive' : ''"
            @click="checkboxsClick(item.id)">
            <svg-icon :icon-class="item.iconClass" class-name="icon"/>
            <span>{{ item.title }}</span>
          </div>
        </div>
      </div>
      <div v-if="formData.powerParamType == 4" class="item">
        <span class="label">谐波参数</span>
        <div class="dataType checkContent">
          <el-select v-model="formData.waveTypes" clearable placeholder="选择谐波参数" @change="search($event, 1)"
            style="width: 100%;">
            <el-option v-for="item in waveTypeLists" :key="item.value" :value="item.value" :label="item.label">
            </el-option>
          </el-select>
        </div>
      </div>
      <div v-if="formData.powerParamType == 4" class="item">
        <span class="label">三相电压</span>
        <div class="dataType checksBox">
          <el-checkbox-group v-model="waveCodes" @change="search($event, 2)">
            <el-checkbox :label="1">A相</el-checkbox>
            <el-checkbox :label="2">B相</el-checkbox>
            <el-checkbox :label="3">C相</el-checkbox>
            <el-checkbox v-if="formData.waveTypes == 1" :label="4">N相</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div v-if="formData.powerParamType == 4" class="item">
        <span class="label">谐波次数</span>
        <div class="dataType checkContent">
          <el-select v-model="formData.waveTimes" clearable multiple collapse-tags @change="search" placeholder="选择谐波次数"
            style="width: 100%;">
            <el-option v-for="item in waveTimeLists" :key="item" :value="item" :label="item + '次'">
            </el-option>
          </el-select>
        </div>
      </div>
    </div>
    <divider></divider>
    <div class="searchBot">
      <el-input v-model="formData.searchValue" class="searchBotItem" placeholder="请输入搜索内容" clearable
        :maxlength="30" suffix-icon="el-icon-search" @input="search($event, 3)"/>
      <div class="collapseBox scrollWarrp">
        <el-collapse :value="collapseActive">
          <el-collapse-item v-for="area in areaList" :key="area.domainCode" :name="area.domainCode">
            <template slot="title">
              <svg-icon icon-class="lx" class-name="icon"/>
              <span class="iconTitle">{{ area.domainName }}</span>
            </template>
            <div class="botItem" v-for="item in area.areaListResList" :key="item.domainCode"
              :class="{'botItemActive': botTreeData.domainCode == item.domainCode}"
              @click="collapseClick(item)">
              <svg-icon icon-class="frequency" class-name="itemImg"/>
              <div class="itemContent">
                <div class="itemContentTop">
                  <span>{{ item.domainName }}</span>
                  <div class="isCheck"></div>
                </div>
                <div class="itemContentBot">
                  <svg-icon icon-class="location" class-name="icon"/>
                  <span>{{ item.domainPath == null ? "--" : item.domainPath }}</span>
                </div>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import {Checkbox, CheckboxGroup, collapse, collapseItem, DatePicker, divider} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "FilterBar",
  props: {
    tabType: String,
    filters: Object,
    areaList: Array,
    botTreeData: Object
  },
  components: {
    elCheckboxGroup: CheckboxGroup,
    elCheckbox: Checkbox,
    elDatePicker: DatePicker,
    divider,
    elCollapse: collapse,
    elCollapseItem: collapseItem
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    collapseActive(){
      return this.areaList.length > 0 ? this.areaList[0].domainCode : ""
    }
  },
  data() {
    return {
      formData: {},
      pickerMinDate: null,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
        }
      },
      lists: [
        {id: 1, iconClass: "deviation", title: "电压偏差"},
        {id: 2, iconClass: "frequency", title: "频率偏差"},
        {id: 3, iconClass: "three", title: "三相不平衡"},
        {id: 4, iconClass: "harmonic", title: "谐波"},
        {id: 5, iconClass: "decline1", title: "电压波动"},
        {id: 6, iconClass: "interrupt1", title: "电压闪变"}
      ],
      waveTypeLists: [{value: 1, label: "电流"}, {value: 2, label: "电压"}],
      waveCodes: [1, 2, 3, 4],
      waveTimeLists: [] // 谐波次数列表
    }
  },
  mounted() {
    this.formData = JSON.parse(JSON.stringify(this.filters))
    // this.formData.dateList = []
    // this.formData.dateList.push(this.getDateStr(-6, this.typeDate))
    // this.formData.dateList.push(this.getDateStr(0, this.typeDate))
    this.formData.powerParamType = 3 // 现在默认三相
  },
  methods: {
    setpickerMinDate() {
      this.pickerMinDate = null
    },
    getDateForm(dd) { 
      let y = dd.getFullYear() 
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    // 获取电能质量获取谐波次数
    getTimes(){
      http(api.getWaveTimes, {breakerCode: "1705440446620688384"}).then(timesRes => {
        let lists = []
        for(let i = 1;i < timesRes; i ++){
          lists.push(i)
        }
        this.waveTimeLists = lists
      })
    },
    getDateStr(AddDayCount) { 
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear() 
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    // 选择电力参数
    checkboxsClick(id) {
      this.formData.searchValue = ""
      this.formData.powerParamType = id
      if(this.formData.powerParamType == 3){
        let timeList = []
        timeList.push(this.getDateStr(-6, this.typeDate))
        timeList.push(this.getDateStr(0, this.typeDate))
        this.formData.dateList = timeList
      }else if(this.formData.powerParamType == 4){
        this.formData.dateList = this.getDateStr(0, this.typeDate)
        this.getTimes()
      }
      this.$emit("changeType", id)
    },
    // 条件搜索
    search(e, type){
      if(type == 0){
        this.$emit("filtersSearch", this.formData, "", "", true)
      }else if(type != 3){
        if(type == 1){
          this.formData.waveCodes = e == 1 ? [1, 2, 3, 4] : [1, 2, 3]
          this.waveCodes = this.formData.waveCodes
        }else if(type == 2){
          this.formData.waveCodes = e
        }else{
          this.formData.waveCodes = this.waveCodes
        }
        this.$emit("filtersSearch", this.formData)
      }else{
        this.$emit("filtersSearch", this.formData, "", true)
      }
    },
    // 选择配电室里的回路
    collapseClick(row) {
      this.$emit("collapseClick", row)
    }
  }
}
</script>

<style scoped lang="less">
.filter-bar {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--background1stLvContainer);
  overflow: hidden;

  .searchTop {
    padding: 0 16px;

    .item {
      display: flex;
      width: 100%;
      margin-top: 16px;

      /deep/ .label {
        line-height: 40px;
      }

      .label {
        margin-right: 16px;
        font-size: 14px;
        color: var(--fontColorTitle);
      }

      .dataType {
        width: calc(100% - 72px);

        /deep/ .el-range-editor--small.el-input__inner,
        /deep/ .el-input--small .el-input__inner {
          height: 40px;
        }

        /deep/ .el-range-separator {
          line-height: 32px;
        }

        /deep/ .el-radio-button {
          width: 110px;
        }


        /deep/ .el-radio-button__inner {
          width: 110px;
          padding: 12px 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-left: 1px solid #DCDFE6;
          border-radius: 5px;
        }

        /deep/ .is-active {
          .el-radio-button__inner {
            background: var(--themeColorAlpha10Per);
            border-left: 1px solid var(--border);
            color: var(--themeColor);
          }
        }

        .checkboxs {
          width: 112px;
          height: 38px;
          background: var(--infoBtnColorHover);
          border: 1px solid var(--border);
          border-radius: 4PX;
          padding: 0 5px;
          margin-top: 15px;
          font-size: 14px;
          display: flex;
          align-items: center;
          cursor: pointer;

          .icon {
            width: 16px;
            height: 16px;
            color: var(--themeColor);
            margin-right: 4px;
          }
        }

        .checkboxs:nth-child(-n+2) {
          margin-top: 0;
        }

        .checkboxs:hover {
          background: var(--themeColorAlpha10Per);
          border: 1px solid var(--themeColor);
          color: var(--themeColor);
          font-weight: bold;
        }

        .checkboxsActive {
          background: var(--themeColorAlpha10Per);
          border: 1px solid var(--themeColor);
          color: var(--themeColor);
          font-weight: bold;
        }
      }

      .checkContent{
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
      }

      .checksBox{
        border: 1px solid var(--border);
        border-radius: 4px;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        padding: 0 8px;
        /deep/ .el-checkbox-group{
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;

          .el-checkbox{
            margin-right: 0;
          }
        }
      }
    }
  }

  /deep/ .el-divider {
    background-color: var(--border);
  }
}

.searchBot {
  width: 100%;
  flex: 1;
  padding: 0 16px 16px 16px;
  background: var(--background1stLvContainer);
  margin-left: 0 !important;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  
  .searchBotItem{
    width: 100%;
    margin-bottom: 16px;
  }
  .collapseBox {
    width: calc(100% + 32px);
    padding: 0 16px 0 16px;
    position: relative;
    left: -16px;
    flex: 1;
    overflow: auto;

    .icon {
      width: 16px;
      height: 16px;
      margin-right: 8px;
    }

    .iconTitle {
      color: var(--fontColorTitle);
      font-size: 16px;
    }

    .botItem {
      width: 100%;
      padding: 16px;
      background: var(--infoBtnColorHover);
      border: 1px solid var(--border);
      border-radius: 4px;
      box-sizing: border-box;
      margin-bottom: 10px;
      display: flex;
      cursor: pointer;

      .itemImg {
        width: 40px;
        height: 40px;
        opacity: .4;
        margin-right: 16px;
      }

      .itemContent {
        flex: 1;

        .itemContentTop {
          width: 100%;
          color: var(--fontColorTitle);
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;

          span{
            flex: 1;
            margin-right: 16px;
            line-height: 24px;
          }

          .isCheck {
            width: 16px;
            height: 16px;
            border: 2px solid var(--checkboxBorder);
            border-radius: 50%;
            box-sizing: border-box;
          }
        }

        .itemContentBot {
          width: 100%;
          color: var(--fontColorSecondary);
          font-size: 14px;
          line-height: 20px;

          .icon {
            width: 14px;
            height: 14px;
            margin-right: 0;
            position: relative;
            top: 1px;
          }
        }
      }
    }

    .botItem:hover {
      background: var(--themeColorAlpha10Per);
      border-color: var(--themeColor);

      .itemContent {
        .itemContentTop {
          .isCheck {
            border: 5px solid var(--themeColor);
          }
        }
      }
    }

    .botItem:nth-last-child(1) {
      margin-bottom: 0;
    }

    .botItemActive {
      background: var(--themeColorAlpha10Per);
      border-color: var(--themeColor);

      .itemContent {
        .itemContentTop {
          .isCheck {
            border: 5px solid var(--themeColor);
          }
        }
      }
    }
  }

  /deep/ .el-collapse {
    border-top: none;
    border-bottom-color: var(--border);
    .el-collapse-item__arrow{
      margin-right: 0;
    }
  }

  /deep/ .el-collapse-item__header {
    border-bottom: none;
  }

  /deep/ .el-collapse-item__wrap {
    border-bottom: none;
  }
}
</style>
