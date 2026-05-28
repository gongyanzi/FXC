<template>
  <el-dialog :close-on-click-modal="false" class="ep-modal" title="Excel导入" visible
             @close="$emit('close')">
    <p class="content-header">导入说明：</p>
    <p class="content">导入文件为EXCEL格式，请先下载模板进行必要信息填写，模板下载<span @click="download"
      class="module-doc-link">请点击这里</span>！
    </p>
    <p v-if="isFailed" class="error-content">上传的数据中存在错误数据，请点击
      <a :download="fileName" :href="errorHref" class="module-doc-link-error">下载错误数据</a>
      !
    </p>
    <el-progress v-show="progressVisible" :percentage="percentage" :status="progressStatus" :stroke-width="18"
                 :text-inside="true"/>
    <div class="upload-wrapper">
      <el-upload ref="upload" :action="action" :auto-upload=false :data="{projectId: getStationCode}"
                 :file-list="fileList" :headers="uploadHeaders"
                 :limit="2" :on-change="handleChange"
                 :on-error="onError" :on-progress="handleUploading"
                 :on-success="onSuccess" :show-file-list="false" class="file-upload">
        <div class="trigger">
          <el-input :value="fileName"/>
          <el-button type="primary">选择文件</el-button>
        </div>
      </el-upload>
      <el-button v-show="!!fileName" class="upload-btn" @click="upload">开始上传</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {Dialog, Progress, Upload} from "element-ui"
import http from "http"
import {get, map} from "lodash"
import {mapGetters} from "vuex"

export default {
  name: "importModal",
  components: {
    elDialog: Dialog,
    elUpload: Upload,
    elProgress: Progress
  },
  data() {
    return {
      fileName: "",
      percentage: 0,
      progressVisible: false,
      fileList: [],
      uploadHeaders: {
        Authorization: sessionStorage.getItem("token")
      },
      isSuccess: false,
      isFailed: false,
      errorFile: null
    }
  },
  props: {
    uploadApi: Object,
    templateHref: String,
    action: String
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"]),
    progressStatus() {
      if (this.isFailed) {
        return "exception"
      } else if (this.isSuccess) {
        return "success"
      }
      return undefined
    },
    errorHref() {
      if (this.errorFile) {
        return window.URL.createObjectURL(this.errorFile)
      }
      return ""
    }
  },
  methods: {
    handleUploading() {
      this.percentage = 50
    },
    onSuccess(res) {
      if (res.code == "10801") {
        this.$confirm("有相同的SN设备，继续导入就会覆盖对应数据,确定导入吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            this.handleAvatarSuccess()
          })
          .catch(() => {
            this.percentage = 100
            this.isFailed = true
            this.alert("error", "上传失败")
            this.copyFailedFile(this.fileList[0]?.raw)
          })
      } else if (res.code == "200") {
        this.handleAvatarSuccess()
      } else {
        this.percentage = 100
        this.isFailed = true
        this.alert("error", res.msg)
        this.copyFailedFile(this.fileList[0]?.raw)
      }
    },
    onError(error) {
      this.isFailed = true
      this.alert("error", get(error, "msg", "上传失败！"))
    },
    copyFailedFile(file) {
      if (file) {
        let reader = new FileReader()
        reader.onload = (event) => {
          this.errorFile = new File([event.target.result], file.name, {type: file.type})
        }
        reader.readAsArrayBuffer(file)
      }
    },
    alert(type, message) {
      this.$message({type, message})
    },
    upload() {
      const file = this.fileList[0].raw
      if (file) {
        file.slice(0, 1).arrayBuffer().then(() => {
          this.percentage = 0
          this.fileList = map(this.fileList, file => ({...file, status: "ready", response: undefined}))
          this.isSuccess = false
          this.isFailed = false
          this.progressVisible = true
          this.$nextTick(() => this.$refs.upload.submit())
        }).catch(() => {
          this.alert("error", "检测到文件被修改，请重新上传文件")
        })
      }
    },
    handleAvatarSuccess() {
      if (this.uploadApi) {
        const formData = new FormData()
        formData.append("file", this.fileList[0].raw)
        formData.append("projectId", this.getStationCode)
        formData.append("customId", this.getAccountNameCn?.customId)
        http(this.uploadApi, formData).then(() => {
          this.percentage = 100
          this.isSuccess = true
          this.alert("success", "上传成功")
          this.$emit("success")
        }).catch(() => {
          this.percentage = 100
          this.isFailed = true
          this.copyFailedFile(this.fileList[0].raw)
        })
      } else {
        this.percentage = 100
        this.isSuccess = true
        this.alert("success", "上传成功")
        this.$emit("success")
      }
    },
    handleChange(file) {
      if (file.status === "ready") {
        this.fileName = file.name
        this.fileList = [file]
        this.progressVisible = false
      }
    },
    download() {
      window.location.href = this.templateHref + "?projectId=" + this.getStationCode
    }
  }
}
</script>

<style lang="less" scoped>
.content-header {
  font-weight: bold;
  margin-bottom: 8px;
  font-size: 16px;
}

.content {
  font-size: 14px;
  margin: 10px 0 20px 0;
}

.module-doc-link {
  color: var(--themeColor);
  cursor: pointer;
}

.module-doc-link-error {
  color: #f56c6c;
}

.trigger {
  display: flex;
  width: 100%;

  & > .el-button {
    margin-left: 20px;
  }
}

.file-upload {
  flex: 1;
}

.upload-wrapper {
  display: flex;
  margin-bottom: 20px;

  .upload-btn {
    margin-left: 20px;
  }
}

/deep/ .el-upload {
  display: block;
}

/deep/ .el-progress {
  margin-bottom: 20px;
}
</style>
