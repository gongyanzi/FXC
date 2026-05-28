<template>
  <div class="image-upload">
    <el-upload action="#" :on-preview="handlePictureCardPreview" list-type="picture-card"
               :http-request="handleAvatarSuccess"
               :on-remove="handleRemove" :limit="limit"
               :class="[{ 'hide-upload': fileList.length >= limit, 'show-upload': fileList.length < limit }, size]"
               :file-list="fileList" :before-upload="beforeAvatarUpload" :disabled="disabled">
      <div class="upload-icon">
        <i v-if="!disabled" class="el-icon-plus"/>
        <i class="noPic" v-else>暂无图片</i>
      </div>
    </el-upload>
    <span v-if="!hideSizeText && imgSize && sizeHintText" class="size-alert">
      <svg-icon icon-class="tishi" class-name="operIcon"/>
      支持格式：jpg、jpeg、png。建议上传背景透明，尺寸 {{ sizeHintText }}的图片</span>
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>
  </div>
</template>

<script>
import {Dialog, Upload} from "element-ui"
import {drop, get, includes, join, replace} from "lodash"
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
    disabled: {
      type: Boolean
    },
    hideSizeText: Boolean,
    imageTypes: {
      type: Array,
      default: () => ["jpeg", "jpg", "png", "bmp"]
    },
    sizeHintText: {
      type: String,
      default: () => "400 × 120px"
    }
  },
  data() {
    return {
      dialogImageUrl: "",
      dialogVisible: false,
      fileList: [],
      action: api.fileUpload.url,
      url: ""
    }
  },
  methods: {
    handleRemove(file, fileList) {
      this.fileList = fileList
      this.$emit("change", "")
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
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
    change(file, fileList) {
      const img = get(fileList, "[0].response.data", "")
      if (img) {
        this.fileList = fileList
        this.$emit("change", img)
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
        this.$emit("change", res)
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
/deep/ .small {

  .el-upload-list {
    height: 120px !important;
  }

  .el-upload-list__item {
    width: 400px !important;
    height: 120px !important;
    margin-bottom: 0;

    .el-progress,
    .el-progress-circle {
      width: 400px !important;
      height: 120px !important;
    }
  }

  .el-upload--picture-card {
    width: 400px !important;
    height: 120px !important;
  }

  .hide-upload {
    height: 120px !important;
  }
}

/deep/ img.el-upload-list__item-thumbnail {
  object-fit: contain;
  background: var(--background1stLvContainer);
}

.hide-upload {

  display: flex;

  /deep/ .el-upload.el-upload--picture-card {
    display: none;
  }
}

/deep/ .el-upload-list__item {
  transition: none !important;
  border: 1px solid var(--border) !important;
}

/deep/ .el-upload--picture-card {
  background: none !important;
  border: 1px solid var(--border) !important;
}

.upload-icon {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #8A9094;
  font-size: 12px;
  background: var(--background2ndLvContainer);
  border-radius: 6px;

  .noPic {
    font-size: 12px;
    line-height: 14px;
    font-style: unset;
  }
}

.size-alert {
  width: 600px;
  height: 14px;
  font-size: 14px;
  font-weight: 400;
  margin-top: 16px;
  color: var(--fontColorSecondary);
  line-height: 14px;
  display: flex;
  align-items: center;
  .operIcon{
    width: 16px;
    height: 16px;
    margin-right: 8px;
  }
}

/deep/ .el-dialog__header {
  border-bottom: none;
}

/deep/ .middle {

  .el-upload-list {
    height: 120px !important;
  }

  .el-upload-list__item {
    width: 400px !important;
    height: 120px !important;
    margin-bottom: 0;

    .el-progress,
    .el-progress-circle {
      width: 400px !important;
      height: 120px !important;
    }
  }

  .el-upload--picture-card {
    width: 120px !important;
    height: 120px !important;
  }

  .hide-upload {
    height: 120px !important;
  }
}
</style>
