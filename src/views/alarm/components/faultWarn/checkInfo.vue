<template>
  <div class="checkInfo">
    <el-form label-position="top" inline :model="modelData" class="saveForm" :rules="rules" ref="modelDatas">
      <el-form-item prop="reason">
        <span slot="label" class="labels"><svg-icon icon-class="reason1"
                                                    class-name="titleIcon"></svg-icon>真实原因</span>
        <el-input type="textarea" placeholder="请填写" show-word-limit :rows="3" v-model.trim="modelData.reason"
                  :maxlength="300"></el-input>
      </el-form-item>
      <el-form-item prop="solution">
        <span slot="label" class="labels"><svg-icon icon-class="reason2"
                                                    class-name="titleIcon"></svg-icon>解决方案</span>
        <el-input type="textarea" placeholder="请填写" show-word-limit :rows="3" v-model.trim="modelData.solution"
                  :maxlength="300"></el-input>
      </el-form-item>
      <el-form-item><span slot="label" class="labels"><svg-icon icon-class="reason3" class-name="titleIcon"></svg-icon>附件</span>
        <uploadVue :fileLists="modelData.fileLists" @uploadUrl="uploadUrl"/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import uploadVue from "./uploadFiles.vue"
import api from "api"
import http from "http"

export default {
  props: {
    taskId: Number,
    oamContent: String,
    checkDetail: {
      type: Object,
      default: () => {
      }
    }
  },
  data() {
    return {
      modelData: {},
      rules: {
        reason: [
          {required: true, message: "请输入填写真实原因", trigger: "blur"}
        ],
        solution: [
          {required: true, message: "请填写解决方案", trigger: "blur"}
        ]
      }
    }
  },
  components: {
    uploadVue
  },
  created() {
    this.$set(this.modelData, "reason", this.oamContent)
    if (typeof this.checkDetail == "object") {
      this.$set(this.modelData, "reason", this.checkDetail?.reason)
      this.$set(this.modelData, "solution", this.checkDetail?.solution)
      this.$set(this.modelData, "fileLists", this.checkDetail?.fileList)
    }
  },
  methods: {
    // 上传的文件
    uploadUrl(fileList) {
      this.modelData.fileResourceUrls = fileList.join(",")
    },
    confirmAdd() {
      this.$refs["modelDatas"].validate((valid) => {
        if (valid) {
          // 抢单成功
          let params = {
            ...this.modelData,
            taskId: this.taskId
          }
          http(api.processSubmit, params).then(() => {
            // 验收成功
            this.$emit("checkSucc", true)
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
      top: 3px;
      margin-right: 4px;
    }

    .el-form-item {
      margin-right: 0;
    }

    .el-form-item__label:before {
      position: absolute;
      left: 100px;
    }

    .uploadBtn {
      background: var(--infoBtnColor);
      display: flex;
      align-items: center;

      span {
        color: var(--fontColorRegular);
        font-size: 20px;
        margin-right: 4px;
      }
    }
  }
}
</style>
