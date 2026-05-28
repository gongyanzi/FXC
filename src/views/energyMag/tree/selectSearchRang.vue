<template>
  <div class="filter-bar">
    <div class="searchTop">
      <div class="item">
        <span class="label">能源类型</span>
        <div class="energys">
          <el-tooltip effect="dark" :content="energyType.energyName" placement="top" v-for="energyType in energyList"
                      :key="energyType.energyId">
            <el-button size="small" :disabled="energyType.disabled" :class="actEnergy==energyType.energyId?'act':''"
                       @click="clickEnergy(energyType)">
              <svg-icon :icon-class="actEnergy==energyType.energyId?energyType.icon:energyType.iconAct"
                        class-name="operIcon"/>
            </el-button>
          </el-tooltip>
        </div>
      </div>
      <div class="item">
        <span class="label">日期范围</span>
        <el-date-picker class="dataType" v-model="filters.dateList" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
        </el-date-picker>
      </div>
      <div class="item">
        <span class="label">显示模式</span>
        <div class="date-types dataType">
          <el-radio @change="getDataType" v-for="type in domainMode" :key="type.value" v-model="filters.modelType" :label="type.value">{{ type.label }}</el-radio>
        </div>
      </div>
      <div class="item">
        <span class="label">显示数据</span>
        <div class="date-types dataType">
          <el-checkbox-group v-model="filters.dataTypes">
            <el-checkbox v-for="type in showData" :key="type.value" :label="type.value">{{ type.label }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "api"
import {CheckboxGroup, DatePicker, Tooltip} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "FilterBar",
  props: {
    itemEn: {
      type: Boolean,
      default: false
    }
  },
  components: {
    elTooltip: Tooltip,
    elDatePicker: DatePicker,
    elCheckboxGroup: CheckboxGroup
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      actEnergy: "",
      energyList: [],
      filters: {
        dataTypes: ["0", "1"],
        modelType: "0",
        dateList: [],
        energyName: "",
        energyId: "",
        unit: ""
      },
      domainMode: [
        {
          value: "0",
          label: "按区域"
        },
        {
          value: "1",
          label: "按台区"
        }
      ],
      showData: [
        {
          value: "0",
          label: "数值"
        },
        {
          value: "1",
          label: "占比"
        }
      ]
    }
  },
  created() {
    this.gettime()
    // 能源类型
    http(api.EnergyProjectEnergyType, {projectId: this.getStationCode}).then((res) => {
      this.$nextTick(() => {
        for (let item in res) {
          if (res[item].energyType == "electric") {
            res[item].icon = "energy1"
            res[item].iconAct = "energyAct1"
            this.actEnergy = res[item].energyId
            this.filters.energyName = res[item].energyName
            this.filters.energyId = res[item].energyId
            this.filters.unit = res[item].units
          } else if (res[item].energyType == "water") {
            res[item].icon = "energy2"
            res[item].iconAct = "energyAct2"
          } else if (res[item].energyType == "gas") {
            res[item].icon = "energy3"
            res[item].iconAct = "energyAct3"
          } else if (res[item].energyType == "steam") {
            res[item].icon = "energy4"
            res[item].iconAct = "energyAct4"
          }
          if (res[item].energyType == "electric" ||
            res[item].energyType == "water" ||
            res[item].energyType == "gas" ||
            res[item].energyType == "steam") {
            this.energyList.push({...res[item], disabled: res[item].energyFlag == 0 ? true : false})
          }
          
        }
        if(res.length == 0){
          this.filters.hasError = true
          this.$emit("search", this.filters)
        }
      })
    }).catch(()=>{
      this.filters.hasError = true
      this.$emit("search", this.filters)
    })
  },
  methods: {
    getDataType(type){
      console.log(type)
      if(type == "1"){
        this.showData = [
          {
            value: "0",
            label: "数值"
          }
        ]
        this.filters.dataTypes = ["0"]
      }else{
        this.showData = [
          {
            value: "0",
            label: "数值"
          },
          {
            value: "1",
            label: "占比"
          }
        ]
        this.filters.dataTypes = ["0", "1"]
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
    gettime() {
      this.filters.dateList = [this.getDateStr(-6), this.getDateStr(0)]
    },
    // 选择能源类型
    clickEnergy(item) {
      this.actEnergy = item.energyId
      this.filters.energyName = item.energyName
      this.filters.energyId = item.energyId
      this.filters.unit = item.units
      if(item.energyName.indexOf("电") != -1 ){
        this.domainMode = [
          {
            value: "0",
            label: "按区域"
          },
          {
            value: "1",
            label: "按台区"
          }
        ]
        
      }else{
        this.domainMode = [
          {
            value: "0",
            label: "按区域"
          }
        ]
      }
    }
  },
  watch: {
    filters: {
      deep: true,
      handler() {
        this.$emit("search", this.filters)
      }
    }
  }
}
</script>

<style scoped lang="less">
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
  flex-direction: column;

  /deep/ .el-checkbox__input.is-checked {
    .el-checkbox__inner {
      background: var(--themeColor) !important;

      &::after {
        border-color: #fff !important;
      }
    }
  }

  .searchTop {
    padding: 0 16px;

    .item {
      display: flex;
      width: 100%;
      align-items: center;
      margin-top: 16px;

      .label {
        margin-right: 16px;
        font-size: 14px;
        color: var(--fontColorTitle);
      }

      .energys {
        display: flex;

        /deep/ .el-button--small {
          padding: 7px;
        }

        .operIcon {
          width: 24px;
          height: 24px;
        }

        .act {
          border: 1px solid var(--themeColor);
          background: var(--themeColorAlpha10Per);
        }
      }

      .date-types {
        border: 1px solid var(--border);
        box-sizing: border-box;
        line-height: 38px;
        padding-left: 16px;
        padding-right: 12px;
        border-radius: 4px;
      }

      .dataType {
        width: calc(100% - 72px);
        height: 40px;

        /deep/ .el-range-editor--small.el-input__inner,
        /deep/ .el-input--small .el-input__inner {
          height: 40px;
        }

        /deep/ .el-range-separator {
          line-height: 32px;
        }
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
    padding: 0 16px;
    flex: 1;
    border-top: 1px solid var(--border);
    margin-top: 24px;
    padding-top: 24px;
    padding-bottom: 16px;
    overflow: auto;
  }
}

/deep/ .el-radio {
  margin-right: 18px;
}

/deep/ .el-radio:last-child {
  margin-right: 0;
}
</style>
