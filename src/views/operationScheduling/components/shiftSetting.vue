<template>
  <iw-modal title="班次设置" :visible="visible" @close="handleCancel" :width="'35%'">
    <el-form ref="shiftSettingForm" :model="shiftSettingForm" :rules="rules">
    <el-table :data="shiftSettingForm.tableData" style="width: 100%">
      <el-table-column prop="name" label="班次名称" min-width="200">
        <template slot-scope="scope">
          <el-form-item :prop="'tableData.' + scope.$index + '.name'" :rules="rules.name">
            <el-input v-model="scope.row.name" placeholder="请输入班次名称" clearable maxlength="10"></el-input>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column prop="date_time" label="起止日期" min-width="320">
        <template slot-scope="scope">
          <el-form-item :prop="'tableData.' + scope.$index + '.startTime'" :rules="rules.startTime">
            <el-time-picker v-model="scope.row.startTime" placeholder="开始时间"
              value-format="HH:mm" format="HH:mm"></el-time-picker>
          </el-form-item>
          <span style="margin: 0 8px">至</span>
          <el-form-item :prop="'tableData.' + scope.$index + '.endTime'" :rules="rules.endTime">
            <el-time-picker v-model="scope.row.endTime" placeholder="结束时间" style="margin-left: 8px"
              value-format="HH:mm" format="HH:mm"></el-time-picker>
          </el-form-item>
        </template>
      </el-table-column>
      <!-- <el-table-column label="操作">
        <template slot-scope="scope">
          <i class="el-icon-plus" @click="handleAdd(index)"></i>
          <el-button class="operation" size="medium" type="text" :disabled="disableListRemove"
            @click="handleDelete(index, item, scope.row)">
            <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
          </el-button>
        </template>
      </el-table-column> -->
    </el-table>
    </el-form>
    <template slot="footer">
      <el-button @click="handleCancel">取消</el-button>
      <el-button :loading="loading" type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </iw-modal>
</template>

<script>
import api from "api"
import http from "http"
import moment from "moment"
import {mapGetters} from "vuex"
import {Table, TableColumn, TimePicker} from "element-ui"
import iwModal from "components/iw/iwModal"
import bus from "components/common/bus"
import {debounce} from "lodash"
export default {
  name: "shiftSetting",
  components: {
    iwModal,
    elTable: Table,
    elTableColumn: TableColumn,
    elTimePicker: TimePicker
  },
  props: {
    visible: Boolean,
    currentMonthDate: String
  },
  data() {
    return {
      loading: false,
      firstCurrentMonth: moment().format("YYYY-MM"),
      shiftSettingForm: {
        tableData: []
      },
      rules: {
        name: [
          {required: true, message: "请输入班次名称", trigger: "blur"}
        ],
        startTime: [
          {required: true, message: "请输入开始时间", trigger: "blur"}
        ],
        endTime: [
          {required: true, message: "请输入结束时间", trigger: "blur"}
        ]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    visible() {
      if (this.visible) {
        this.loadClasses()
      }
    }
  },
  methods: {
    handleCancel() {
      this.$refs.shiftSettingForm.resetFields()
      this.$emit("update:visible", false)
    },
    handleAdd(index) {
      this.shiftSettingForm.tableData.splice(index + 1, 0, {
        name: "",
        startTime: "08:00",
        endTime: "18:00"
      })
    },
    handleDelete(index) {
      if (this.shiftSettingForm.tableData.length === 1) {
        this.$message.error("至少要保留一个班次")
        return
      }
      this.shiftSettingForm.tableData.splice(index, 1)
    },
    // 查询所有班次
    loadClasses() {
      http(api.shiftScheduList, {
        projectId: this.getStationCode
      }).then(res => {
        this.shiftSettingForm.tableData = res
      })
    },
    checkDuplicateNames(arr) {
      // 创建一个对象用于记录name出现的次数
      const nameCount = {}
      // 存储重复的name
      const duplicates = []
      // 第一次遍历：统计每个name出现的次数
      for (const item of arr) {
        const name = item.name
        if (nameCount[name]) {
          nameCount[name]++
          // 只在第二次出现时加入重复数组，避免重复添加
          if (nameCount[name] === 2) {
            duplicates.push(name)
          }
        } else {
          nameCount[name] = 1
        }
      }
      // 检查是否有重复的name
      if (duplicates.length > 0) {
        // 实际项目中可能使用UI库的提示组件，如Element UI的this.$message.warning
        // this.$message.warning(`发现重复的名称：${duplicates.join('、')}`);
        return true // 有重复
      } else {
        return false // 无重复
      }
    },
    handleConfirm: debounce(function() {
      this.handleConfirmCore()
    }, 500),
    // 班次设置
    handleConfirmCore() {
      this.$refs.shiftSettingForm.validate((valid) => {
        if (valid) {
          let flag = this.checkDuplicateNames(this.shiftSettingForm.tableData)
          if (!flag) {
            this.loading = true
            http(api.shiftScheduUpdate, this.shiftSettingForm.tableData)
              .then(() => {
                this.loading = false
                this.$message({
                  type: "success",
                  message: "班次设置成功"
                })
                this.$emit("update:visible", false)
                bus.$emit("shiftSetting")
              }).catch(() => {
                this.loading = false
                this.$message.error("班次设置失败")
              })
          }else{
            this.loading = false
            this.$message.error("班次名称重复，请修改")
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="less">
.date_text {
  margin: 0 8px;
  font-size: 16px;
  font-family: PingFangSC, PingFang SC;
  font-weight: 500;
  color: var(--fontColorTitle);
  line-height: 16px;
}
.el-date-editor.el-input{
  width: 120px;
  margin-right: 8px;
}
.el-icon-plus{
  cursor: pointer;
  margin-right: 16px;
}
::v-deep .el-form-item {
  margin: 22px 0 !important;
  // margin: 12px 0 22px 0 !important;
}
</style>
