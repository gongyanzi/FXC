<template>
  <div class="phcEquipmentBinding">
    <search-head :chooseType="phcTypeArr" :dataGatherArr="dataGatherArr" 
    :showSearchForm="showSearchForm" :chooseTypeValue="phcTypeValue" :showChooseType="showChooseType"
    @handleChooseType="cbChooseType" @handleEquipment="handleEquipment" :energyType="energyType"
    @getSearchForm="cbSearchForm" @handleQueryTypeChange="handleQueryTypeChange"></search-head>
    <equipment-binding :domain="domain" :api-map="apiMap" energy-type="electric" modal-title="光伏" 
    ref="equipment" :queryType="queryType" class="bindingList"
    v-if="phcTypeValue || (queryType != 0 &&  phcTypeValue == 0)" 
    :gridConnectType="gridConnectType" :phcTypeValue="phcTypeValue"  :searchValue="searchValue" />
  </div>
  
</template>

<script>
import EquipmentBinding from "view/setStructure/components/equipmentBinding.vue"
import searchHead from "./searchHead.vue"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
export default {
  name: "phcEquipmentBinding",
  props: {
    domain: {},
    gridConnectType: {},
    phcType: {}
  },
  components: {
    EquipmentBinding,
    searchHead
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      apiMap: {
        queryBinds: api.queryBoundPhcBreakers,
        queryUnbinds: api.queryUnbindPhcBreakers,
        bathBind: api.batchBindPhcBreakers,
        batchUnbind: api.batchUnbindPhcBreakers
      },
      isShowModal: false,
      showChooseType: true,
      energyType: "electric",
      showSearchForm: false,
      phcTypeValue: 0,
      phcTypeArr: [{value: 0, label: "已接入系统的逆变器发电量总和"}, {
        value: 1,
        label: "从表装置获取"
      }],
      dataGatherArr: [],
      basicDataGatherArr: [],
      showGYRadios: true,
      queryType: "",
      energyTypes: [],
      searchValue: {
        select: "",
        input: ""
      }
    }
  },
  mounted(){
    this.getGatherArr()
  },
  watch: {
    gridConnectType(val){
      if( this.basicDataGatherArr.length === 0 ){
        this.getGatherArr()
      }else{
        this.handleGatherArr(val)
      }
    },
    phcTypeValue(val){
      if(val == 1){
        this.showSearchForm = true
      }else{
        this.showSearchForm = false
      }
    },
    phcType(val){
      if(!val && this.gridConnectType === "residual"){
        this.handlePhcChange(0)
      }
      this.phcTypeValue = parseInt(val) 
    }
  },
  methods: {
    cbChooseType(val){
      this.phcTypeValue = val
      this.$emit("getPhcType", val)
    },
    handlePhcChange(val){
      this.$emit("getPhcType", val)
    },
    handleEquipment(){
      if(this.$refs.equipment){
        this.$refs.equipment.dialogVisible = true
      }
    },
    handleQueryTypeChange(val){
      this.queryType = val
      if(val == 0){
        this.showChooseType = true
        if(this.phcTypeValue == 0){
          this.$nextTick(() => {
            this.showSearchForm = false
          })
        }
        
      }else{
        this.showChooseType = false
        this.showSearchForm = true
      }
    },
    cbSearchForm(val){
      this.searchValue = JSON.parse(JSON.stringify(val))
    },
    getGatherArr() {
      let that = this
      http(api.queryDictSubList, {dictCode: "resource"})
        .then(res => {
          this.basicDataGatherArr = res
          that.handleGatherArr(that.gridConnectType)
        })
    },
   
    handleGatherArr(val) {
      if (val === "full") {
        this.dataGatherArr = [this.basicDataGatherArr[2]]

      } else if (val === "residual") {
        this.dataGatherArr = this.basicDataGatherArr.slice(0, 3)
      } else {
        this.dataGatherArr = this.basicDataGatherArr.slice(0, 2)
      }
      this.queryType = this.dataGatherArr.length > 0 ? this.dataGatherArr[0].dictKey : ""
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

  .operation-button {
    margin: 4px 0;
  }
  .operation-row {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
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

</style>
