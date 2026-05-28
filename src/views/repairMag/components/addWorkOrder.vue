<template>
  <div class="workOrder">
    <!-- <span>告警工单</span> -->
    <div class="headTit">派工</div>
    <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelDatas">
      <!-- <el-form-item prop="workName">
        <div slot="label" class="prompt">
          <span class="tables">工单名称</span>
          <span class="promtName"><svg-icon icon-class="info" class-name="imgIcon"></svg-icon>工单默认名称为告警信息</span>
        </div>
        <el-input v-model.trim="modelData.workName" placeholder="请输入工单名称" :maxlength="30">
        </el-input>
      </el-form-item> -->
      <el-form-item prop="date">
        <div slot="label" class="prompt">
          <span class="tables">执行时间</span>
        </div>
        <el-date-picker type="datetimerange" v-model="modelData.date" range-separator="至" style="width: 100%;"
                        format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd  HH:mm:ss" start-placeholder="开始时间"
                        end-placeholder="结束时间" :picker-options="pickerOptions"/>
      </el-form-item>
      <el-form-item prop="ownerName">
        <div slot="label" class="prompt">
          <span class="tables">负责人</span>
        </div>
        <el-select v-model="modelData.ownerName" filterable multiple collapse-tags clearable placeholder="请选择负责人"
                   class="sels" value-key="userId">
          <el-option v-for="item in userOwnerList" :key="item.userId" :value="item" :label="item.nickName">
            <div class="avatarBox" style="display: flex;align-items: center;">
              <iw-avatar :size="26" :user-name="item?.nickName" class="avatar" style="margin-right: 8px;"/>
              <span class="username">{{ item?.nickName + "（" + item?.phone + "）" }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item prop="executor">
        <span slot="label" class="prompt">
          <span class="tables">执行人</span>
        </span>
        <el-select v-model="modelData.executor" filterable multiple collapse-tags clearable placeholder="请选择执行人"
                   class="sels" value-key="userId">
          <el-option v-for="item in userList" :key="item.userId" :value="item" :label="item.nickName">
            <div class="avatarBox" style="display: flex;align-items: center;">
              <iw-avatar :size="26" :user-name="item?.nickName" class="avatar" style="margin-right: 8px;"/>
              <span class="username">{{ item?.nickName + "（" + item?.phone + "）" }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="任务描述" prop="description">
        <el-input type="textarea" show-word-limit :rows="5" placeholder="请输入描述内容（选填）"
                  v-model.trim="modelData.description" :maxlength="300"/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import iwAvatar from "components/iw/iwAvatar"
import {DatePicker} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"

export default {
  components: {
    elDatePicker: DatePicker,
    iwAvatar
  },
  data() {
    return {
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 8.64e7
        }
      },
      userList: [],
      userOwnerList: [],
      modelData: {},
      rules: {
        workName: [
          {required: true, message: "请输入工单名称", trigger: "blur"}
        ],
        date: [
          {required: true, message: "请选择执行时间", trigger: "blur"}
        ],
        ownerName: [
          {required: true, message: "请选择负责人", trigger: "blur"}
        ],
        executor: [
          {required: true, message: "请选择执行人", trigger: "blur"}
        ]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  props: {
    oamWarning: {
      type: Object
    }
  },
  mounted() {
    this.getUserList()
  },
  methods: {
    reset() {
      this.$refs["modelDatas"].resetFields()
    },
    getUserList() {
      let obj = {
        projectId: this.getStationCode,
        breakerCode: this.oamWarning?.breakerCode
      }
      http(api.selectUserHasBreakerRole, obj).then((res) => {
        this.userList = res
        this.userOwnerList = res
        this.userList.filter(e=>{
          if(e.userId == this.getAccountNameCn.userId){
            this.modelData.ownerName = [e]
          }
        })
      })
    },
    confirmAdd() {
      this.$refs["modelDatas"].validate((valid) => {
        if (valid) {
          let executor = []
          let executorName = []
          let owner = []
          let ownerName = []
          this.modelData.executor.forEach(item => {
            executor.push(item.userId)
            executorName.push(item.nickName)
          })
          this.modelData.ownerName.forEach(item => {
            owner.push(item.userId)
            ownerName.push(item.nickName)
          })
          let params = {
            description: this.modelData.description,
            executor: executor.join(","),
            executorName: executorName.join(","),
            owner: owner.join(","),
            ownerName: ownerName.join(","),
            planExecutionStartTime: this.modelData.date?.[0],
            planExecutionEndTime: this.modelData.date?.[1],
            workId: this.oamWarning.workId
          }
          http(api.workDispatchWorkers, params).then(() => {
            // 新增成功
            this.$message({
              type: "success",
              message: "派单成功"
            })
            this.$emit("saveWork", true)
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
  .headTit {
    color: var(--fontColorTitle);
    font-size: 18px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 24px;
    line-height: 18px;
    font-weight: bold;

    span {
      color: var(--warn);
      padding: 2px 7px;
      border: 1px solid var(--warn);
      margin-left: 4px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 100;
    }
  }

  /deep/ .el-form-item__label:before {
    content: '';
    display: none;
  }

  .prompt {
    padding-left: 0px;
    color: var(--fontColorDisabled);
    line-height: 18px;
    display: flex;
    justify-content: space-between;

    .tables {
      color: var(--fontColorTitle);

      &:before {
        content: '*';
        color: #f56c6c;
        margin-right: 4px;
      }
    }

    .promtName {
      font-weight: 100;
      font-size: 14px;
    }

    .imgIcon {
      width: 20px;
      height: 20px;
      vertical-align: middle;
      margin-right: 2px;
    }
  }

  /deep/ .el-form-item {
    width: 100%;
    margin-bottom: 0;

    .el-form-item__label {
      position: relative;
      font-size: 16px;
      color: var(--fontColorTitle) !important;
      line-height: 16px;
      font-weight: bold;
      margin-top: 24px;
      margin-bottom: 16px;
      padding: 0;
      width: 100%;
    }
  }

  .sels {
    width: 100% !important;
  }

  .avatarBox {

  }
}
  .avatar{
    display: flex;
    align-items: center;
  }
</style>
