<template>
  <div class="stepsBox">
    <div class="contentWrap scrollWarrp">
      <el-form ref="electricOverForm" :model="electricOverForm" :rules="rules" :show-message="false">
        <div class="title warnTexts">报警触发 
          <div class="stepTitle">
            <span :class="electricOverForm.condition == 0 ? 'active' : ''" 
              @click="electricOverForm.condition = 0">满足任一</span>
            <span :class="electricOverForm.condition == 1 ? 'active' : ''" 
              @click="electricOverForm.condition = 1">满足全部</span>
          </div>
        </div>
        <el-table :data="electricOverForm.tableList" class="fixed-height">
          <el-table-column label="状态" prop="domainName" width="120">
            <template slot-scope="scope">
              <el-form-item :prop="'tableList.' + scope.$index + '.status'" :rules="rules.status">
                <el-switch v-model="scope.row.status" :active-value="0" :inactive-value="1" 
                  @change="changeStatus(scope.row)"/>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="报警原因" prop="strategyReason" width="200"/>
          <el-table-column label="参数名称" prop="paramName" width="180"/>
          <el-table-column label="限定时间" min-width="180">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times">
                  <div class="txt" v-if="scope.row.isAa" 
                    @click.stop="scope.row.isAa = !scope.row.isAa; scope.row.timeLimit = 24">
                    点击设置
                  </div>
                  <div class="inps" v-else>
                    <el-form-item :prop="'tableList.' + scope.$index + '.timeLimit'" :rules="rules.timeLimit">
                      在<el-input class="inpTable" v-model="scope.row.timeLimit" size="small" maxlength="3"
                        @blur="changeInp(1, scope.row)"><template #suffix>h</template>
                      </el-input>内
                      <span class="closeClass" @click.stop="scope.row.isAa = true; scope.row.timeLimit = ''">
                        <svg-icon icon-class="close1" class-name="closeClass"></svg-icon>
                      </span>
                      <div class="tips tipsleft">1 ~ 168h</div>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="触发次数" min-width="200">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times">
                  <div class="txt" v-if="scope.row.isBb" 
                    @click.stop="scope.row.isBb= !scope.row.isBb; scope.row.attemptLimit = 1">
                    点击设置
                  </div>
                  <div class="inps" v-else>
                    <el-form-item :prop="'tableList.' + scope.$index + '.attemptLimit'" :rules="rules.attemptLimit">
                      发生<el-input class="inpTable" v-model="scope.row.attemptLimit" size="small" maxlength="1"
                        @blur="changeInp(2, scope.row)"><template #suffix>次</template>
                      </el-input>
                      <span class="closeClass" @click.stop="scope.row.isBb = true; scope.row.attemptLimit = ''">
                        <svg-icon icon-class="close1" class-name="closeClass"></svg-icon>
                      </span>
                      <div class="tips tipsleft2">1 ~ 3次</div>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="持续时间" min-width="250">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times timeThree">
                  <div class="txt" v-if="scope.row.isCc" @click.stop="scope.row.isCc= !scope.row.isCc;
                    scope.row.percentageTime = 30; scope.row.percentage = 100">点击设置</div>
                  <div class="inps" v-else>
                    <el-form-item :prop="'tableList.' + scope.$index + '.percentageTime'" :rules="rules.percentageTime">
                      在<el-input class="inpTable" v-model="scope.row.percentageTime" size="small" maxlength="3"
                        @blur="changeInp(3, scope.row)"><template #suffix>s</template>
                      </el-input>内
                      <div class="tips tipsleft">30 ~ 900s</div>
                    </el-form-item>
                    <el-form-item :prop="'tableList.' + scope.$index + '.percentage'" :rules="rules.percentage">
                      <el-input class="inpTable" v-model="scope.row.percentage" size="small" maxlength="3"
                        @blur="changeInp(4, scope.row)"><template #suffix>%</template>
                      </el-input>的时间
                      <div class="tips">1 ~ 100%</div>
                    </el-form-item>
                    <span @click.stop="scope.row.isCc = true; scope.row.percentageTime = ''; scope.row.percentage = ''">
                      <svg-icon icon-class="close1" class-name="closeClass"></svg-icon>
                    </span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="报警阈值" min-width="150">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times">
                  <div class="inps">
                    {{ scope.row.eq == 0 ? "≥" : scope.row.eq == 1 ? "≤" 
                      : scope.row.eq == 2 ? ">" : scope.row.eq == 3 ? "<" : '' }} 
                    <el-form-item :prop="'tableList.' + scope.$index + '.value'" :rules="rules.value">
                      <el-input class="inpTable" v-model="scope.row.value" size="small" :maxlength="
                        scope.row.strategyReason == '过压' || scope.row.strategyReason == '欠压' 
                          || scope.row.strategyReason == '漏电' ? 3 : scope.row.strategyReason == '过功率' ? 6 : 2 "
                        @blur="changeInp(5, scope.row)"><template #suffix>{{scope.row.unit}}</template>
                      </el-input>
                      <div class="tips" v-if="scope.row.minValue || scope.row.maxValue">
                        {{ scope.row.minValue }} ~ {{ scope.row.maxValue }}{{scope.row.unit}}
                      </div>
                    </el-form-item>
                  </div>
                  
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="title warnTexts">报警自动恢复 
          <span class="warnTitle">未设置报警自动恢复策略，报警发生后需要人工解除报警</span>
        </div>
        <el-table :data="electricOverForm.tableList1" style="width: 100%" height="100%" class="fixed-height">
          <el-table-column label="状态" prop="domainName" width="120px">
            <template slot-scope="scope">
              <el-switch v-model="scope.row.status" :active-value="0" :inactive-value="1"/>
            </template>
          </el-table-column>
          <el-table-column label="报警原因" prop="strategyReason" width="200"/>
          <el-table-column label="参数名称" prop="paramName" width="180"/>
          <el-table-column label="持续时间" min-width="200px">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times timeThree">
                  <div class="txt" v-if="scope.row.isAa" @click.stop="scope.row.isAa = !scope.row.isAa;
                    scope.row.percentageTime = ''; scope.row.percentage = ''">点击设置</div>
                  <div class="inps" v-else>
                    <el-form-item :prop="'tableList1.' + scope.$index+ '.percentageTime'" :rules="rules.percentageTime">
                      在<el-input class="inpTable" v-model="scope.row.percentageTime" size="small" maxlength="3">
                        <template #suffix>s</template>
                      </el-input>内
                      <div class="tips tipsleft">30 ~ 900s</div>
                    </el-form-item>
                    <el-form-item :prop="'tableList1.' + scope.$index + '.percentage'" :rules="rules.percentage">
                      <el-input class="inpTable" v-model="scope.row.percentage" size="small" maxlength="3">
                        <template #suffix>%</template>
                      </el-input>的时间
                      <div class="tips">1 ~ 100%</div>
                    </el-form-item>
                    <span @click.stop="scope.row.isAa = true">
                      <svg-icon icon-class="close1" class-name="closeClass"></svg-icon>
                    </span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="报警阈值" min-width="200px">
            <template slot-scope="scope">
              <div class="tiggerCond">
                <div class="times">
                  {{ scope.row.eq == 0 ? "≥" : scope.row.eq == 1 ? "≤" : scope.row.eq == 2 ? ">" 
                    : scope.row.eq == 3 ? "<" :'' }}
                </div>
                <div class="times number">
                  {{scope.row.value}}{{ scope.row.unit }}
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <!-- <div class="title warnTexts">重复报警屏蔽</div>
        <div class="autoWorkOrder">
          <el-form-item prop="repeatAlarm" class="leftItem">
            <el-switch v-model="electricOverForm.repeatAlarm" :active-value="0" :inactive-value="1" 
              active-text="启用" inactive-text="禁用" style="margin-right: 10px;" @change="changeRepeatAlarm"/>
          </el-form-item>
          <template v-if="electricOverForm.repeatAlarm == 0">
            <el-form-item prop="repeatAlarmTime">
              <el-input v-model="electricOverForm.repeatAlarmTime" class="shortInp" :maxlength="3">
                <template #suffix>h</template>
              </el-input>
              <div class="tips tipsleft">1 ~ 24h</div>
            </el-form-item>
            内，同一个设备的报警在未解除时，又产生新的相同原因的报警，只在平台上显示，不发送短信、拨打电话
          </template>
        </div> -->
        <div class="title warnTexts">自动生成工单</div>
        <div class="autoWorkOrder">
          <el-form-item prop="autoWorkOrder" class="leftItem">
            <el-switch v-model="electricOverForm.autoWorkOrder" :active-value="0" :inactive-value="1" 
              active-text="启用" inactive-text="禁用" style="margin-right: 10px;" @change="changeAutoWorkOrder"/>
          </el-form-item>
          <template v-if="electricOverForm.autoWorkOrder == 0">
            报警经过
            <el-form-item prop="autoWorkOrderTime">
              <el-input v-model="electricOverForm.autoWorkOrderTime" class="shortInp" :maxlength="3">
                <template #suffix>min</template>
              </el-input>
              <div class="tips tipsleft">0 ~ 180min</div>
            </el-form-item>
            分钟未处理，自动生成工单。
          </template>
        </div>
      </el-form>
    </div>

    <iwDrawer title="报警策略" :visible.sync="isBreakList" direction="rtl" size="50%" ref="drawer">
      <div class="titles">以下设备已绑定 
        <span style="color: var(--themeColor)">相同报警等级、相同触发组合条件</span>
        的电气预警报警策略。确定使用新策略，并将设备从其他报警策略中删除？</div>
      <Warrp-temp>
        <template slot="table">
          <el-table :data="tableListBreakers" style="width: 100%" height="100%" class="fixed-height">
            <el-table-column label="设备名称" prop="breakerName"></el-table-column>
            <el-table-column label="区域" min-width="180px" show-overflow-tooltip prop="cascadeName"></el-table-column>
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
import {Table, TableColumn} from "element-ui"
import {oneToHundredSixtyEight, oneToThree, thirtyTonineHundred, 
  intAndNumber, zeroToEighteenHundred, oneToTwentyFour} from "utils/rules"
import iwDrawer from "components/iw/iwDrawer.vue"

export default {
  name: "setThreshold",
  components: {
    iwDrawer,
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    listForms: Object,
    breakers: Object,
    oneData: Object
  },
  data() {
    return {
      isBreakList: false,
      condition: "0", // 满足条件
      tableList: [], // 报警触发
      tableList1: [], // 报警自动恢复
      electricOverForm: {
        condition: "0", // 条件
        tableList: [],
        tableList1: [],
        repeatAlarm: 1, // 重复报警屏蔽
        repeatAlarmTime: "", // 重复报警屏蔽时间
        autoWorkOrder: 1, // 自动生成工单
        autoWorkOrderTime: "" // 自动生成工单时间
      },
      rules: {
        timeLimit: [
          {validator: oneToHundredSixtyEight, message: "1-168", trigger: "blur"}
        ],
        attemptLimit: [
          {validator: oneToThree, message: "1-3", trigger: "blur"}
        ],
        percentageTime: [
          {validator: thirtyTonineHundred, message: "30-900", trigger: "blur"}
        ],
        percentage: [
          {validator: intAndNumber, message: "1-100", trigger: "blur"}
        ],
        value: [
          // {required: true, message: "请输入阈值", trigger: "blur"},
          {validator: this.validateValue, trigger: "blur"}
        ],
        repeatAlarmTime: [
          {required: true, message: "请输入重复报警屏蔽时间", trigger: "blur"},
          {validator: oneToTwentyFour, message: "1-24", trigger: "blur"}
        ],
        autoWorkOrderTime: [
          {required: true, message: "请输入自动生成工单时间", trigger: "blur"},
          {validator: zeroToEighteenHundred, message: "0-180", trigger: "blur"}
        ]
      },
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableListBreakers: [] // 设备列表
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.initData()
  },
  methods: {
    validateValue(rule, value, callback) {
      // 获取当前行数据
      const index = parseInt(rule.field.split(".")[1])
      const row = this.electricOverForm.tableList[index]

      const isOverPower = row.strategyReason === "过功率" // 标记是否为过功率类型
      const reg = isOverPower ? /^[+]?(\d+(\.\d*)?|\.\d+)$/ : /^\d+$/
      // 1. 状态启用时，必须校验必填
      if (row.status === 0) {
        if (!value && value !== 0) {
          return callback(new Error("数字不能为空"))
        }
        if (!reg.test(value)) {
          return callback(new Error("只能输入数字"))
        }
      } else if (value) { // 2. 状态禁用时，非必填，但有值则需校验数字格式 //仅当有值时才校验格式
        if (!reg.test(value)) {
          return callback(new Error("只能输入数字"))
        }
      }
      // 3. 无论状态是启用还是禁用，只要有值就必须校验范围（核心需求）
      if (value) {
        switch (row.strategyReason) {
          case "过温":
            if (value < 40 || value > 90) {
              return callback(new Error("40~90℃"))
            }
            break
          case "过压":
            if (value < 242 || value > 275) {
              return callback(new Error("242~275V"))
            }
            break
          case "欠压":
            if (value < 161 || value > 219) {
              return callback(new Error("161~219V"))
            }
            break
          case "过载":
            if (value < 32 || value > 80) {
              return callback(new Error("32%~80%In"))
            }
            break
          case "过功率":
            if (value < 0) {
              return callback(new Error("包括0以及大于0正数，允许小数"))
            }
            break
          case "漏电":
            if (value < 5 || value > 300) {
              return callback(new Error("5~500mA"))
            }
            break
          case "电压不平衡":
            if (value < 2 || value > 30) {
              return callback(new Error("2%~30%"))
            }
            break
          case "电流不平衡":
            if (value < 20 || value > 80) {
              return callback(new Error("20%~80%"))
            }
            break
          default:
            break
        }
      }
      callback()
    },
    initData(){
      if(!this.listForms.triggerElectricalOverLimitSubVos?.length){
        this.getList()
      }else{
        this.listForms.triggerElectricalOverLimitSubVos.forEach(element => {
          this.$set(element, "isAa", element.timeLimit ? false : true)
          this.$set(element, "isBb", element.attemptLimit ? false : true)
          this.$set(element, "isCc", element.percentage || element.percentageTime ? false : true)
        })
        this.listForms.restoreElectricalOverLimitSubVos.forEach(element => {
          this.$set(element, "isAa", element.percentageTime || element.percentage ? false : true)
        })
        this.$set(this.electricOverForm, "tableList", this.listForms.triggerElectricalOverLimitSubVos)
        this.$set(this.electricOverForm, "tableList1", this.listForms.restoreElectricalOverLimitSubVos)
        this.$set(this.electricOverForm, "repeatAlarm", this.listForms.repeatAlarm)
        this.$set(this.electricOverForm, "repeatAlarmTime", this.listForms.repeatAlarmTime)
        this.$set(this.electricOverForm, "autoWorkOrder", this.listForms.autoWorkOrder)
        this.$set(this.electricOverForm, "autoWorkOrderTime", this.listForms.autoWorkOrderTime)
        this.electricOverForm.condition = this.listForms.condition
      }
    },
    changeAutoWorkOrder(val){
      if(val == 0){
        this.electricOverForm.autoWorkOrderTime = ""
      }
    },
    changeRepeatAlarm(val){
      if(val == 0){
        this.electricOverForm.repeatAlarmTime = ""
      }
    },
    changeInp(type, val){
      console.log(type, val)
      // if(type == 1){
      //   if(val.timeLimit && val.timeLimit < 1){
      //     val.timeLimit = 1
      //   }else if(val.timeLimit && val.timeLimit > 168){
      //     val.timeLimit = 168
      //   }
      // }
      // if(type == 2){
      //   if(val.attemptLimit && val.attemptLimit < 1){
      //     val.attemptLimit = 1
      //   }else if(val.attemptLimit && val.attemptLimit > 3){
      //     val.attemptLimit = 3
      //   }
      // }
      // if(type == 3){
      //   if(val.percentageTime && val.percentageTime < 3){
      //     val.percentageTime = 3
      //   }else if(val.percentageTime && val.percentageTime > 900){
      //     val.percentageTime = 900
      //   }
      // }
      // if(type == 4){
      //   if(val.percentageTime && val.percentage < 1){
      //     val.percentage = 1
      //   }else if(val.percentageTime && val.percentage > 100){
      //     val.percentage = 100
      //   }
      // }
      if(type == 5){
        if(val.minValue && (val.value && val.value < val.minValue)){
          val.value = val.minValue
        }else if( val.maxValue && (val.value && val.value > val.maxValue)){
          val.value = val.maxValue
        }
        this.electricOverForm.tableList1.forEach(element => {
          if(element.strategyReason == val.strategyReason){
            element.value = val.value
          }
        })
        this.tableList1.forEach(element => {
          if(element.strategyReason == val.strategyReason){
            element.value = val.value
          }
        })
      }
    },
    changeStatus(val){
      this.electricOverForm.tableList1.forEach(element => {
        if(element.strategyReason == val.strategyReason){
          element.status = val.status
        }
      })
    },
    getList() {
      let params = {
        breakerType: this.breakers.breakerLargeType,
        triggerRecoverFlag: 0
      } 
      http(api.strategyEtTemplate, params).then(res=>{
        res.forEach(element => {
          this.$set(element, "isAa", element.timeLimit ? false : true)
          this.$set(element, "isBb", element.attemptLimit ? false : true)
          this.$set(element, "isCc", element.percentage || element.percentageTime ? false : true)
        })
        this.tableList = res
        this.electricOverForm.tableList = res
      })
      let params1 = {
        breakerType: this.breakers.breakerLargeType,
        triggerRecoverFlag: 1
      }
      http(api.strategyEtTemplate, params1).then(res=>{
        res.forEach(element => {
          this.$set(element, "isAa", element.percentageTime || element.percentage ? false : true)
        })
        this.tableList1 = res
        this.electricOverForm.tableList1 = res
      })
    },
    //设备列表
    sysAccountList() {
      let obj = {
        ...this.paginationData,
        projectId: this.getStationCode,
        breakerCodes: this.breakers.breakerVos.map(item => item.breakerCode),
        strategyId: this.listForms.strategyId,
        strategyLevel: this.oneData.strategyLevel,
        strategyType: this.oneData.strategyType,
        condition: this.electricOverForm.condition
      }
      http(api.queryConflictBreakers, obj).then((res) => {
        this.tableListBreakers = res.records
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
      this.$refs.electricOverForm.validate((valid) => {
        if (valid) {
          let obj = {
            ...this.paginationData,
            projectId: this.getStationCode,
            breakerCodes: this.breakers.breakerVos.map(item => item.breakerCode),
            strategyId: this.listForms.strategyId,
            strategyLevel: this.oneData.strategyLevel,
            strategyType: this.oneData.strategyType,
            condition: this.electricOverForm.condition
          }
          http(api.queryConflictBreakers, obj).then((res) => {
            if(res.records.length > 0){
              this.tableListBreakers = res.records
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
      for(let i = 0;i < this.tableList.length;i++){
        if(this.tableList[i].timeLimit &&  !this.tableList[i].attemptLimit){
          this.$message.info("设置了限定时间必须填写限定次数")
          return false
        }
      }
      let params = {
        triggerElectricalOverLimitSubVos: this.electricOverForm.tableList,
        restoreElectricalOverLimitSubVos: this.electricOverForm.tableList1,
        repeatAlarm: this.electricOverForm.repeatAlarm,
        repeatAlarmTime: this.electricOverForm.repeatAlarmTime,
        autoWorkOrder: this.electricOverForm.autoWorkOrder,
        autoWorkOrderTime: this.electricOverForm.autoWorkOrderTime,
        condition: this.electricOverForm.condition
      }
      this.$emit("getlistObj", params)
    }
  }
}
</script>
<style lang="less" scoped>
@import "../less/less";
.stepsBox{
  display: flex;
  flex-direction: column; 
  height: 100%;
  overflow: hidden;
  .stepTitle{
    margin-left: 16px;
    font-size: 16px;
    color: var(--fontColorRegular);
    font-weight: 100;
    span{
      margin-right: 10px;
      cursor: pointer;
    }
    .active{
      color: var(--fontColorTitle);
    }
  }
  .contentWrap{
    overflow: auto;
    padding: 0 24px 24px 24px;
    /deep/.el-table{
      border-radius: 16px;
    }
  }
  .warnTitle{
    font-size: 14px;
    color: var(--fontColorRegular);
    font-weight: 100;
    margin-left: 16px;
  }
  .sel{
    margin-bottom: 12px;
  }
  .warnTexts{
    margin-left: -24px;
    margin-bottom: 24px;
  }
  .warnText{
    font-size: 16px;
    color: var(--fontColorTitle);
    margin-bottom: 16px;
    span{
      margin-left: 16px;
      color: var(--fontColorRegular);
    }
  }
  /deep/td,/deep/th{
    padding: 0 !important;
    height: 60px !important;
  }
  .tiggerCond{
    width: 100%;
    height: 70px;
    display: flex;
    justify-content: space-between;
    .inpTable{
      width: 90px;
      margin: 0 5px;
      height: 28px;
      line-height: 28px;
      // border: 1px solid var(--border);
      border-radius: 20px;
      font-size: 16px;
      /deep/.el-input__inner{
        height: 28px;
        line-height: 28px;
        // border: none !important;
      }
    }
    .times{
      width: 200px;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      &.number{
        color: var(--decideButton);
      }
      &:last-of-type{
        border: none !important;
      }
      .txt{
        cursor: pointer;
        color: var(--fontColorSecondary);
      }
      .inps{
        display: flex;
        align-items: center;
        height: 38px;
        line-height: 16px;
        width: 100%;
        .closeClass{
          cursor: pointer;
          width: 20px;
          height: 20px;
          margin-left: 2px;
        }
    }
      .tips{
        color: var(--decideButton);
        font-size: 12px;
        line-height: 1;
        padding-top: 4px;
        position: absolute;
        top: 100%;
        left: 10px;
      }
      .tipsleft{
        left: 22px;
      }
      .tipsleft2{
        left: 35px;
      }
    }
    .tipsAlign{
      display: flex;
      flex-direction: column;
    }
    .timeThree{
      width: 380px;
    }
    /deep/.el-input-group__append{
      width: 20px;
      padding: 0 5px !important;
      background: none !important;
      border: none !important;
      font-size: 16px;
    }
  }
}
.autoWorkOrder{
  font-size: 16px;
  color: var(--fontColorTitle);
  display: flex;
  align-items: center;
}
.shortInp{
  width: 100px;
  margin: 0 10px;
  ::v-deep .el-input__suffix {
    position: absolute;
    top: 5px;
  }
}
::v-deep .el-form-item__content{
  display: flex;
  align-items: center;
  line-height: 30px;
}
.el-form-item{
  margin-bottom: 22px;
  margin-bottom: 0;
}
::v-deep .el-form-item__error {
  left: 20px;
}
::v-deep .el-input__inner{
  padding: 0 0 0 10px;
}
::v-deep .el-table td .cell {
  // padding: 10px;
  min-height: 70px !important;
}
.tips{
  color: var(--decideButton);
  font-size: 12px;
  line-height: 1;
  padding-top: 4px;
  position: absolute;
  top: 100%;
  left: 10px;
}
</style>
