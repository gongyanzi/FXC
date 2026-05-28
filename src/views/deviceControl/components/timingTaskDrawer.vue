<template>
  <div class="workOrder">
    <el-form ref="timingTask" :model="timingTaskData" :rules="timingTaskRules" label-position="top">
      <el-form-item label="任务名称" prop="timingName">
        <el-input v-model.trim="timingTaskData.timingName" placeholder="请输入任务名称" :maxlength="30"/>
      </el-form-item>
      <el-form-item label="选择设备">
        <el-button type="primary" @click="changeDeviceList">{{ deviceNums > 0 ? `已选${deviceNums}台设备` : "请选择设备" }}</el-button>
      </el-form-item>
      <el-form-item label="执行动作" prop="switchType">
        <el-radio-group v-model="timingTaskData.switchType">
          <el-radio v-for="item in executionActionList" :key="item.dictKey" :label="item.dictKey"
            :value="item.dictKey">{{ item.dictValue }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="执行周期" prop="timingWeeks">
        <el-checkbox-group v-model="timingTaskData.timingWeeks">
          <el-checkbox v-for="item in executionCycleList" :key="item.dictKey" :label="item.numericValue"
            :value="item.numericValue">{{ item.originalValue }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="执行时间" prop="time">
        <el-time-picker type="datetime" v-model="timingTaskData.time" range-separator="至" style="width: 100%;"
          format="HH:mm" value-format="HH:mm" placeholder="请选择执行时间"/>
      </el-form-item>
    </el-form>
    <iwModal :visible.sync="isShowDeviceList" :title="'选择设备'" width="60%" :close-on-click-modal="false">
      <deviceList ref="deviceList" v-if="isShowDeviceList" :isShowDeviceList="isShowDeviceList"
        :rowData="rowData" @confirm-selection="handleDeviceSelection"/>
      <template slot="footer">
        <el-button @click="isShowDeviceList = false">取消</el-button>
        <el-button
            type="primary"
            @click="confirmSelection">确定</el-button>
      </template>
    </iwModal>
    <iwModal :visible.sync="isShowProhibitList" :title="'保存定时任务'" width="60%" :close-on-click-modal="false">
      <prohibitList ref="prohibitList" v-if="isShowProhibitList" :prohibitTableList="prohibitTableList"
                    :isFiveMode="isFiveMode"
        :rowData="rowData" @confirm-selection="handleDeviceSelection"/>
      <template slot="footer">
        <el-button @click="isShowProhibitList = false">取消</el-button>
        <el-button
            type="primary"
            @click="saveProhibitList">确定</el-button>
      </template>
    </iwModal>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Checkbox, CheckboxGroup, TimePicker} from "element-ui"
import iwModal from "components/iw/iwModal.vue"
import deviceList from "./deviceList.vue"
import prohibitList from "./prohibitList.vue"

export default {
  name: "timingTaskDrawer",
  components: {
    elCheckbox: Checkbox,
    elCheckboxGroup: CheckboxGroup,
    elTimePicker: TimePicker,
    iwModal,
    deviceList,
    prohibitList
  },
  props: {
    rowData: Object,
    multipleSelection: Array,
    isEdit: Boolean
  },
  data() {
    return {
      isShowDeviceList: false,
      isShowProhibitList: false,
      isFiveMode: false,
      isConfirmOne: false,
      isConfirmTwo: false,
      timingTaskData: {
        timingName: "",
        timingWeeks: [],
        switchType: "",
        time: "",
        breakerCodes: []
      },
      timingTaskRules: {
        timingName: [
          {required: true, message: "请输入任务名称", trigger: "blur"}
        ],
        switchType: [
          {required: true, message: "请选择执行动作", trigger: "change"}
        ],
        timingWeeks: [
          {required: true, message: "请选择执行周期", trigger: "change"}
        ],
        time: [
          {required: true, message: "请选择执行时间", trigger: "change"}
        ]
      },
      executionCycleList: [],
      executionActionList: [],
      prohibitTableList: [],
      deviceNums: 0,
      weekMapping: {
        "一": "1",
        "二": "2", 
        "三": "3",
        "四": "4",
        "五": "5",
        "六": "6",
        "日": "7",
        "天": "7"
      },
      reverseWeekMapping: {
        "1": "一",
        "2": "二",
        "3": "三",
        "4": "四",
        "5": "五",
        "6": "六",
        "7": "日"
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"]),
    // 判断是否为编辑模式
    isEditMode() {
      return  typeof this.rowData.add !== "undefined"
    },
    // 获取当前模式文本
    modeText() {
      // debugger
      return !this.isEditMode ? "编辑" : "新增"
    }
  },
  watch: {
    rowData: {
      handler(newVal) {
        if (newVal && Object.keys(newVal).length > 0) {
          this.populateFormData(newVal)
        }
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    this.getExecutionCycle()
    this.getExecutionAction()
    // console.log(this.rowData, "123")
    console.log(typeof this.rowData.add !== "undefined", "123")
  },
  methods: {
    changeDeviceList() {
      this.isShowDeviceList = true

      setTimeout(() => {
        if (this.$refs.deviceList && this.timingTaskData.breakerCodes) {
          this.$refs.deviceList.setInitialSelection(this.timingTaskData.breakerCodes)
        }
      }, 1000)
    },
    // 执行周期
    getExecutionCycle() {
      http(api.queryDictList, {dictCode: "control_date"}).then(res => {
        res.forEach(item => {
          item.dictValue = item.dictValue.replace("周", "")
          item.originalValue = item.dictValue  // 保存原始值用于显示
          item.numericValue = this.weekMapping[item.dictValue] || item.dictValue
        })
        // 按星期顺序排序（周一至周日）
        this.executionCycleList = (res || []).sort((a, b) => {
          const order = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "日": 7, "天": 7}
          return (order[a.dictValue] || 99) - (order[b.dictValue] || 99)
        })
      })
    },

    // 数据回显：将rowData中的数据填充到表单
    populateFormData(rowData) {
      if (!rowData || Object.keys(rowData).length === 0) {
        // 如果是空数据或新增模式，重置表单
        this.resetForm()
        return 
      }

      // 任务名称 - 支持多种可能的字段名
      this.timingTaskData.timingName = rowData.timingName || rowData.name || ""

      // 执行动作：直接使用数字值 - 支持多种可能的字段名
      const switchTypeValue = rowData.switchType !== undefined ? rowData.switchType : 
        (rowData.actionType !== undefined ? rowData.actionType : null)

      if (switchTypeValue !== undefined && switchTypeValue !== null) {
        // 确保是字符串类型
        this.timingTaskData.switchType = String(switchTypeValue)
      } else {
        this.timingTaskData.switchType = ""
      }

      // 执行周期：字符串转数组，直接使用数字值 - 支持多种可能的字段名
      const timingWeeksValue = rowData.timingWeeks || rowData.weeks || rowData.executeWeeks || ""

      if (timingWeeksValue) {
        // 处理可能的格式：可能是"1,2,3"或"周一,周二"或"一,二"
        let weeksArray = []
        if (typeof timingWeeksValue === "string") {
          // 先按逗号分割
          const parts = timingWeeksValue.split(",").filter(Boolean)
          
          // 转换每个部分
          weeksArray = parts.map(part => {
            const trimmed = part.trim()
            // 如果是中文，转换为数字
            if (this.weekMapping[trimmed]) {
              return this.weekMapping[trimmed]
            }
            // 如果是数字，直接返回
            if (/^\d+$/.test(trimmed)) {
              return trimmed
            }
            // 如果是"周一"这样的格式，提取数字
            const match = trimmed.match(/周?([一二三四五六日天])/)
            if (match && this.weekMapping[match[1]]) {
              return this.weekMapping[match[1]]
            }
            return trimmed
          })
        } else if (Array.isArray(timingWeeksValue)) {
          // 如果是数组，直接使用
          weeksArray = timingWeeksValue.map(item => String(item).trim())
        }
        
        this.timingTaskData.timingWeeks = weeksArray
      } else {
        this.timingTaskData.timingWeeks = []
      }
      
      // 执行时间 - 支持多种可能的字段名
      this.timingTaskData.time = rowData.time || rowData.executeTime || rowData.executionTime || ""

      // 设备代码：需要从rowData中提取设备信息 - 支持多种可能的字段名
      this.deviceNums = 0
      const deviceCodes = rowData.breakerCodes || rowData.breakerList || rowData.deviceCodes || 
                         rowData.deviceList || rowData.breakers || rowData.devices

      if (deviceCodes) {
        if (Array.isArray(deviceCodes)) {
          this.timingTaskData.breakerCodes = deviceCodes
          this.deviceNums = deviceCodes.length
        } else if (typeof deviceCodes === "string") {
          // 如果是字符串，可能需要解析
          this.timingTaskData.breakerCodes = deviceCodes.split(",").map(code => ({
            breakerCode: code.trim()
          }))
          this.deviceNums = this.timingTaskData.breakerCodes.length
        }
      } else {
        this.timingTaskData.breakerCodes = []
      }
      // 清除表单验证状态
      this.$nextTick(() => {
        if (this.$refs.timingTask) {
          this.$refs.timingTask.clearValidate()
        }
      })

    },
    // 执行动作
    getExecutionAction() {
      http(api.queryDictList, {dictCode: "control_type"}).then(res => this.executionActionList = res || [])
    },
    reset() {
      this.$refs["timingTask"].resetFields()
    },
    
    // 获取API方法：根据编辑/新增模式返回对应的API
    getApiMethod() {
      return !this.isEditMode ? api.updateTaskFrom : api.addBreakerFrom
    },
    
    // 构建请求参数
    buildRequestParams() {
      let params = {
        projectId: this.getStationCode,
        timingName: this.timingTaskData.timingName,
        timingWeeks: this.timingTaskData.timingWeeks.join(","),
        switchType: this.timingTaskData.switchType,
        time: this.timingTaskData.time,
        breakerCodes: this.timingTaskData.breakerCodes.map(item => 
          typeof item === "string" ? item : item.breakerCode
        )
      }
      
      // 如果是编辑模式，添加timingId
      if (!this.isEditMode) {
        params.timingId = this.rowData.timingId
      }
      
      return params
    },
    
    // 清除状态：根据模式执行不同的清除逻辑
    clearState() {
      if (this.isEditMode) {
        // 编辑模式：清除编辑状态，但不重置表单数据
        // 可以发送事件通知父组件清除编辑状态
        this.$emit("clear-edit-status")
        // 也可以选择不清除表单，让用户继续编辑
      } else {
        // 新增模式：完全重置表单
        this.resetForm()
      }
    },
    
    async confirmDispatch() {
      const isContinue = await this.performValidate()
      if (isContinue) {
        await this.performSave()
      }
    },
    async handleFiveJudge() {

      try {
        const fiveRes = await http(api.fiveJudge, this.buildRequestParams())
        if (fiveRes.conflictList.length !== 0) {
          this.isFiveMode = true
          this.isShowProhibitList = true
          this.prohibitTableList = fiveRes.conflictList
          if (fiveRes.continue) {
            this.isConfirmOne = fiveRes.continue
          } else {
            this.isConfirmOne = false
          }
          return true
        } else {
          this.isConfirmOne = true
        }
      } catch (error) {
        this.$message.error(`${this.modeText}失败`)
        return true
      }
      return false
    },
    async handleAddJudge() {
      try {
        const conflictRes = await http(api.addJudge, this.buildRequestParams())
        if (conflictRes.conflictList.length !== 0) {
          this.isFiveMode = false
          this.isShowProhibitList = true
          this.prohibitTableList = conflictRes.conflictList
          if (conflictRes.continue) {
            this.isConfirmTwo = conflictRes.continue
          } else {
            this.isConfirmTwo = false
          }
          return true
        } else {
          this.isConfirmTwo = true
        }
      } catch (error) {
        this.$message.error(`${this.modeText}失败`)
        return true
      }
      return false
    },
    // async saveForm() {
    //
    //
    //   await this.performSave()
    // },
    async performValidate() {
      if (!this.timingTaskData.breakerCodes || this.timingTaskData.breakerCodes.length === 0) {
        this.$message.warning("请选择设备")
        return false
      }

      const isValid = await this.validateForm();
      if (!isValid) {
        return false
      }
      // 验证
      const fiveJudgeInterrupt = await this.handleFiveJudge()
      if (fiveJudgeInterrupt) {
        return false
      }

      const addJudgeInterrupt = await this.handleAddJudge()
      if (addJudgeInterrupt) {
        return false
      }
      return true
    },
    // 表单验证方法
    async validateForm() {
      return new Promise((resolve, reject) => {
        this.$refs["timingTask"].validate(async (valid) => {
          if (valid) {
            resolve(true);
          } else {
            resolve(false);
          }
        });
      });
    },

    // 表单保存
    async performSave() {
      if( !this.isConfirmOne ) {
        return false;
      }
      if( !this.isConfirmTwo ) {
        return false;
      }
      const params = this.buildRequestParams()
      const apiMethod = this.getApiMethod()

      http(apiMethod, params).then((res) => {
        if (res) {
          this.$message.success(`${this.modeText}成功`)
          this.clearState()
          this.$emit("close-drawer")
          this.$emit("refreshTableList")
        }
      }).catch(error => {
        this.$message.error(`${this.modeText}失败`)
      })
    },

    handleDeviceSelection(selectedCodes) {
      this.timingTaskData.breakerCodes = selectedCodes // 更新表单数据
      this.deviceNums = selectedCodes.length
    },
    confirmSelection() {
      if (this.$refs.deviceList && this.$refs.deviceList.multipleSelection) {
        this.handleDeviceSelection(this.$refs.deviceList.multipleSelection)
      }
      this.isShowDeviceList = false
    },
    
    // 重置表单
    resetForm() {
      this.timingTaskData = {
        timingName: "",
        timingWeeks: [],
        switchType: "",
        time: "",
        breakerCodes: []
      }
      this.deviceNums = 0
      this.$emit("clear-edit-status")
      if (this.$refs.timingTask) {
        this.$refs.timingTask.clearValidate()
      }
    },
    async saveProhibitList() {
      this.isShowProhibitList = false
      await this.performSave()
    }
  }
}
</script>

<style lang="less" scoped>
.workOrder {
  /deep/ .el-form-item {
    margin-bottom: 16px;

    .el-form-item__label {
      font-size: 16px;
      color: var(--fontColorTitle) !important;
      padding: 0;
    }
  }

  .el-select {
    width: 100% !important;
  }
}
.avatar{
  display: flex;
  align-items: center;
}
</style>
