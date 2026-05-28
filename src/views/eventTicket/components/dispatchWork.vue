<template>
  <div class="workOrder">
    <el-form ref="modelDatas" :model="dispatchData" :rules="dispatchRules" label-position="top">
      <el-form-item prop="endTime" label="截止时间">
        <el-date-picker type="datetime" v-model="dispatchData.endTime" range-separator="至" style="width: 100%;"
          format="yyyy-MM-dd HH:mm" value-format="yyyy-MM-dd  HH:mm" placeholder="请选择截止时间"/>
      </el-form-item>
      <el-form-item prop="owner" label="负责人">
        <el-select v-model="dispatchData.owner" filterable clearable placeholder="请选择负责人" value-key="userId">
          <el-option v-for="item in userOwnerList" :key="item.userId" :value="item.userId" :label="item.nickName">
            <div class="avatarBox" style="display: flex;align-items: center;">
              <iw-avatar :size="26" :user-name="item?.nickName" class="avatar" style="margin-right: 8px;"/>
              <span class="username">{{ item?.nickName + "（" + item?.phone + "）" }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item prop="executor" label="执行人">
        <el-select v-model="dispatchData.executor" filterable clearable placeholder="请选择执行人" value-key="userId">
          <el-option v-for="item in userOwnerList" :key="item.userId" :value="item.userId" :label="item.nickName">
            <div class="avatarBox" style="display: flex;align-items: center;">
              <iw-avatar :size="26" :user-name="item?.nickName" class="avatar" style="margin-right: 8px;"/>
              <span class="username">{{ item?.nickName + "（" + item?.phone + "）" }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="描述" prop="remark">
        <el-input v-model.trim="dispatchData.remark" type="textarea" show-word-limit :rows="5" 
          placeholder="请输入描述" :maxlength="300"/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {DatePicker} from "element-ui"
import iwAvatar from "components/iw/iwAvatar"

export default {
  name: "dispatchWork",
  props: {
    rowData: Object,
    multipleSelection: Array
  },
  components: {
    elDatePicker: DatePicker,
    iwAvatar
  },
  data() {
    return {
      userOwnerList: [],
      dispatchData: {},
      dispatchRules: {
        endTime: [
          {required: true, message: "请选择截止时间", trigger: "change"}
        ],
        owner: [
          {required: true, message: "请选择负责人", trigger: "change"}
        ],
        executor: [
          {required: true, message: "请选择执行人", trigger: "change"}
        ]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  mounted() {
    this.getUserList()
  },
  methods: {
    reset() {
      this.$refs["modelDatas"].resetFields()
    },
    getUserList() {
      http(api.selectUserRole, {projectId: this.getStationCode}).then((res) => {
        this.userOwnerList = res // 负责人列表和执行人列表相同
        this.userOwnerList.filter(e=>{
          if(e.userId == this.getAccountNameCn.userId){
            this.$set(this.dispatchData, "owner", e.userId)
            this.$set(this.dispatchData, "ownerName", e.accountNameCn + "(" + e.phone + ")")
          }
        })
      })
    },
    confirmDispatch() {
      this.$refs["modelDatas"].validate((valid) => {
        if (valid) {
          let workIdList = []
          if(this.rowData){
            workIdList = [this.rowData.id]
          }else{
            workIdList = this.multipleSelection.map(item => item.id)
          }
          let params = {
            endTime: this.dispatchData.endTime,
            executor: this.dispatchData.executor,
            executorName: this.userOwnerList.find(item => item.userId === this.dispatchData.executor).nickName 
              + "(" + this.userOwnerList.find(item => item.userId === this.dispatchData.executor).phone + ")",
            owner: this.dispatchData.owner,
            ownerName: this.userOwnerList.find(item => item.userId === this.dispatchData.owner).nickName
              + "(" + this.userOwnerList.find(item => item.userId === this.dispatchData.owner).phone + ")",
            remark: this.dispatchData.remark,
            workIdList
          }
          http(api.eventWorkDispatch, params).then(() => {
            this.$message.success("派工成功")
            this.$emit("dispatchWorkRefresh")
            this.$emit("refreshDetail")
          })
        } else {
          return false
        }
      })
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
