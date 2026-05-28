<template>
  <div class="filter-content">
    <energy-date-selector :energyModes="energyList" :timeList="timeList" @search="search" @changeEnergy="changeEnergy">
      <template slot="searchItem">
        <div class="searchItem">
          <span>分析维度</span>
          <div class="checkBox">
            <el-radio-group v-model="apis" @change="changeModeDate" class="">
              <el-radio v-for="(item,index) in dateModes" :key="index" :label="item.value" :value="item.value">
                {{ item.key }}
              </el-radio>
            </el-radio-group>
          </div>
        </div>
      </template>
      <template slot="lastItem">
        <div class="searchItem">
          <span>数据标签</span>
          <!-- <el-cascader v-model="value" :options="list1" clearable collapse-tags :props="{multiple:true}"
                       @change="handleChange"></el-cascader> -->
          <el-select class="dataType" @change="changeLabel" collapse-tags placeholder="数据标签" multiple clearable v-model="value">
            <el-option-group v-for="group in list1" :key="group.value+'group'" :label="group.label">
              <el-option v-for="item in group.children" :key="item.value" 
              :label="item.label" :value="item.value">
              </el-option>
            </el-option-group>
          </el-select>
        </div>
      </template>
    </energy-date-selector>
    <assetsTree :loading="loading" ref="assetsTree" class="searchTree" showTopChecked :checkStrictly="true" :default-check-keys="defaultCheckList"
                :defaultExpandAll="false" :data="enertyTree" :tree-props="defaultProps" :showCheckbox="true"
                @getCheckeds="handleCheckChange" :default-expanded-keys="defaultExpandKeys"/>
  </div>
</template>

<script>
//import {Cascader} from "element-ui"
import EnergyDateSelector, {TIME_LIST} from "@/components/select/energyDateSelector"
import assetsTree from "../../common/tree/commonEquipmet/assetsTree.vue"
import api from "api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {includes, map} from "lodash"
import {ENERGY_TYPE} from "../../../utils/constants"

export const TIME_LIST2 = [{value: "05", key: "年"}]
export const TIME_LIST3 = [{value: "01", key: "日"},
  {value: "02", key: "周"},
  {value: "03", key: "月"},
  {value: "04", key: "季度"}]

export default {
  name: "analyseLeftFilter",
  components: {
    assetsTree,
    EnergyDateSelector
  },
  data() {
    return {
      energyList: [],
      timeList: TIME_LIST,
      dateModes: [
        {
          key: "分时",
          value: "timeSharing"
        },
        {
          key: "环比",
          value: "ringRatio"
        },
        {
          key: "同比",
          value: "yearOnYear"
        }
      ],
      filters: {
        apis: "timeSharing",
        name: "分时分析"
      },
      apis: "timeSharing",
      tag: -1,
      shareScopeEnd: [],
      firstType: null,
      list1: [],
      defaultProps: {
        children: "cateDomainTreeVoList",
        label: "domainCode"
      },
      value: [],
      filterData: {},
      enertyTree: [],
      defaultCheckList: [],
      loading: false,
      defaultExpandKeys: []
    }
  },
  watch: {
    value() {
      const labelType = !this.value.length ? "" : this.firstType ? this.list1[0].value : this.list1[1].value
      this.filters = {...this.filters, labelType, dataLabels: this.value, domainCodes: []}
      this.$refs.assetsTree.keywords = ""
      this.getAnalysisTree()
    },
    filters() {
    }
  },
  mounted() {
    this.getEnergeType()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    ...mapMutations("login", ["cancelRequest"]), 
    getEnergeType() {
      // 能源类型
      http(api.EnergyProjectEnergyType, {projectId: this.getStationCode}).then((res) => {
        const defaultList = ["electric", "water", "gas", "steam", "compressed_air"]
        this.$nextTick(() => {
          for (let item in res) {
            if (includes(defaultList, res[item].energyType)) {
              ENERGY_TYPE[res[item].energyType].energyId = res[item].energyId
              ENERGY_TYPE[res[item].energyType].value = res[item].energyType
              ENERGY_TYPE[res[item].energyType].unit = res[item].units
              ENERGY_TYPE[res[item].energyType].energyType = res[item].energyType
              ENERGY_TYPE[res[item].energyType].disabled = res[item].energyFlag == 0 ? true : false
              //res[item].energyType == "electric" ? this.energyList.splice(0, 0, ENERGY_TYPE[res[item].energyType]) :
              this.energyList.push(ENERGY_TYPE[res[item].energyType])
            }
          }
          this.filters.energyType = this.energyList[0].energyType
        })
        if(res.length == 0){
          this.filters.hasError = true
          this.$emit("filterChange", this.filters)
        }
      }).catch(()=>{
        this.filters.hasError = true
        this.$emit("filterChange", this.filters)
      })
    },
    getAnalysisTree() {
      this.cancelRequest(api.getAnalyseTree.url)
      let obj = {
        energyType: this.filters.energyType,
        projectId: this.getStationCode,
        labelType: this.filters.labelType,
        dataLabels: this.filters.dataLabels
      }
      this.loading = true
      http(api.getAnalyseTree, obj).then(res => {
        if(res.length == 0){
          this.enertyTree = []
          this.defaultCheckList = []
          this.defaultExpandKeys = undefined
        }else{
          this.enertyTree = res
          this.defaultExpandKeys = res[0]?.domainCode ? [res[0].domainCode] : undefined
          this.defaultCheckList =  this.$refs.assetsTree.treeCheckStrictly
            ? this.getAllKeysNew(res) : this.getAllKeys(res) || []
        }
        this.filters = {...this.filters, domainCodes: this.defaultCheckList}
        this.$emit("filterChange", this.filters)
        this.loading = false
      }).catch(()=>{
        this.filters.hasError = true
        this.$emit("filterChange", this.filters)
      }).finally(() => {
        this.loading = false
      })
    },
    flatten(arr) {
      return arr.reduce((result, item) => {
        return result.concat(
          item,
          Array.isArray(item.cateDomainTreeVoList) ? this.flatten(item.cateDomainTreeVoList) : []
        )
      }, [])
    },
    getAllKeys(res) {
      const ids = this.flattenNew(res)
      return map(ids, "domainCode")
    },
    getAllKeysNew(res) {
      const ids = this.flatten(res, [], "cateDomainTreeVoList")
      return map(ids, "domainCode")
    },
    flattenNew(arr, result = []){
      for (let item of arr) {
        result.push(item)
        if (Array.isArray(item.cateDomainTreeVoList)) {
          for(let ite of item.cateDomainTreeVoList){
            result.push(ite)
          }
        }
      }
      return result
    },
    getLabels() {
      this.cancelRequest(api.getAnalyseDataLabels.url)
      let obj = {
        energyType: this.filters.energyType,
        projectId: this.getStationCode
      }
      http(api.getAnalyseDataLabels, obj).then(res => {
        this.list1 = res || []
      })
    },
    changeEnergy(data){
      this.filters = {...this.filters, ...data}
      this.shareScopeEnd = []
      this.filters.labelType = ""
      this.filters.dataLabels = []
      this.firstType = null
      this.value = []
      this.list1 = []
      this.getLabels()
    },
    search(data) {
      if(this.filters.energyType != "" && this.filters.energyType && this.filters.energyType != data.energyType){
        this.filters = {...this.filters, ...data}
        this.value = []
        this.shareScopeEnd = []
        this.filters.labelType = ""
        this.filters.dataLabels = []
        this.firstType = null
        // this.getLabels()
      }
      this.filters = {...this.filters, ...data}
      if(this.filters.energyType && this.filters.energyUnit){
        this.getAnalysisTree()
      }
    },
    changeModeDate(mode) {
      this.timeList = []
      if (mode === "yearOnYear") {
        this.timeList = TIME_LIST2
      }else if(mode == "ringRatio"){
        this.$nextTick(()=>{
          this.timeList = TIME_LIST3
        })
      } else {
        this.$nextTick(() => {
          this.timeList = TIME_LIST
        })
      }
      this.filters.apis = mode
      let nameOBJ = this.dateModes.find((array) => array.value === mode)
      this.name = nameOBJ.key + "分析"
      this.filters.name = nameOBJ.key + "分析"
    },
    // 左侧查询条件触发
    onSearch(data) {
      this.filterData = data
    },
    changeLabel(value){
      const firstList = map(this.list1[0]?.children, "value")
      const endList = map(this.list1[1]?.children, "value")
      let changeFlag = false
      let nowItem = []
      let firstItem = []
      if(this.shareScopeEnd.length == 0){
        this.value = value
        this.firstType = includes(firstList, value[0])
      }else{
        this.value.forEach((item)=>{
          if(this.firstType){
            if(includes(endList, item)){
              // 一级标签不同
              changeFlag = true
              firstItem.push(item)
            }
          }else{
            if(includes(firstList, item)){
              // 一级标签不同
              changeFlag = true
              firstItem.push(item)
            }
          }
        })
      }
      if (changeFlag && firstItem.length) {
        this.value = firstItem
        this.firstType = includes(firstList, value[value.length - 1])
        this.shareScopeEnd = []
      } else if (!changeFlag && nowItem.length) {
        this.value = nowItem
      }
      this.shareScopeEnd = this.value
    },
    handleChange(value) {
      let changeFlag = false
      let nowItem = []
      let firstItem = []
      if (this.shareScopeEnd.length == 0) {
        this.value = value
      } else {
        // 与原数组比对
        this.value.forEach((item) => {
          if (item[0] !== this.shareScopeEnd[0][0]) {
            // 一级标签不同
            changeFlag = true
            firstItem.push(item)
          }
        })
      }
      if (changeFlag && firstItem.length) {
        this.value = firstItem
      } else if (!changeFlag && nowItem.length) {
        this.value = nowItem
      }
      this.shareScopeEnd = this.value
    },
    // 选择树
    handleCheckChange(data) {
      this.filters = {...this.filters, domainCodes: map(data, "domainCode").filter(item=>item != "")}
      this.$emit("filterChange", this.filters)
    }
  }
}
</script>

<style lang="less" scoped>
.checkBoxGroup {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

/deep/ .el-cascader__tags {
  left: 12px;
}

.searchTree {
  // padding: 0 16px;
  padding-top: 24px;
  // border-top: 1px solid var(--border);
  overflow: hidden;
  flex: 1;
  height: 100%;
}

.filter-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/deep/ .el-cascader__tags .el-tag .el-icon-close {
  // background: var(--background1stLvContainer) !important;
  background: var(--infoBtnColorHover);
  font-size: 16px;
  color: var(--fontColorSecondary);
  padding-top: 4px;

  &:hover {
    color: var(--fontColorSecondary);
  }
}

/deep/ .el-tag.el-tag--info {
  background: var(--infoBtnColorHover);
  border: 1px solid var(--border) !important;
}
</style>
