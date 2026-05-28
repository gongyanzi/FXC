<template>
  <el-dialog class="ep-modal" visible title="批量导入设备" :close-on-click-modal="false" @close="$emit('close')">
    <div v-if="!isSuccess">
      <p class="content">
        请先<span @click="download" class="module-doc-link">下载模版</span>进行必要信息填写后上传
      </p>
      <!-- <p v-if="isFailed" class="error-content">
        上传的数据中存在错误数据，请点击
        <a :download="fileName" :href="errorHref" class="module-doc-link-error">下载错误数据！</a> 
      </p> -->
      <el-progress v-show="progressVisible" :stroke-width="18" :text-inside="true"
        :percentage="percentage" :status="progressStatus"/>
      <div class="upload-wrapper">
        <el-upload
          ref="upload"
          :action="action"
          :auto-upload="false"
          :data="{ projectId: getStationCode }"
          :file-list="fileList"
          :headers="uploadHeaders"
          :limit="2"
          :on-change="handleChange"
          :on-error="onError"
          :on-progress="handleUploading"
          :on-success="onSuccess"
          :show-file-list="false"
          class="file-upload"
        >
          <div class="trigger">
            <el-input :value="fileName" />
            <el-button type="primary">选择文件</el-button>
          </div>
        </el-upload>
        <el-button v-show="!!fileName" class="upload-btn" @click="startUpload">开始上传</el-button>
      </div>
    </div>
    <div v-else>
     <p class="content">
      批量导入结束。成功<span class="module-doc-link">{{ importResult.successNum }}</span>条，
        失败<span style="color: red;">{{ importResult.failureNum }}</span>条。
      <span v-if="importResult.failureNum > 0">
        请下载<span @click="downloadErrorData" class="module-doc-link">信息核对表</span>进行查看。
      </span>
      </p>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="endClose">确定</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import http from "http"
import {mapGetters} from "vuex"
import {get, map} from "lodash"
import {Dialog, Progress, Upload} from "element-ui"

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
      errorFile: null,
      // 新增：存储导入结果
      importResult: {
        successNum: 0,
        failureNum: 0,
        batchId: null
      }
    }
  },
  props: {
    action: String, // 上传接口
    uploadApi: String, // 上传接口
    templateHref: Object, // 模板下载接口
    exportEquipmentError: Object // 错误数据下载接口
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
    handleChange(file) {
      if (file.status === "ready") {
        this.fileName = file.name
        this.fileList = [file]
        this.progressVisible = false
      }
    },
    startUpload() {
      const file = this.fileList[0].raw
      if (file) {
        file.slice(0, 1).arrayBuffer().then(() => {
          this.percentage = 0
          this.fileList = map(this.fileList, (file) => ({
            ...file,
            status: "ready",
            response: undefined
          }))
          this.isSuccess = false
          this.isFailed = false
          this.progressVisible = true
          this.$nextTick(() => this.$refs.upload.submit())
        }).catch(() => {
          this.alert("error", "检测到文件被修改，请重新上传文件")
        })
      }
    },
    handleUploading() {
      this.percentage = 50
    },
    onSuccess(res) {
      if (res.code == "10801") {
        this.$confirm(
          "有相同的SN设备，继续导入就会覆盖对应数据,确定导入吗？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        ).then(() => {
          this.handleAvatarSuccess()
        }).catch(() => {
          this.percentage = 100
          this.isFailed = true
          this.alert("error", "上传失败")
          this.copyFailedFile(this.fileList[0]?.raw)
        })
      } else if (res.code == "200") {
        const {successNum, failureNum, batchId} = res.data || {}
        this.importResult = {
          successNum: successNum || 0,
          failureNum: failureNum || 0,
          batchId: batchId || null
        }
        this.handleAvatarSuccess()
      } else {
        this.percentage = 100
        this.isFailed = true
        this.alert("error", res.msg)
        this.copyFailedFile(this.fileList[0]?.raw)
      }
    },
    handleAvatarSuccess() {
      if (this.uploadApi) {
        const formData = new FormData()
        formData.append("file", this.fileList[0].raw)
        formData.append("projectId", this.getStationCode)
        formData.append("customId", this.getAccountNameCn?.customId)
        http(this.uploadApi, formData)
          .then(() => {
            this.percentage = 100
            this.alert("success", "上传成功")
            this.$emit("success")
          })
          .catch(() => {
            this.percentage = 100
            this.isSuccess = true
            // this.isFailed = true
            this.copyFailedFile(this.fileList[0].raw)
          })
      } else {
        this.percentage = 100
        // this.isSuccess = true
        this.alert("success", "上传成功")
        this.$emit("success")
      }
    },
    alert(type, message) {
      this.$message({type, message})
    },
    onError(error) {
      this.isFailed = true
      this.alert("error", get(error, "msg", "上传失败！"))
    },
    copyFailedFile(file) {
      if (file) {
        let reader = new FileReader()
        reader.onload = (event) => {
          this.errorFile = new File([event.target.result], file.name, {
            type: file.type
          })
        }
        reader.readAsArrayBuffer(file)
      }
    },
    endClose(){
      this.$emit("success")
    },
    download() {
      http(this.templateHref, {projectId: this.getStationCode})
        .then(res => {
          const link = document.createElement("a")
          link.href = window.URL.createObjectURL(new Blob([res]))
          link.setAttribute("download", "设备导入模板.xlsx")
          document.body.appendChild(link)
          link.click()   
        })
        .catch(() => {
          this.$message.warning("下载失败，请联系相关人员")
        })
    },
    downloadErrorData() {
      http(this.exportEquipmentError, {projectId: this.getStationCode, batchId: this.importResult.batchId})
        .then(res => {
          const link = document.createElement("a")
          link.href = window.URL.createObjectURL(new Blob([res]))
          link.setAttribute("download", "信息核对表.xlsx")
          document.body.appendChild(link)
          link.click()   
        })
        .catch(() => {
          this.$message.warning("下载失败，请联系相关人员")
        })
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .el-dialog .el-dialog__title {
  font-size: 18px !important;
}

::v-deep .el-dialog .el-dialog__body {
  padding: 20px;
}
.content {
  font-size: 16px;
  color: var(--fontColorTitle);
  margin-bottom: 20px;
  padding: 0;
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
.dialog-footer{
  text-align: right;
}
</style>
