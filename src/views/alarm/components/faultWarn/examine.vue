<template>
  <div class="checkInfo">
    <el-form label-position="top" inline class="saveForm" ref="modelDatas">
      <el-form-item>
        <span slot="label" class="labels"><svg-icon icon-class="reason4"
                                                    class-name="titleIcon"></svg-icon>领导意见</span>
        <el-input type="textarea" placeholder="请填写" show-word-limit :rows="3" v-model.trim="modelData.advice"
                  :maxlength="200"></el-input>
      </el-form-item>
      <div class="operBtn">
        <el-button class="reject" @click="confirmAdds(1)" :loading="loadingReject" type="primary">驳回</el-button>
        <el-button type="primary" @click="confirmAdds(0)" :loading="loadingAccept">批准</el-button>
      </div>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import http from "http"

export default {
  props: {
    taskId: Number,
    workId: Number
  },
  data() {
    return {
      loadingReject: false,
      loadingAccept: false,
      modelData: {
        advice: ""
      }
    }
  },
  methods: {
    // 批准
    confirmAdds(type) {
      if(type == 1){
        if(this.modelData.advice == ""){
          this.$message({
            type: "error",
            message: "驳回时领导意见不能为空"
          })
          return
        }
        this.loadingReject = true
      }else{
        this.loadingAccept = true
      }
      http(api.grabTask, {taskId: this.taskId}).then(() => {
        // 抢单成功
        let params = {
          result: type,
          workId: this.workId,
          taskId: this.taskId,
          advice: this.modelData.advice
        }
        http(api.auditSubmit, params).then(() => {

          this.loading = false
          this.modelData.advice = ""
          // 审核
          if (type == 0) {
            this.loadingAccept = false
            this.$message({
              type: "success",
              message: "审核成功"
            })
          } else {
            this.loadingReject = false
            this.$message({
              type: "success",
              message: "驳回成功"
            })
          }
          this.$emit("checkSucc", type == 0 ? false : true)
        }).catch(() => {
          this.loadingAccept = false
          this.loadingReject = false
        })
      })

    }
  }
}
</script>
<style lang="less" scoped>
.checkInfo {
  .saveForm {
    display: flex;
    flex-direction: column;

    .el-form-item__label {
      display: flex;
      align-items: center;
      justify-content: center;

      .labels {
        line-height: 16px;
      }
    }

    .titleIcon {
      width: 18px;
      height: 18px;
      position: relative;
      top: 4px;
      margin-right: 4px;
    }

    .el-form-item {
      margin-right: 0;
    }

    .el-form-item__label:before {
      position: absolute;
      left: 100px;
    }

    .operBtn {
      width: 100%;
      display: flex;
      justify-content: space-between;

      /deep/ .el-button {
        width: 284px;
      }

      .reject {
        background: var(--error);
        border: 1px solid var(--error);

        &:hover {
          background: var(--errorHover);
          border: 1px solid var(--errorHover);
        }
      }
    }
  }
}
</style>
