<template>
  <div class="iwUploadImgs">
    <el-upload 
      action="#" 
      multiple
      list-type="picture-card"
      :file-list="fileList" 
      :limit="limit"
      :before-upload="beforeAvatarUpload"
      :on-preview="handlePictureCardPreview" 
      :on-remove="handleRemove" 
      :http-request="handleAvatarSuccess"
      :class="[{ 'hide-upload': fileList.length >= limit, 'show-upload': fileList.length < limit }, size]">
      <i class="el-icon-plus"></i>
      <div class="el-upload__tip" slot="tip">
        <i class="el-icon-warning-outline"></i>
        <div class="el-upload__tip" slot="tip">支持格式：jpg、jpeg、png。建议上传背景透明，尺寸 400 × 120px的图片</div>
      </div>
    </el-upload>
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>
  </div>
</template>

<script>
import {Upload, Dialog} from "element-ui"
import {get, drop, replace, includes, join} from "lodash"
import api from "api"
import http from "http"

export default {
  name: "ImageUpload",
  components: {
    elUpload: Upload,
    elDialog: Dialog
  },
  props: {
    imgSize: {
      type: Number,
      default: 10
    },
    limit: {
      type: Number,
      default: 1
    },
    pic: {
      type: String
    },
    size: {
      type: String
    },
    imageTypes: {
      type: Array,
      default: () => ["jpeg", "jpg", "png", "bmp"]
    }
  },
  data() {
    return {
      dialogImageUrl: "",
      dialogVisible: false,
      fileList: []
    }
  },
  methods: {
    beforeAvatarUpload(file) {
      const fileType = replace(file.type, "image/", "")
      const isValidType = includes(this.imageTypes, fileType)
      const isValidSize = file.size / 1024 < this.imgSize
      if (!isValidType) {
        this.$message.error(`请上传正确的图片格式（${join(this.imageTypes, ", ")}）`)
      }
      if (!isValidSize) {
        this.$message.error(`图片大小不超过${this.imgSize}K`)
      }
      return isValidType && isValidSize
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    handleRemove(file, fileList) {
      this.fileList = fileList
      this.$emit("fileListChange", "")
    },
    fileListChange(file, fileList) {
      const img = get(fileList, "[0].response.data", "")
      if (img) {
        this.fileList = fileList
        this.$emit("fileListChange", img)
      } else {
        this.fileList = drop(fileList)
        this.$message.error({message: "图片上传失败", offset: 70})
      }
    },
    // 上传图片
    handleAvatarSuccess(data) {
      this.fileList = [data.file]
      const formData = new FormData()
      formData.append("file", data.file)
      http(api.fileUpload, formData).then((res) => {
        this.fileList = [{url: this.$imageUrls + res, name: res}]
        this.$emit("fileListChange", res)
      }).catch(() => {
        this.fileList = []
      })
    }
  },
  watch: {
    pic: {
      handler() {
        if (this.pic) {
          const img = get(this.fileList, "[0].response.data", "")
          if (img !== this.pic) {
            this.fileList = [{url: this.$imageUrls + this.pic, name: this.pic}]
          }
        } else {
          this.fileList = []
        }
      },
      immediate: true,
      deep: true
    }
  }
}
</script>

<style lang="less" scoped>
::v-deep .el-upload {
  width: 100%;
  height: 120px;
  line-height: 120px;
  font-size: 20px;
  background: var(--background2ndLvContainer);
  border-radius: 4px;
  border: 1px solid var(--border);
}

.el-upload__tip {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--fontColorSecondary);
  margin-top: 0px;

  .el-icon-warning-outline {
    color: #F2A230;
    font-size: 16px;
    margin-right: 4px;
  }
}
.hide-upload {
  ::v-deep .el-upload.el-upload--picture-card {
    display: none;
  }
}
::v-deep img.el-upload-list__item-thumbnail {
  object-fit: contain;
  background: var(--background1stLvContainer);
}
::v-deep .el-upload-list__item {
  width: 100%;
  transition: none !important;
  border: 1px solid var(--border) !important;
}
::v-deep .el-dialog__header {
  border-bottom: none;
}
</style>
