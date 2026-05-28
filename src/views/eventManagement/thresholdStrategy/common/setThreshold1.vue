<template>
  <div class="stepsBox">
    <el-form ref="alarmForm" :model="modelData" :rules="rules" class="ViolationEle">
      <div class="violateNav">
        <div class="title">报警触发</div>
        <div class="responseNav" v-for="(val, index) in modelData.paramList" :key="index">
          <el-switch v-model="val.switchData" :active-value="0" :inactive-value="1" 
          active-text="启用" inactive-text="禁用" @change="changeSwitchData($event, index)"/>
          <span class="activeType">{{ val.alarmTriggerName }}</span>
          <el-radio-group v-model="val.radioData" class="radioTime" v-if="val.switchData == 0"
            @input="changeRadioData($event, index)">
            <el-radio :label="0">全天</el-radio>
            <el-radio :label="1">时间段</el-radio>
          </el-radio-group>
          <el-form-item v-if="val.switchData == 0 && val.radioData == 1" :prop="`paramList.${index}.timeDataStart`" 
            :rules="val.switchData == 0 && val.radioData == 1 ? rules.timeDataStart : null">
            <el-time-picker v-model="val.timeDataStart" value-format="HH:mm" format="HH:mm"/>
          </el-form-item>
          <span v-if="val.switchData == 0 && val.radioData == 1" style="margin: 0 16px;">至</span>
          <el-form-item v-if="val.switchData == 0 && val.radioData == 1" :prop="`paramList.${index}.timeDataEnd`" 
            :rules="val.switchData == 0 && val.radioData == 1 ? rules.timeDataEnd : null">
            <el-time-picker v-model="val.timeDataEnd" value-format="HH:mm" format="HH:mm"/>
          </el-form-item>
        </div>
      </div>
      <div class="violateNav">
        <div class="title">重复报警屏蔽</div>
        <div class="repeatBox">
          <el-form-item prop="repeatAlarmSetting" class="leftItem">
            <el-switch v-model="modelData.repeatAlarmSetting" :active-value="0" :inactive-value="1" 
              active-text="启用" inactive-text="禁用" @change="changeRepeatAlarmSetting"/>
          </el-form-item>
          <template v-if="modelData.repeatAlarmSetting == 0">
            <el-form-item prop="repeatAlarmTime" style="margin: 4px 10px;">
              <el-input v-model="modelData.repeatAlarmTime" class="shortInp" :maxlength="2" clearable>
                <template #suffix>h</template>
              </el-input>
            </el-form-item>
            内，同一个设备的报警在未解除时，又产生新的相同原因的报警，只在平台上显示，不发送短信、拨打电话。
          </template>
        </div>
      </div>
      <div class="violateNav">
        <div class="title">自动生成工单</div>
        <div class="repeatBox">
          <el-form-item prop="autoWorkOrder" class="leftItem">
            <el-switch v-model="modelData.autoWorkOrder" :active-value="0" :inactive-value="1" 
              active-text="启用" inactive-text="禁用" style="margin-right: 10px;" @change="changeAutoWorkOrder"/>
          </el-form-item>
          <template v-if="modelData.autoWorkOrder == 0">
            报警经过
            <el-form-item prop="autoWorkOrderTime" style="margin: 4px 10px;">
              <el-input v-model="modelData.autoWorkOrderTime" class="shortInp" :maxlength="3" clearable>
                <template #suffix>min</template>
              </el-input>
            </el-form-item>
            分钟未处理，自动生成工单
          </template>
        </div>
      </div>
    </el-form>

    <iwDrawer title="报警策略" :visible.sync="isBreakList" direction="rtl" size="50%" ref="drawer">
      <div class="titles">以下设备已绑定 
        <span>{{reasonList.filter(item => item.dictKey === modelData.loadReason)[0]?.dictValue}}</span>
        报警策略。确定使用新策略，并将设备从其他报警策略中删除？</div>
      <Warrp-temp>
        <template slot="table">
          <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height">
            <el-table-column label="设备名称" prop="breakerName"></el-table-column>
            <el-table-column label="区域" min-width="180px" show-overflow-tooltip prop="cascadeName"></el-table-column>
            <el-table-column v-if="modelData.loadReason==1" label="禁止充电方式" prop="prohibition"></el-table-column>
            <!-- <el-table-column label="报警动作" prop="alarmAction"></el-table-column> -->
          </el-table>
          <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo" 
          @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
          layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
        </template>
      </Warrp-temp>
      <template slot="footer">
        <el-button type="info" @click="isBreakList = false">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Radio, TimePicker, Table, TableColumn} from "element-ui"
import {zeroToEighteenHundred, oneToTwentyFour} from "utils/rules"
import iwDrawer from "components/iw/iwDrawer.vue"

export default {
  name: "threshold",
  components: {
    elRadio: Radio,
    elTimePicker: TimePicker,
    elTable: Table,
    elTableColumn: TableColumn,
    iwDrawer
  },
  data() {
    return {
      isBreakList: false,
      modelData: {
      },
      rules: {
        loadReason: [
          {required: true, message: "请选择报警原因", trigger: "change"}
        ],
        triggerAction: [
          {required: true, message: "请选择报警动作", trigger: "change"}
        ],
        timeDataStart: [
          {required: true, message: "请选择时间段", trigger: "change"}
        ],
        timeDataEnd: [
          {required: true, message: "请选择时间段", trigger: "change"}
        ],
        repeatAlarmTime: [
          {required: true, message: "请输入重复报警屏蔽时间", trigger: ["blur", "change"]},
          {validator: oneToTwentyFour, message: "1-24", trigger: "blur"}
        ],
        autoWorkOrderTime: [
          {required: true, message: "请输入自动生成工单时间", trigger: ["blur", "change"]},
          {validator: zeroToEighteenHundred, message: "0-180", trigger: "blur"}
        ]
      },
      reasonList: [],
      tableList: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  props: {
    isEdit: Number,
    listForms: Object,
    alarmTriggerList: Array,
    breakers: Object
  },
  watch: {
    listForms: {
      handler(newVal){
        this.$set(this.modelData, "loadReason", newVal.loadReason)
        this.$set(this.modelData, "triggerType", newVal.triggerType)
        this.$set(this.modelData, "triggerAction", newVal.triggerAction)
        this.$set(this.modelData, "repeatAlarmSetting", Number(newVal.repeatAlarmSetting))
        this.$set(this.modelData, "repeatAlarmTime", newVal.repeatAlarmTime)
        this.$set(this.modelData, "autoWorkOrder", Number(newVal.autoWorkOrder))
        this.$set(this.modelData, "autoWorkOrderTime", newVal.autoWorkOrderTime)
        if (this.isEdit == 1) {
          this.modelData.paramList = [...newVal.paramList]
        }else{
          this.modelData.paramList = [...this.alarmTriggerList]
        }
        if(newVal.noChargeFlag){
          this.$set(this.modelData, "noChargeFlag", newVal.noChargeFlag)
          this.timeData = [newVal.noChargeStart, newVal.noChargeEnd]
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    getReaList(){
      http(api.queryDictList, {dictCode: "alarm_reason"}).then(res => {
        this.reasonList = res
        if(!this.listForms?.loadReason){
          this.$set(this.form, "loadReason", this.reasonList[0].dictKey)
        }
      })
    },
    changeSwitchData(val, index){
      if(val == 1){
        this.modelData.paramList[index].radioData = 0
        this.modelData.paramList[index].timeDataStart = ""
        this.modelData.paramList[index].timeDataEnd = ""
      }
    },
    changeRadioData(val, index){
      if(val == 0){
        this.modelData.paramList[index].radioData = val
        this.modelData.paramList[index].timeDataStart = ""  
        this.modelData.paramList[index].timeDataEnd = ""
      }
    },
    changeRepeatAlarmSetting(val){
      if(val == 0){
        this.modelData.repeatAlarmTime = ""
      }
    },
    changeAutoWorkOrder(val){
      if(val == 0){
        this.modelData.autoWorkOrderTime = ""
      }
    },
    sysAccountList() {
      let obj = {
        ...this.paginationData,
        projectId: this.getStationCode,
        breakerCodes: this.breakers.breakerVos.map(item => item.breakerCode),
        alarmReason: this.modelData.loadReason,
        strategyId: this.listForms.strategyId
      }
      http(api.queryElectricBreakers, obj).then((res) => {
        this.tableList = res.records
        this.total = res.total
      })
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    nextGo() {
      this.$refs.alarmForm.validate((valid) => {
        if (valid) {
          let obj = {
            ...this.paginationData,
            projectId: this.getStationCode,
            breakerCodes: this.breakers.breakerVos.map(item => item.breakerCode),
            alarmReason: this.modelData.loadReason,
            strategyId: this.listForms.strategyId
          }
          http(api.queryElectricBreakers, obj).then((res) => {
            if(res.records.length > 0){
              this.tableList = res.records
              this.total = res.total
              this.isBreakList = true
            }else{
              this.confirm()
            }
          })
        }
      })
    },
    confirm(){
      let params = {
        repeatAlarmSetting: this.modelData.repeatAlarmSetting,
        repeatAlarmTime: this.modelData.repeatAlarmTime,
        autoWorkOrder: this.modelData.autoWorkOrder,
        autoWorkOrderTime: this.modelData.autoWorkOrderTime,
        paramList: [...this.modelData.paramList]
      }
      this.$emit("getlistObj", params)
    }
  }

}
</script>
<style lang="less" scoped>
.stepsBox{
  .ViolationEle{
    padding: 20px;
    width: 100%;
    margin: auto;
    .violateNav{
       margin-bottom: 20px;
       .shortInp{
        width: 140px;
       }
       .title {
        font-size: 1.6rem;
        font-weight: bold;
        color: var(--fontColorTitle);
        display: flex;
        align-items: center;
        position: relative;
        margin-bottom: 12px;
        &::after{
          content: "";
          width: 3px;
          height: 18px;
          border-radius: 4px;
          background: var(--decideButton);
          position: absolute;
          left: -10px;
          top: 4px;
        }
      }
    }
  }
  .titles{
    span{
      color: var(--themeColor);
    }
  }
  /deep/.cell{
    display: block !important;
    min-height: auto !important;
  }
}
.repeatBox{
  display: flex;
  align-items: center;
  font-size: 16px;
  color: var(--fontColorTitle);
}
.el-form-item{
  margin-bottom: 0;
}
::v-deep .el-form-item__label{
  font-size: 16px;
  font-weight: 400;
  color: var(--fontColorTitle) !important;
}
.tips{
  color: var(--decideButton);
  font-size: 12px;
  line-height: 1;
  padding-top: 4px;
  position: absolute;
  top: 100%;
  left: 5px;
}
.activeType{
  display: inline-block;
  min-width: 80px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 400;
  font-size: 16px;
  color: var(--fontColorTitle);
}
.responseNav{
  display: flex;
  align-items: center;
  height: 60px;
  .activeType{
    margin: 0 48px 0 24px;
  }
  .el-radio-group{
    margin-right: 20px;
  }
  .el-date-editor.el-input, .el-date-editor.el-input__inner {
    width: 120px;
  }
}
</style>
