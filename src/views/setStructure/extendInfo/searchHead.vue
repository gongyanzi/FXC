<template>
  <div class="phcEquipmentBinding">
    <div class="operation-row showGYRadios" v-if="dataGatherArr.length > 0">
      <el-tabs v-model="queryType" class="tabs">
        <el-tab-pane :label="item.dictValue" :name="item.dictKey" v-for="(item) in dataGatherArr"
         :key="item.dictKey"></el-tab-pane>
      </el-tabs>
      <div class="searchAndHandle" v-if="showSearchForm">
        <iw-input-with-select v-model="searchValue" :options="energyTypes" input-placeholder="请输入设备名称检索"
                              select-placeholder="能源类型" clearable :max-length="30" :select-disabled="!!energyType"/>
        <el-button class="operation" @click="handleEquipment">
          <svg-icon icon-class="allIcon" class-name="operation-icon"/>
          关联设备
        </el-button>
      </div>
    </div>
    <div class="operation-row radioGroup">
      <el-radio-group v-model="phcTypeValue" class="phcType" v-if="showChooseType"
                    @change="handlePhcChange">
      <el-radio :label="item.value" v-for="(item, index) in chooseTypeArr" :key="index">{{ item.label }}</el-radio>
    </el-radio-group>
    <div class="searchAndHandle" v-if="showSearchForm && dataGatherArr.length === 0">
        <iw-input-with-select v-model="searchValue" :options="energyTypes" input-placeholder="请输入设备名称检索"
                              select-placeholder="能源类型" clearable :max-length="30" :select-disabled="!!energyType"/>
        <el-button class="operation" @click="handleEquipment">
          <svg-icon icon-class="allIcon" class-name="operation-icon"/>
          关联设备
        </el-button>
      </div>
    </div>
  </div>
  
</template>

<script>
import IwInputWithSelect from "components/iw/iwInputWithSelect.vue"
import {TabPane, Tabs} from "element-ui"
import {mapGetters} from "vuex"
import {isEmpty} from "lodash"
import api from "api"
import http from "http"

export default {
  name: "searchHead",
  props: {
    chooseType: {
      default: () => {
        return []
      }
    },
    dataGatherArr: {
      default: () => {
        return []
      }
    },
    type: {}, //查询入口 dataCollection：（数据采集） 空：光伏/充电桩
    showSearchForm: Boolean, //是否展示搜索
    showChooseType: Boolean, //是否展示选择方式
    energyType: {
      default: () => {
        return ""
      }
    },

    chooseTypeValue: {}, //初始选择方式值
    defaultProps: {}//选择方式props
  },
  components: {
    IwInputWithSelect,
    elTabs: Tabs,
    elTabPane: TabPane
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      isShowModal: false,
      phcTypeValue: "",
      queryType: "",
      energyTypes: [],
      searchValue: {
        select: "",
        input: ""
      },
      chooseTypeArr: []
    }
  },
  mounted(){
    this.phcTypeValue = this.chooseTypeValue
    this.initChooseType()
    this.loadEnergyTypes()
    this.searchValue.select = this.energyType
  },
  watch: {
    dataGatherArr: {
      handler() {
        this.queryType = this.dataGatherArr?.[0]?.dictKey || ""
      },
      immediate: true
    },
    queryType() {
      this.handleQueryTypeChange()
    },
    searchValue: {
      deep: true,
      handler(val){
        this.$emit("getSearchForm", val)
      }
    },
    chooseTypeValue(val){
      this.phcTypeValue = val
    },
    chooseType: {
      deep: true,
      handler(){
        this.initChooseType()
      }
    },
    energyType(val){
      this.searchValue.select = val
    }
  },
  methods: {
    loadEnergyTypes() {
      http(api.queryEnergyTypeList, {projectId: this.getStationCode})
        .then(res => {
          this.energyTypes = res?.map(type => ({...type, value: type.energyType, label: type.energyName}))
        })
    },
    initChooseType(){
      if(!isEmpty(this.defaultProps)){
        this.chooseTypeArr = []
        this.chooseType.map(item => {
          this.chooseTypeArr.push({
            label: item[this.defaultProps.label],
            value: item[this.defaultProps.value]
          })
        })
       
      }else{
        this.chooseTypeArr = this.chooseType
      }
    },
    handlePhcChange(val) {
      this.$emit("handleChooseType", val)
    },
    handleEquipment(){
      this.$emit("handleEquipment", true)
    },
    handleQueryTypeChange(){
      this.$emit("handleQueryTypeChange", this.queryType)
      this.searchValue.input = ""
    }
  }
}
</script>

<style scoped lang="less">
.phcEquipmentBinding {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .typeRadios {
    margin-left: 20px;
  }
  /deep/ .el-radio-group {
    height: 16px;
  }
}
.bindingList{
  padding: 0!important;
}
.showGYRadios {
    justify-content: space-between;
  }

  .phcType {
    margin: 16px 0;
  }


  .operation-row{
    display: flex;
    align-items: center;
    // margin-bottom: 10px;
    justify-content: space-between;

    .searchAndHandle {
      display: flex;

      .operation {
        margin-left: 16px;
      }
    }

    .tabs {

      /deep/ .el-tabs__item {
        font-size: 16px;
      }

      /deep/ .el-tabs__header {
        margin-bottom: 0;
      }
    }

    .input-with-select {
      width: 320px;
    }

    /deep/ .el-select {
      width: 110px;
    }

    .operation-icon {
      height: 14px;
      width: 14px;
      margin-right: 4px;
    }
  }
  .operation-button {
    margin: 4px 0;
  }
.radioGroup{
  display: flex;
  justify-content: space-between;
}
</style>
