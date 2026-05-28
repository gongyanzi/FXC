<template>
  <div class="flexTin">
    <span v-if="type.setType===0">{{ valueDatas || "--" }}</span>
    <el-input size="small" v-else-if="type.setType===1" v-model="valueData" @blur="change"/>
    <el-switch size="small" v-else-if="type.setType===2"
               v-model="valueDataswitch"
               active-text="启用"
               inactive-text="禁用"
               active-color="var(--themeColor)"
               inactive-color="var(--border)"
               @change="switchChange">
    </el-switch>
    <template v-else-if="type.setType===9">
      <el-button type="text" @click="download">下载</el-button>
      <el-button
          class="operation"
          size="small"
          type="text"
          @click="deleteData"
      >
        <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
      </el-button>
    </template>
    <template v-else-if="type.setType===3">
      <el-date-picker v-if="inputData.pointValueType === 'date'" v-model="valueData"
                      style="width: 300px" size="small"
                      format="yyyy-MM-dd" value-format="yyyy-MM-dd" @change="updata"/>
      <el-input size="small" v-else v-model="valueData" :type="inputData.pointValueType" @change="updata"
                :maxlength="50" style="width: 300px"
                @input="lengthFun"
      />
    </template>
  </div>
</template>

<script>
import {DatePicker} from "element-ui"

export default {
  name: "isInput",
  props: {
    type: {
      type: Object
    },
    inputData: {
      type: Object
    },
    activeName: {
      type: String
    },
    apis: {
      type: Object
    },
    index: {
      type: Number
    }
  },

  data() {
    return {
      valueData: "",
      valueDataswitch: false
    }
  },
  components: {
    elDatePicker: DatePicker
  },
  computed: {
    valueDatas() {
      return this.inputData[this.type.prop]
    }

  },
  mounted() {
    this.getValue()
  },
  methods: {
    lengthFun() {
      if (this.valueData.length > 10 && this.inputData.pointValueType === "number") {
        this.valueData = this.valueData.slice(0, 10)
      }

    },
    change() {
      const {pointId, ebId, pointCode} = this.inputData
      const api = this.apis[this.activeName]
      this.$emit("saveOrUpdateBreakerPointInfo", {[this.type.prop]: this.valueData, pointId, ebId, pointCode, api, index: this.index})
    },
    switchChange() {
      const {pointId, ebId} = this.inputData
      const api = "saveOrUpdateBreakerPointInfo"
      this.$emit("saveOrUpdateBreakerPointInfo", {enableFlag: this.valueDataswitch ? 1 : 0, pointId, ebId, api, index: this.index})
    },
    updata() {
      const {pointCode} = this.inputData
      this.$emit("updateConfigureParameters", {[this.type.prop]: this.valueData || "", pointCode})
    },
    deleteData() {
      this.$emit("deleteData", this.inputData)
    },
    download() {
      this.$emit("download", this.inputData)
    },
    getValue(){
      if(this.inputData.pointValueType === "date"
          && this.type.setType === 3
          && this.inputData[this.type.prop]?.indexOf("-") == "-1"){
        this.valueData = ""
      }else{
        this.valueData = this.inputData[this.type.prop]
      }
      this.valueDataswitch = this.inputData[this.type.prop] ? true : false
    }
  },
  watch: {
    inputData: {
      handler() {
        this.getValue()
      },
      deep: true
    }
  }

}
</script>

<style lang="less" scoped>
.flexTin {
  display: flex;
  align-items: center;
}
</style>
