<template>
  <iw-drawer @close="handleClose" :title="this.from.energyPriceId?'编辑电度电价':'新增电度电价'" :visible="visible"
             size="45%">
    <el-form :inline="true" v-if="visible" :model="from" ref="dataForm" :rules="rules">
      <el-form-item label="计费周期" prop="time">
        <el-date-picker
            v-model="from.time"
            type="monthrange"
            range-separator="至"
            start-placeholder="开始时间"
            value-format="yyyy-MM"
            end-placeholder="结束时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="计费周期" prop="billingMode">
        <el-radio-group v-model="from.billingMode">
          <el-radio :label="item.key" :key="item.key" v-for="item in radioType">{{ item.name }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <br/>
      <el-form-item label="电价设置" class="tab-conent" :prop="isPrice">
        <iw-input-with-unit v-if="from.billingMode==='unified_pricing'" v-model="from.price" type="number" :decimalPoint="4"
                            placeholder="请输入单价" unit="元/kW·h" :max-length="10"/>
        <el-table v-else class="fixed-height" :height="200" :data="tableData" ref="multipleTable"
                  @selection-change="handleSelectionChange">
          <el-table-column
              type="selection"
              width="55"/>
          <el-table-column label="选择时段" prop="name">
            <template slot-scope="scope">
              <span :class="{'gray':disableSelect(scope.row)}">{{ scope.row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column label="单价（元/kW·h）" width="220px">
            <template slot-scope="scope">
              <iw-input-with-unit :disabled="disableSelect(scope.row)" size="mini" v-model="scope.row.price" type="number"
                                  :decimalPoint="4" placeholder="请输入单价"  :max-length="10"/>
            </template>
          </el-table-column>
          <el-table-column label="时间" prop="customerStageName" min-width="220px" >
            <div slot-scope="scope" class="timeList">
              <div v-for="(item,index) in scope.row.time" :key="index" class="flexTime">
                <el-time-picker
                    prefix-icon=""
                    class="beginTimes"
                    v-model="item.startTime"
                    placeholder="开始时间"
                    value-format="HH:mm"
                    format="HH:mm"
                    size="mini"
                    :disabled="disableSelect(scope.row)"
                >
                </el-time-picker>
                -
                <el-time-picker
                    clear-icon
                    size="mini"
                    prefix-icon=""
                    v-model="item.endTime"
                    placeholder="结束时间"
                    value-format="HH:mm"
                    format="HH:mm"
                    :disabled="disableSelect(scope.row)"
                >
                </el-time-picker>
                <div class="buttons">
                  <el-button class="button-green" icon="el-icon-circle-plus-outline" type="text"
                             @click="add(scope.row.time)"
                             v-if="index===0&&!disableSelect(scope.row)"></el-button>
                  <el-button class="button-red" icon="el-icon-remove-outline" type="text"
                             @click="del(scope.row.time,index)"
                             v-if="index!==0&&!disableSelect(scope.row)"></el-button>
                </div>
              </div>
            </div>

          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit">确认</el-button>
    </div>
  </iw-drawer>
</template>
<script>
import IwDrawer from "components/iw/iwDrawer"
import http from "http"
import api from "api"
import {DatePicker, Table, TableColumn, TimePicker} from "element-ui"
import iwInputWithUnit from "components/iw/iwInputWithUnit"
import {cloneDeep, filter, find} from "lodash"
import {mapGetters} from "vuex"

const priceMode = [
  {
    name: "统一电价",
    key: "unified_pricing"
  },
  {
    name: "阶梯电价",
    key: "tiered_pricing",
    time: ""
  }
]
// const
export default {
  name: "electricPriceDrawer",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    IwDrawer,
    elDatePicker: DatePicker,
    iwInputWithUnit,
    elTimePicker: TimePicker
  },
  props: {
    visible: Boolean,
    classification: String,
    type: String,
    areaObj: Object,
    editFrom: Object
  },
  data() {
    let isTableList = (rule, value, callback) => {
      if (this.multipleSelection.length && this.isPriceList) {
        callback()
      } else {
        callback(new Error("请勾选时段和输入正确单价"))
      }
    }
    return {
      value1: "",
      radioType: priceMode,
      from: {},
      tableData: [],
      multipleSelection: [],
      createAuthor: "测试",
      rules: {
        billingMode: [{required: true, message: "请选择计费模式", trigger: "change"}],
        time: [{required: true, message: "请选择计费周期", trigger: "change"}],
        price: [{required: true, message: "请输入电价", trigger: "blur"}],
        isTable: [{required: true, validator: isTableList, trigger: "blur"}]
      },
      tableTypeList: [
        {
          name: "尖时段",
          type: 1,
          price: "",
          time: [
            {
              startTime: "",
              endTime: ""
            }]
        },
        {
          name: "峰时段",
          type: 2,
          price: "",
          time: [{
            startTime: "",
            endTime: ""
          }]
        },
        {
          name: "平时段",
          type: 3,
          price: "",
          time: [{
            startTime: "",
            endTime: ""
          }]
        }, {
          name: "谷时段",
          type: 4,
          price: "",
          time: [{
            startTime: "",
            endTime: ""
          }]
        },
        {
          name: "深时段",
          type: 5,
          price: "",
          time: [{
            startTime: "",
            endTime: ""
          }]
        }
      ]
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    isPrice() {
      return this.from.billingMode === "unified_pricing" ? "price" : "isTable"
    },
    isPriceList() {
      let a = filter(this.multipleSelection, i => {
        return i.price && !this.isTime(i.time)
      })
      return a.length === this.multipleSelection.length
    }
  },
  mounted() {

  },
  methods: {
    isTime(list) {
      return find(list, ["endTime", "", "startTime", ""])
    },
    disableSelect(item) {
      return !find(this.multipleSelection, i => {
        return i.type == item.type
      })
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.from = {}
      this.multipleSelection = []
      this.tableData = []
      this.$emit("close")
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    add(arr) {
      arr.push({
        startTime: "",
        endTime: ""
      })
    },
    del(arr, index) {
      arr.splice(index, 1)
    },
    submit() {
      this.$refs.dataForm.validate((valid) => {
        if (valid) {
          this.save()

        }
      })
    },

    save() {
      let obj = {
        ...this.from,
        billingMode: this.from.billingMode,
        cycleEndTime: this.from.time[1],
        cycleStartTime: this.from.time[0],
        [this.from.energyPriceId ? "updateAuthor" : "createdBy"]: this.getAccountNameCn.userId
      }
      let arr = this.from.billingMode === "tiered_pricing" ? this.multipleSelection : [{
        name: "统一电价",
        time: [{startTime: "00:00", endTime: "23:59"}],
        price: this.from.price
      }]
      http(this.from.energyPriceId ? api.energyPriceUpdate : api.energyPriceSave, {...obj, priceDetail: arr})
        .then(() => {
          this.$message.success("保存成功")

          this.handleClose()
        })
    },
    dataprop() {
      if (!this.from.billingMode) {
        this.$set(this.from, "billingMode", priceMode[0].key)
        this.tableData = cloneDeep(this.tableTypeList)
      } else if (this.from.billingMode === priceMode[0].key) {
        this.$set(this.from, "price", this.from.priceDetail[0].price)
        this.tableData = cloneDeep(this.tableTypeList)
      } else {
        this.tableData = this.tableTypeList.map(item => this.getTimeList(item))
        this.$nextTick(() => {
          this.multipleSelection = this.from.priceDetail
          this.from.priceDetail.forEach(row => {
            this.$refs.multipleTable.toggleRowSelection(row)
          })
        })
      }
    },
    getTimeList(item) {
      return find(this.from.priceDetail, i => {
        return i.type == item.type
      }) || item
    }
  },
  watch: {
    "editFrom": {
      deep: true,
      handler() {
        this.from = JSON.parse(JSON.stringify(this.editFrom))
        this.dataprop()
      }
    }
  }
}
</script>
<style lang="less" scoped>
/deep/ .el-form {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  flex-direction: row;
  //flex-direction: column;
  flex: 1;
  height: 100%;

  .el-form-item {
    display: inline-flex;
    flex-direction: column;

    label {
      text-align: left;
      color: var(--fontColorTitle) !important;
    }
  }


}

.flexTime {
  display: flex;
  align-items: center;
  color: var(--fontColorDisabled);

  .el-date-editor {
    flex: 0.5;
    flex-shrink: 0;
    width: fit-content;
  }

  .buttons {
    width: 30px !important;
    margin: 0 10px;
    flex-shrink: 0;

    .button-red {
      color: #D92B38;
    }
  }
}

.gray {
  color: var(--fontColorDisabled);
}

/deep/ .el-icon-circle-plus-outline, /deep/ .el-icon-remove-outline {
  font-size: 20px !important;
}

.fixed-height {
  display: flex;
  flex-direction: column;
  height: fit-content !important;
  flex: unset;
}

/deep/ .tab-conent {
  width: 100% !important;
  display: flex;
  flex-direction: column;
  flex: auto;
  height: calc(100% - 120px);

  .el-form-item__content {
    display: flex;
    flex-direction: column;
    height: calc(100% - 40px);
  }
}
.timeList{
  display: flex;
  flex-direction: column!important;
  align-items: center;
}
</style>

