<template>
  <IwModal :visible.sync="dialogVisible" title="上传文档" @close="father" width="640px">
    <el-upload class="upload-demo" drag action="#" :auto-upload="false"
               accept=".doc,.docx,.docm,.PDF,.jpg,jpeg,.gif,.png,BMP,DWG,.xls,.xlsx,.pdf,.dwg,.bmp"
               :file-list="fileList"
               :on-change="beforeAvatarUpload">
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <!-- <div class="el-upload__tip" slot="tip">只能上传jpg/png文件，且不超过500kb</div> -->
    </el-upload>
    <template slot="footer">
      <el-button type="info" @click="father">取消</el-button>
      <el-button type="primary" @click="addDomain()" :loading="isLoading">确定</el-button>
    </template>

  </IwModal>
</template>

<script>
import {Upload} from "element-ui"
import http from "http"
import api from "../../../api/api"
import IwModal from "../../../components/iw/iwModal"

export default {
  name: "ImageUpload",
  components: {
    elUpload: Upload,
    IwModal
  },
  props: {
    breakerCode: {
      type: String
    }
  },
  data() {
    return {
      dialogVisible: true,
      fileList: [],
      url: "",
      isLoading: false,
      allowedFileTypes: [
        "doc",
        "docx",
        "docm",
        "PDF",
        "jpg",
        "jpeg",
        "gif",
        "png",
        "BMP",
        "DWG",
        "xls",
        "xlsx",
        "pdf",
        "dwg",
        "bmp"
      ]
    }
  },
  mounted() {
    // if (this.pic) {
    //   this.fileList = [{ url: this.$imageUrls + this.pic, name: this.pic }]
    // }
  },
  methods: {
    beforeAvatarUpload(file, fileList) {
      const spstr = file.name.split(".")
      const isLt30M = file.size / 1024 / 1024 < 30
      if (this.allowedFileTypes.indexOf(spstr[spstr.length - 1]) === -1) {
        this.$message.error("格式不正确")
        fileList.pop()
      } else if (!isLt30M) {
        this.$message.error("文件大小不能超过30MB")
        fileList.pop()
      } else {
        this.fileList = fileList
      }
    },

    addDomain() {
      this.isLoading = true
      if (this.fileList.length > 0) {
        let formData = new FormData()
        this.fileList.forEach((v) => {
          formData.append("file", v.raw)
        })
        http(api.batchUploadFile, formData).then((res) => {
          this.cbAnnexSave(res)
        }).finally(() => this.isLoading = false)
      } else {
        this.isLoading = false
        this.$message({
          type: "warning",
          message: "请先选择上传的文件"
        })
      }
    },
    cbAnnexSave(items) {
      let obj = items.map((item) => {
        return {
          "breakerCode": this.breakerCode,
          "fileName": item.name,
          "fileType": item.type,
          "fileUrl": item.downloadUrl,
          "size": item.size
        }

      })
      http(api.cbAnnexSave, obj).then(() => {
        this.$message({
          type: "success",
          message: "上传成功"
        })
        this.$emit("cbAnnexLis")
        this.$emit("fatherMethod")
      })
    },
    father() {
      this.$emit("fatherMethod")
    }
  },

  watch: {
    breakerCode() {
    }
  }
}
</script>

<style scoped lang="less">

/deep/ .el-upload, /deep/ .el-upload-dragger {
  width: 100% !important;
  background: var(--backgroundWhole);
  border: var(--backgroundWhole) 1px dashed;
  height: 120px;

  .el-upload__text {
    color: var(--fontColorSecondary);

    em {
      color: var(--themeColor) !important;
    }
  }
}

/deep/ .el-icon-upload {
  margin: 0px;
  color: var(--fontColorSecondary);
}

/deep/ .el-icon-upload:before {
  content: "\e6d9" !important;
  font-size: 20px;
}
</style>
