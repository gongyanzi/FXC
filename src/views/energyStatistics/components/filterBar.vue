<template>
  <div class="filter-bar">
    <div class="searchTop">
      <div class="item" v-if="itemEn">
        <span class="label">能源类型</span>
        <div class="energys">
          <el-tooltip effect="dark" :content="energyType.name" placement="top" v-for="energyType in energyList" :key="energyType.key">
            <el-button size="small" :disabled="!energyType.energyFlag" :class="actEnergy==energyType.energyId?'act':''" @click="clickEnergy(energyType)">
              <svg-icon :icon-class="actEnergy==energyType.energyId?energyType.icon:energyType.iconAct" class-name="operIcon" />
            </el-button>
          </el-tooltip>
        </div>
      </div>
      <div class="item">
        <span class="label">日期范围</span>
        <div class="date-types">
          <el-radio v-for="item in dateTypes" :key="item.value" v-model="typeDate" :label="item.value" 
          @change="changeDateType(item)">
            {{ item.label }}
          </el-radio>
        </div>
      </div>
      <div class="item">
        <span class="label">时间选择</span>
        <el-date-picker v-if="typeDate!='0'" :picker-options="{ disabledDate }" class="dataType" 
        :format="dateType.format" :value-format="dateType.valueFormat" :key="dateType.type" 
        :type="dateType.type" :clearable="false" :editable="false" v-model="dateRange" @change="timeChange" 
        start-placeholder="开始时间" end-placeholder="结束时间" />
        <yearRangeSelect class="dataType" v-if="typeDate=='0'" :value="dateMethodDetail" @change="changeYear" />
      </div>
      <div class="item" v-if="!itemEn">
        <span class="label">数据标签</span>
        <el-select class="dataType" collapse-tags placeholder="数据标签" multiple clearable 
        v-model="roleName" @change="changeRoom()">
          <el-option-group v-for="group in domainTypes" :key="group.id" :label="group.domainTypeName">
            <el-option v-for="item in group.children" :key="item.id" :label="item.domainTypeName" 
            :value="item.domainType">
            </el-option>
          </el-option-group>
        </el-select>
      </div>
      <div class="item" v-if="itemEn">
        <span class="label">选择节点</span>
        <iw-select-tree-with-tags :tree-data="domainList" class="dataType" 
        :defaultSelected="defaultSelected" @checkChange="getcheckedlist2" />
      </div>
    </div>
    <reportTree :loading="loading" class="searchTree" :data="enertyTree" ref="tree" v-if="itemEn" :showCheckbox="true"  
      :defaultExpandAll="defaultExpandAll" :checkStrictly="false" showTopChecked
      :default-check-keys="defaultCheckLists" @changeCheckNode="handleCheckChange" />
    <assetsTree :loading="loading" ref="assetsTree" class="searchTree" :data="sysdomainList" showTopChecked 
      :defaultExpandAll="defaultExpandAll" :checkStrictly="true" :default-expanded-keys="defaultExpandKeys"
      v-else :default-check-keys="defaultCheckList" :showCheckbox="true" @getCheckeds="handleCheckChange1" 
      :onlyCheckTwo="true"/>
  </div>
</template>
<script>
import api from "api"
import dayjs from "dayjs"
import {DatePicker, Tooltip} from "element-ui"
import {map} from "lodash"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import IwSelectTreeWithTags from "../../../components/iw/iwSelectTreeWithTags"
import {ENERGY_TYPE} from "../../../utils/constants"
import yearRangeSelect from "../../common/yearRangeSelect/yearRangeSelect"
import reportTree from "./reportTree"
import assetsTree from "../../common/tree/commonEquipmet/assetsTree"

export default {
  name: "FilterBar",
  props: {
    itemEn: {
      type: Boolean,
      default: false
    },
    fromType: {
      type: Number,
      default: 0
    }
  },
  components: {
    elTooltip: Tooltip,
    elDatePicker: DatePicker,
    reportTree,
    assetsTree,
    yearRangeSelect,
    IwSelectTreeWithTags
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    dateTypes(){
      const compreList = [
        {label: "时", value: "3", type: "date", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd"},
        {label: "日", value: "2", type: "daterange", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd"},
        {label: "月", value: "1", type: "monthrange", format: "yyyy-MM", valueFormat: "yyyy-MM"},
        {label: "年", value: "0", type: "years", format: "yyyy", valueFormat: "yyyy"}
      ]
      const daypartingList = [
        {label: "日", value: "2", type: "daterange", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd"},
        {label: "月", value: "1", type: "monthrange", format: "yyyy-MM", valueFormat: "yyyy-MM"},
        {label: "年", value: "0", type: "years", format: "yyyy", valueFormat: "yyyy"}
      ]
      return this.fromType == 0 ? compreList : daypartingList
    }
  },
  data() {
    return {
      defaultCheckLists: [],
      defaultCheckList: [],
      defaultExpandAll: false,
      roleName: [],
      dateMethodDetail: [],
      defaultSelected: [],
      flag: false,
      actEnergy: "",
      energyList: [],
      domainList: [],
      sysdomainList: [],
      enertyTree: [],
      codeList: [],
      typeDate: "3", //默认选择时
      filters: {
        type: "3",
        endTimeStr: "",
        startTimeStr: "",
        cascadeFlag: false
      },
      filter: {},
      dateRange: "",
      dateType: {label: "时", value: "3", type: "date", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd"},
      domainTypes: [],
      loading: false,
      defaultExpandKeys: []
    }
  },
  created() {
    if(this.fromType == 0){
      if (this.typeDate == "3") {
        this.dateRange = dayjs(new Date()).format(dayjs(new Date()).format("YYYY-MM-DD"))
        this.timeChange()
      }
    }else{
      this.typeDate = "2"
      this.filter.type = "2"
      this.changeDateType({label: "日", value: "2", type: "daterange", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd"})
    }
    // 数据标签
    http(api.specifyList, {projectId: this.getStationCode}).then((res) => {
      let obj = [{
        // domainTypeName: this.itemEn ? "负荷等级" : "房间类型",
        domainTypeName: "房间类型",
        id: "01",
        domainType: "parent01",
        children: res
      }]
      this.domainTypes = obj
    })
    if (this.itemEn) {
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
        if(res.length == 0){
          this.filters.hasError = true
          this.$emit("onSearch", this.filters)
        }

      }).catch(()=>{
        this.filters.hasError = true
        this.$emit("onSearch", this.filters, this.filter)
      })
    }
    // this.searchTree()
    this.changeRoom()
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]),
    disabledDate(date) {
      const today = new Date(new Date().toLocaleDateString())
      return date.getTime() > today.getTime()
    },
    // 综合用能选择节点树
    handleCheckChange1(data, flag) {
      this.filters.domainCodeList = []
      for (let i in data) {
        if (data[i].domainCode) {
          this.filters.domainCodeList.push(data[i].domainCode)
        }
      }
      this.filters.cascadeFlag = flag
      this.$emit("onSearch", this.filters, this.filter)
    },
    searchTree() {
      this.loading = true
      this.sysdomainList = []
      this.$set(this.filters, "domainCodeList", [])
      let params = {
        isContainParentPath: true,
        roomTypeList: this.roleName ? this.roleName.join(",") : "",
        projectId: this.getStationCode
      }
      http(api.synthesisEnergyTree, params).then((res) => {
        this.filters.domainCodes = res.length ? [res[0].domainCode] : ""
        if (res.length == 0) {
          this.$set(this.filters, "domainCodeList", [])
        }
        this.$refs.assetsTree.keywords = ""
        this.sysdomainList = res
        this.defaultExpandKeys = res?.[0]?.domainCode ? [res[0].domainCode] : []
        this.defaultCheckList = this.$refs.assetsTree.treeCheckStrictly ? this.getAllKeysNew(res) : this.getRootKey(res) || []
        this.filters = {...this.filters, domainCodeList: this.defaultCheckList}
        this.$emit("onSearch", this.filters, this.filter)
        this.loading = false
      }).catch(() => {
        this.filters.hasError = true
        this.$emit("onSearch", this.filters, this.filter)
      }).finally(() => {
        this.loading = false  
      })
    },
    // 选择节点数据请求，选择数据标签，选择节点数据改变
    changeRoom() {
      this.$set(this.filters, "domainCodes", [])
      // this.$set(this.filters, "domainCodeList", [])
      if(this.itemEn){
        this.loading = true
        let params = {
          isContainParentPath: true,
          projectId: this.getStationCode,
          energyId: this.filter.energyId,
          roomTypeList: this.roleName ? this.roleName.join(",") : ""
        }
        http(api.useEnergyTree, params).then((res) => {
          this.filters.domainCodes = res.length ? [res[0].domainCode] : ""
          if (res.length == 0) {
            this.$set(this.filters, "domainCodes", [])
            this.$set(this.filters, "roleName", this.roleName)
            this.$set(this.filters, "snList", [])
          }
          this.domainList = res
          if (res.length) {
            this.defaultSelected = res[0]
          } else {
            this.defaultSelected = ""
          }
          this.loading = false
        }).catch(() => {
          this.filters.hasError = true
          this.$emit("onSearch", this.filters, this.filter)
        }).finally(() => {
          this.loading = false
        })
      }else{
        this.searchTree()
      }
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.cateDomainTreeVoList) ? this.flatten(item.cateDomainTreeVoList) : []
        )
      }, [])
    },
    getAllKeysNew(res) {
      const ids = this.flatten(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    getAllKeys(res) {
      const ids = this.flattenNew(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    getRootKey(res){
      if(res.length > 0){
        return [res[0].domainCode]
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
    flattenNew(arr, result = [], cateDomainTreeVoList) {
      for (let item of arr) {
        result.push(item)
        if (Array.isArray(item[cateDomainTreeVoList])) {
          for (let ite of item[cateDomainTreeVoList]) {
            result.push(ite)
          }
        }
      }
      return result
    },
    // 切换日期范围
    changeDateType(type) {
      this.filters.type = this.typeDate
      this.filters.startTimeStr = ""
      this.filters.endTimeStr = ""
      this.dateType = type
      this.dateRange = []
      this.dateMethodDetail = []
      if (this.typeDate == "3") {
        this.dateRange = dayjs(new Date()).format(dayjs(new Date()).format("YYYY-MM-DD"))
      } else if (this.typeDate == "2") {
        this.dateRange.push(this.getDateStr(-6, this.typeDate))
        this.dateRange.push(this.getDateStr(0, this.typeDate))
      } else if (this.typeDate == "1") {
        let curD = new Date()
        let curY = curD.getFullYear()
        let curMonth = curD.getMonth()
        let month = curMonth == 0 ? curY - 1 + "-" + "11" : curMonth == 1 ? curY - 1 + "-" + "12" : 
          curY + "-" + ((curMonth - 1) < 10 ? "0" + (curMonth - 1) : (curMonth - 1))
        this.dateRange.push(month)
        this.dateRange.push(curY + "-" + ((curMonth + 1) < 10 ? "0" + (curMonth + 1) : (curMonth + 1)))
      } else if (this.typeDate == "0") {
        let dates = dayjs(new Date()).format(dayjs(new Date()).format("YYYY"))
        this.dateMethodDetail.push("2023")
        this.dateMethodDetail.push(dates)
        this.dateRange = this.dateMethodDetail
      }
      if(this.typeDate != "0"){
        this.timeChange()
      }
    },
    // 时间选择
    timeChange() {
      if (this.typeDate == "3") {
        this.filters.startTimeStr = this.dateRange
        this.filters.endTimeStr = this.dateRange
      } else if (this.typeDate != "0") {
        this.filters.startTimeStr = this.dateRange[0]
        this.filters.endTimeStr = this.dateRange[1]
      } else {
        this.$set(this.filters, "startTimeStr", this.dateMethodDetail[0])
        this.$set(this.filters, "endTimeStr", this.dateMethodDetail[1])
      }
      this.$emit("onSearch", this.filters, this.filter)
    },
    changeYear(val) {
      this.typeDate = "0"
      this.dateMethodDetail = val
      this.dateRange = this.dateMethodDetail
      this.$set(this.filters, "startTimeStr", val[0])
      this.$set(this.filters, "endTimeStr", val[1])
      this.$emit("onSearch", this.filters, this.filter)
    },
    // 选择树
    handleCheckChange(codeList) {
      this.$set(this.filters, "snList", codeList)
      this.$emit("onSearch", this.filters, this.filter)
    },
    // 选中节点，节点和能源类型同时选中，请求树
    getcheckedlist2(node) {
      this.$set(this.filters, "domainCodes", [])
      if (node.domainName == "全选") {
        let arr = []
        for (let i in this.domainList[0].cateDomainTreeVoList) {
          arr.push(this.domainList[0].cateDomainTreeVoList[i].domainCode)
        }
        this.$set(this.filters, "domainCodes", arr)
        if (this.filter.energyId) {
          this.energyTree()
        }
      } else if (node) {
        this.$set(this.filters, "domainCodes", [node.domainCode])
        if (this.filter.energyId) {
          this.energyTree()
        }else{
          this.loading = false
        }
      } else {
        this.enertyTree = []
        this.loading = false
        this.$emit("onSearch", this.filters, this.filter)
      }
    },
    // 选择能源类型，节点和能源类型同时选中，请求树
    clickEnergy(item) {
      this.actEnergy = item.energyId
      this.$set(this.filter, "energyName", item.name)
      this.$set(this.filter, "energyId", item.energyId)
      this.$set(this.filter, "unit", item.unit)
      this.changeRoom()
      if (this.filters.domainCodes.length > 0) {
        this.energyTree()
      }

    },

    flattens(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.children) ? this.flattens(item.children) : []
        )
      }, [])
    },
    getAllKey(res) {
      const ids = this.flattens(res, [])
      return map(ids, "id")
    },
    getFirstChild(res){
      const ids = this.flattens([res[0].children[0]], [])
      return map(ids, "id")//.concat([res[0].id])
    },
    // 获取能源分项树
    energyTree() {
      this.cancelRequest(api.queryUseEnergySubBreaker.url)
      let params = {
        projectId: this.getStationCode,
        domainCodes: this.filters.domainCodes,
        energyId: this.filter.energyId,
        energyName: this.filter.energyName
      }
      this.loading = true
      http(api.queryUseEnergySubBreaker, params).then((res) => {
        this.enertyTree = [res]
        this.defaultCheckLists = this.getFirstChild([res]) || []//this.getAllKey([res]) || []
        this.filters = {...this.filters, snList: this.defaultCheckLists}
        this.$emit("onSearch", this.filters, this.filter)
        this.loading = false
      }).catch(() => {
        this.filters.hasError = true
        this.$emit("onSearch", this.filters, this.filter)
      }).finally(() => {
        this.loading = false 
      })
    }
  },
  watch: {
    filters: {
      deep: true,
      handler() {
        if (this.filters.startTimeStr && this.filters.endTimeStr) {
          // this.$emit("onSearch", this.filters, this.filter)
        }
      }
    },
    dateRange() {
      if (this.typeDate == "0") {
        this.dateRange = this.dateMethodDetail
      }
      this.$emit("timeChange", this.dateRange)
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .el-tag__close.el-icon-close {
  background: var(--infoBtnColorHover) !important;
  font-size: 16px;
}

/deep/ .el-select__tags {
  .el-tag {
    background: var(--infoBtnColorHover) !important;
    border: 1px solid var(--border) !important;
    color: var(--fontColorTitle);
  }
}

/deep/ .el-radio__inner {
  border: 1px solid var(--border) !important;
}

.filter-bar {
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  overflow: hidden;

  .searchTop {
    padding: 0 16px;

    .item {
      display: flex;
      width: 100%;
      height: 40px;
      align-items: center;
      margin-top: 16px;

      .label {
        margin-right: 16px;
        font-size: 14px;
        color: var(--fontColorTitle);
      }

      .energys {
        display: flex;

        div {
          width: 40px;
          height: 40px;
          border-radius: 4px;
          background: var(--backgroundWhole);
          margin-right: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .act {
          border: 1px solid var(--themeColor) !important;
          background: var(--themeColorAlpha10Per);
        }
      }

      .date-types {
        border: 1px solid var(--border);
        box-sizing: border-box;
        padding: 11px 16px;
        border-radius: 4px;
        display: flex;
        flex: 1;
      }

      .dataType {
        display: flex;
        flex: 1;
        justify-content: flex-start;
      }

      .domainNames {
        background: var(--backgroundWhole);
        padding: 0 8px;
        height: 40px;
        min-width: 60px;
        line-height: 40px;
        text-align: center;
        color: var(--fontColorTitle);
        font-size: 14px;
        border-radius: 4px;
        margin-right: 10px;
        cursor: pointer;
      }

      .act {
        border: 1px solid var(--themeColor);
        color: var(--themeColor);
        background: var(--themeColorAlpha10Per);
      }
    }
  }

  .searchTree {
    flex: 1;
    border-top: 1px solid var(--border);
    padding-top: 24px;
    margin-top: 24px;
    padding-bottom: 16px;
    overflow: auto;
  }
}

/deep/ .el-button--small {
  padding: 7px;
}

.operIcon {
  width: 24px;
  height: 24px;
}

/deep/ .assets-tree-wrapper {
  overflow: hidden;
  border-right: 0;
}

/deep/ .el-radio {
  margin-right: 10px;
}

/deep/ .el-radio:last-child {
  margin-right: 0;
}
</style>
