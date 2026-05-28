<template>
  <div class="costManagement">
    <div class="content_top">
      <div class="energys">
        <el-tooltip effect="dark" :content="energyType.name" placement="top" v-for="energyType in energyList"
                    :key="energyType.key">
          <el-button :class="actEnergy == energyType.energyId ? 'act' : 'noact'" size="small"
                     :disabled="energyType.key != 'electric'" @click="clickEnergy(energyType)">
            <svg-icon :icon-class="actEnergy == energyType.energyId ? energyType.icon : energyType.iconAct"
                      class-name="operIcon"/>
          </el-button>
        </el-tooltip>
        <template v-if="radio == 1">
          <el-date-picker key="picker_range" class="date-input" v-model="dateRange" type="monthrange"
                          :picker-options="pickeroptions" range-separator="至" value-format="yyyy-MM"
                          start-placeholder="开始月份"
                          :clearable="false" :editable="false" @change="changeDate" end-placeholder="结束月份">
          </el-date-picker>
        </template>
        <el-date-picker class="date-input" :format="format" :value-format="format" :picker-options="pickeroptions"
                        v-else-if='radio == 4' v-model="monthDateValue" type="month" placeholder="选择月"
                        :clearable="false"
                        @change="changeDate"></el-date-picker>
        <el-date-picker v-else class="date-input" :format="format" :value-format="format"
                        :picker-options="pickeroptions" key="picker_month" v-model="dateRange" type="month"
                        placeholder="选择月"
                        :editable="false" :clearable="false" @change="changeDate"></el-date-picker>
      </div>
      <div class="top_tabs">
        <p v-if="isSupportPrice" @click="goPriceList">电价设置</p>
        <p v-if="isSupportNeed" @click="goPriceList">申报需量设置</p>
        <el-radio-group v-model="radio" @input="radioChange">
          <el-radio-button label="1">总览分析</el-radio-button>
          <el-radio-button label="2">电度电费</el-radio-button>
          <template v-for="item in topTypeList">
            <el-radio-button v-if="item.name!= '电度电费'" :key="item.id" :label="typeListMap[item.name]">{{
                item.name
              }}
            </el-radio-button>
          </template>
          <!-- <el-radio-button v-for="type in topTypeList" :key="type.id" :label="typeListMap[type.name]">
            {{type.name}}
          </el-radio-button> -->
        </el-radio-group>
      </div>
    </div>
    <overview-electric :time-data="dateRange" :filter-data="filter" v-if="radio == 1"></overview-electric>
    <degree-electric :time-data="dateRange" :filter-data="filter" v-else-if="radio == 2"
                     @checkChange="handleCheck"></degree-electric>
    <div v-else class="content_bot">
      <iw-tree-collapse class="assets-tree">
        <assetsTree ref="assetsTree" class="searchTree" :data="sysdomainList" :defaultExpandAll="true"
                    :checkStrictly="true" :default-check-keys="defaultCheckList" :showCheckbox="true"
                    @getCheckeds="handleCheckChange"/>
      </iw-tree-collapse>
      <div class="content_bot_right scrollWarrp" :style="{
          height: radio == 3 && !basicElectricObj.showed ? '100%' : 'calc(100% - 10px)',
          margin: radio == 3 && !basicElectricObj.showed ? '-10px 10px 0 0' : '0 10px 0 0'
        }">
        <div class="rigth_header">
          <basicElectricEcharts v-if="radio == 3 && basicElectricObj.showed" :time-data="monthDateValue"
                                :basicTopData="basicTopData">
          </basicElectricEcharts>
          <forceElectricEcharts v-loading="loading" v-if="radio == 4 && forceElectricObj != null"
                                :time-data="monthDateValue" :forceElectricObj="forceElectricObj">
          </forceElectricEcharts>
          <div class="nodata" style="height: 312px;" v-if="radio == 4 && forceElectricObj == null">暂无数据</div>
        </div>
        <div class="rigth_table">
          <overviewElectricTable v-if="radio == 1"></overviewElectricTable>
          <degreeElectricTable v-if="radio == 2"></degreeElectricTable>
          <basicElectricTable v-if="radio == 3" :time-data="monthDateValue" :basicElectricObj="basicElectricObj"
                              :domainCodeList="domainCodeList" :basicTopData="basicTopData">
          </basicElectricTable>
          <forceElectricTable v-loading="loading" v-if="radio == 4" :domainCodeList="domainCodeList"
                              :time-data="monthDateValue" :forceElectricObj="forceElectricObj">
          </forceElectricTable>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {DatePicker, Tooltip} from "element-ui"
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"
import {find, flatten, map} from "lodash"
import {ENERGY_TYPE} from "utils/constants"
import IwTreeCollapse from "components/iw/iwTreeCollapse.vue"
import assetsTree from "../common/tree/commonEquipmet/assetsTree"
import basicElectricEcharts from "./components/basicElectricEcharts.vue"
import forceElectricEcharts from "./components/forceElectricEcharts.vue"
import overviewElectricTable from "./components/overviewElectricTable.vue"
import degreeElectricTable from "./components/degreeElectricTable.vue"
import basicElectricTable from "./components/basicElectricTable.vue"
import forceElectricTable from "./components/forceElectricTable.vue"
import OverviewElectric from "view/costManagement/components/overviewElectric.vue"
import DegreeElectric from "view/costManagement/components/degreeElectric.vue"

export default {
  name: "costManagement",
  components: {
    DegreeElectric,
    OverviewElectric,
    elTooltip: Tooltip,
    elDatePicker: DatePicker,
    basicElectricEcharts,
    forceElectricEcharts,
    overviewElectricTable,
    degreeElectricTable,
    basicElectricTable,
    forceElectricTable,
    IwTreeCollapse,
    assetsTree
  },
  data() {
    return {
      loading: false,
      pickeroptions: {
        disabledDate: (time) => {
          if (!time) {
            return false
          }
          let now = new Date()
          let year = now.getFullYear()
          let month = now.getMonth() + 1
          let firstDay = new Date(year, month - 1, 1).getDate()
          let startDay = new Date(year, month - 1, firstDay - 1)
          return time.getTime() > startDay.getTime()
        }
      },
      format: "yyyy-MM",
      energyList: [],
      timeValue: "",
      radio: 1,
      sysdomainList: [],
      actEnergy: "",
      filter: {
        type: "3",
        endTimeStr: "",
        startTimeStr: ""
      },
      dateRange: "",
      monthDateValue: "",
      defaultCheckList: [],
      domainCodeList: [],
      forceElectricObj: {},
      basicElectricObj: {},
      basicTopData: {},
      topTypeList: [],
      typeListMap: {
        "电度电费": 2,
        "基本电费": 3,
        "力调电费": 4
      }
    }
  },
  mounted() {
    this.getEnergyType()
    this.getTopTypeList()
    this.getTree()
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getSelectmenu"]),
    isSupportPrice() {
      let buttons = []
      if (this.getSelectmenu?.routeUrl === this.$route.path) {
        buttons = this.getSelectmenu.button
      } else {
        let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
        buttons = find(children, ["routeUrl", this.$route.path])?.button || []
      }
      return find(buttons, ["menuName", "电价设置"])
    },
    isSupportNeed() {
      let buttons = []
      if (this.getSelectmenu?.routeUrl === this.$route.path) {
        buttons = this.getSelectmenu.button
      } else {
        let children = flatten(this.getSelectmenu?.children?.map(child => ([child, ...(child.children || [])])))
        buttons = find(children, ["routeUrl", this.$route.path])?.button || []
      }
      return find(buttons, ["menuName", "申报需量设置"])
    }
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    goPriceList() {
      this.$router.push({name: "energyUnitPrice"})
    },
    handleCheck(data) {
      this.$set(this.filter, "domainList", data)
    },
    getTopTypeList() {
      http(api.getElectricType, {projectId: this.getStationCode}).then(res => {
        this.topTypeList = res
      })
    },
    changeDate() {
      if (this.radio == 1) {
        this.filter.startTimeStr = this.dateRange[0]
        this.filter.endTimeStr = this.dateRange[1]
      } else if (this.radio == 3) {
        this.monthDateValue = this.dateRange
        this.getBaseTable()
        this.getQueryBasicCharge()
      } else if (this.radio == 4) {
        this.getFactorAllData()
        this.dateRange = this.monthDateValue
      } else {
        this.filter.startTimeStr = this.dateRange
        this.filter.endTimeStr = this.dateRange
        this.monthDateValue = this.dateRange
      }
    },
    radioChange(type) {
      this.getTree()
      this.dateRange = []
      this.filter.startTimeStr = ""
      this.filter.endTimeStr = ""
      this.radio = type
      let curD = new Date()
      let curY = curD.getFullYear()
      let curMonth = curD.getMonth()
      let month = curMonth == 0 ? curY - 1 + "-" + "01" :
        curY + "-" + "01"//((curMonth - 2) < 10 ? "0" + (curMonth - 2) : (curMonth - 2))
      if (type == 1) {
        this.dateRange.push(month)
        const endDate = curMonth == 0 ? curY - 1 + "-" + "12" : curY + "-"
            + ((curMonth + 1) < 10 ? "0" + curMonth : curMonth)
        this.dateRange.push(endDate)
        this.filter.startTimeStr = month
        this.filter.endTimeStr = endDate
        this.monthDateValue = endDate
        this.$set(this.filter, "domainList", [])
      } else {
        const nowDate = curMonth == 0 ? curY - 1 + "-" + "12" : curY + "-"
            + ((curMonth + 1) < 10 ? "0" + curMonth : curMonth)
        if (this.monthDateValue != nowDate) {
          this.dateRange = this.monthDateValue
          this.filter.startTimeStr = this.monthDateValue
          this.filter.endTimeStr = this.monthDateValue
        } else {
          this.monthDateValue = nowDate
          this.dateRange = nowDate
          this.filter.startTimeStr = nowDate
          this.filter.endTimeStr = nowDate
        }
        if (this.radio == 3) {
          this.getBaseTable()
          this.getQueryBasicCharge()
        }
        if (this.radio == 4) {
          this.getFactorAllData()
        }
      }
    },
    getEnergyType() {
      // 能源类型
      http(api.EnergyProjectEnergyType, {projectId: this.getStationCode}).then((res) => {
        this.$nextTick(() => {
          for (let item in res) {
            ENERGY_TYPE[res[item].energyType].energyId = res[item].energyId
            if (res[item].energyName.indexOf("电") != -1 ||
                res[item].energyName.indexOf("水") != -1 ||
                res[item].energyName.indexOf("燃气") != -1 ||
                res[item].energyName.indexOf("蒸汽") != -1) {
              ENERGY_TYPE[res[item].energyType].unit = res[item].units
              ENERGY_TYPE[res[item].energyType].energyFlag = res[item].energyFlag
              this.energyList.push(ENERGY_TYPE[res[item].energyType])
            }
          }
          if (this.energyList.length) {
            this.actEnergy = this.energyList[0].energyId
            this.$set(this.filter, "energyName", this.energyList[0].name)
            this.$set(this.filter, "energyId", this.energyList[0].energyId)
            this.$set(this.filter, "unit", this.energyList[0].unit)
          }
        })
      }).finally(() => {
        this.radioChange(1)
      })
    },
    clickEnergy(item) {
      this.actEnergy = item.energyId
      this.$set(this.filter, "energyName", item.name)
      this.$set(this.filter, "energyId", item.energyId)
      this.$set(this.filter, "unit", item.unit)
      this.getTree()
    },
    getTree() {
      let params = {
        projectId: this.getStationCode,
        energyId: this.actEnergy
      }
      http(api.getWhTree, params).then((res) => {
        this.sysdomainList = res
        this.defaultCheckList = this.getAllKeys(res) || []
        this.domainCodeList = this.getAllKeys(res) || []
        this.$emit("onSearch", this.filters)
      })
    },
    getAllKeys(res) {
      const ids = this.flattenNew(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    flattenNew(arr, result = [], cateDomainTreeVoList) {
      for (let item of arr) {
        result.push(item)
        if (Array.isArray(item[cateDomainTreeVoList])) {
          for (let ele of item[cateDomainTreeVoList]) {
            result.push(ele)
          }
        }
      }
      return result
    },
    // 力调电费/基本电费 选择节点树
    handleCheckChange(data) {
      if (data.length > 0) {
        this.domainCodeList = []
        for (let i in data) {
          if (data[i].domainCode) {
            this.domainCodeList.push(data[i].domainCode)
          }
        }
        if (this.radio == 4) {
          this.getFactorAllData()
        } else if (this.radio == 3) {
          this.getBaseTable()
          this.getQueryBasicCharge()
        }
      } else {
        if (this.radio == 4) {
          this.forceElectricObj = null
          console.log(this.forceElectricObj, "this.forceElectricObj")
        } else if (this.radio == 3) {
          this.basicElectricObj = {}
          this.basicTopData = {}
        }
      }
    },
    // 基本电费
    getBaseTable() {
      this.cancelRequest(api.getBaseTable.url)
      let params = {
        projectId: this.getStationCode,
        time: this.dateRange,
        domainCodeList: this.domainCodeList?.length > 0 ? this.domainCodeList : this.defaultCheckList
      }
      http(api.getBaseTable, params).then((res) => {
        this.basicElectricObj = res
      })
    },
    //基本电费queryBasicCharge
    getQueryBasicCharge() {
      let params = {
        projectId: this.getStationCode,
        time: this.dateRange,
        domainCodeList: this.domainCodeList?.length > 0 ? this.domainCodeList : this.defaultCheckList
      }
      http(api.queryBasicCharge, params).then((res) => {
        this.basicTopData = res
      })
    },
    // 获取力调电费
    getFactorAllData() {
      this.loading = true
      let params = {
        projectId: this.getStationCode,
        time: this.monthDateValue,
        domainCodeList: this.domainCodeList?.length > 0 ? this.domainCodeList : this.defaultCheckList
      }
      http(api.getFactorAllData, params).then((res) => {
        this.forceElectricObj = res
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    }
  }
}
</script>

<style scoped lang="less">
.costManagement {
  width: 100%;
  height: 100%;
  overflow: hidden;


  .content_top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;

    .energys {
      display: flex;

      .act {
        width: 40px;
        height: 40px;
        border-radius: 4px;
        border: 1px solid var(--themeColor) !important;
        background: var(--themeColorAlpha10Per);
      }

      .noact {
        width: 40px;
        height: 40px;
        border-radius: 4px;
        background: var(--backgroundWhole);
      }

      .operIcon {
        width: 16px;
        height: 16px;
      }

      .el-date-editor.el-input,
      .el-date-editor.el-input__inner {
        margin-left: 20px;
        background: var(--background1stLvContainer) !important;
      }
    }

    .top_tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;

      p {
        font-family: PingFangSC, PingFang SC;
        font-weight: 500;
        font-size: 14px;
        color: var(--themeColor);
        margin-right: 16px;
        cursor: pointer;
      }
    }
  }

  .content_bot {
    width: 100%;
    height: calc(100% - 70px);
    display: flex;
    justify-content: space-between;

    .assets-tree {
      width: 340px;
      box-sizing: border-box;
      height: 100%;
      flex-shrink: 0;
      margin-right: 16px;
      border-radius: 8px;
      border-top: 1px solid var(--border);
      border-right: 1px solid var(--border);

      .tree {
        border-right: 1px solid var(--border);
      }
    }

    .content_bot_right {
      display: flex;
      flex-direction: column;
      height: calc(100% - 10px);
      flex: 1;
      overflow-y: scroll;
      margin: 0 10px 0 0;

      .rigth_header {
        // height: 47%;
        background: var(--background1stLvContainer);
        border-radius: 8px;
        margin-bottom: 12px;
      }

      .rigth_table {
        flex: 1;
        // height: 55%;
        background: var(--background1stLvContainer);
        border-radius: 8px;
      }
    }
  }

}

.date-input {

  /deep/ .el-input__inner,
  .el-textarea__inner {
    background: var(--background1stLvContainer) !important;
  }
}

/deep/ .el-radio-button__inner {
  background: var(--background1stLvContainer);
  border: 1px solid var(--border);
  border-right: none;
  color: var(--fontColorRegular);
}

/deep/ .el-radio-button:first-child .el-radio-button__inner {
  border-left: 1px solid var(--border) !important;
}

/deep/ .el-radio-button:last-child .el-radio-button__inner {
  border-right: 1px solid var(--border) !important;
}

::v-deep .iw-collapse .collapse-button {
  position: absolute;
  right: -16px;
}

.nodata {
  height: 312px;
  line-height: 312px;
  text-align: center;
}
</style>
