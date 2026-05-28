<template>
  <div class="image-upload">
    <div class="upload-container">
      <el-upload
        :class="[
          {
            'hide-upload': fileList.length >= limit,
            'show-upload': fileList.length < limit,
          },
          size,
        ]"
        action="#"
        list-type="picture-card"
        :file-list="fileList"
        :before-upload="beforeAvatarUpload"
        :http-request="handleAvatarSuccess"
        :on-preview="handlePictureCardPreview"
        :on-remove="handleRemove"
        :multiple="multiple"
        :limit="limit"
        :disabled="disabled"
        :on-exceed="handleExceed"
      >
        <div class="upload-icon">
          <i v-if="!disabled" class="el-icon-plus" />
          <i class="noPic" v-else>暂无图片</i>
        </div>

        <!-- 图片列表显示 -->
        <template #file="{ file }">
          <div class="image-item">
            <img class="el-upload-list__item-thumbnail" :src="file.url" />
            <span class="el-upload-list__item-actions">
              <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                <i class="el-icon-zoom-in"></i>
              </span>
              <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleRemove(file)">
                <i class="el-icon-delete"></i>
              </span>
            </span>
          </div>
        </template>
      </el-upload>
    </div>

    <span v-if="!hideSizeText && imgSize" class="size-alert">大小不超过{{ imgSize }}K</span>

    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img :src="dialogImageUrl" alt="" class="detail-img" />
    </el-dialog>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {Dialog, Upload, Message} from "element-ui"
import {get, includes, join, last, replace} from "lodash"

export default {
  name: "imageUpload",
  components: {
    elUpload: Upload,
    elDialog: Dialog
  },
  props: {
    imgSize: {
      type: Number,
      default: 950
    },
    multiple: {
      type: Boolean,
      default: true // 默认支持多选
    },
    limit: {
      type: Number,
      default: 5 // 增加默认限制数量
    },
    pic: {
      type: [String, Array], // 支持字符串和数组
      default: () => []
    },
    size: {
      type: String,
      default: "middle"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    hideSizeText: Boolean,
    imageTypes: {
      type: Array,
      default: () => ["jpeg", "jpg", "png", "bmp"]
    }
  },
  data() {
    return {
      action: api.fileUpload.url,
      fileList: [],
      url: "",
      dialogVisible: false,
      dialogImageUrl: "",
      uploading: false,
      // 新增：用于跟踪正在上传的文件
      uploadingFiles: new Set()
    }
  },
  watch: {
    pic: {
      handler(newVal) {
        this.initFileList(newVal)
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 初始化文件列表
    initFileList(pic) {
      if (!pic) {
        this.fileList = []
        return
      }
      if (Array.isArray(pic)) {
        // 处理数组形式的图片
        this.fileList = pic.map((item) => ({
          url: this.$imageUrls + item,
          name: item,
          response: {data: item}
        }))
      } else {
        // 处理字符串形式的单张图片
        const img = get(this.fileList, "[0].response.data", "")
        if (img !== pic) {
          this.fileList = [
            {url: this.$imageUrls + pic, name: pic, response: {data: pic}}
          ]
        }
      }
    },
    beforeAvatarUpload(file) {
      return new Promise((resolve, reject) => {
        const fileType = last(file?.name?.split(".")) || replace(file.type, "image/", "")
        const isValidType = includes(this.imageTypes, fileType.toLowerCase())
        const isValidSize = file.size / 1024 < this.imgSize
        const errorMsg = []

        if (!isValidType) {
          errorMsg.push(`请上传正确的图片格式（${join(this.imageTypes, ", ")}）`)
        }
        if (!isValidSize) {
          errorMsg.push(`图片大小不超过${this.imgSize}K`)
        }

        if (errorMsg.length) {
          Message.error(errorMsg.join("且"))
          reject(new Error(errorMsg.join("且")))
        } else {
          resolve(true)
        }
      })
    },
    
    // 修复：上传图片方法
    async handleAvatarSuccess(data) {
      const file = data.file
      
      // 检查是否已经在上传中
      if (this.uploadingFiles.has(file.uid)) {
        return
      }
      
      this.uploadingFiles.add(file.uid)
      
      try {
        const formData = new FormData()
        formData.append("file", file)

        const res = await http(api.fileUpload, formData)

        if (this.multiple) {
          // 多图上传 - 添加到现有列表
          const newFile = {
            uid: file.uid,
            url: this.$imageUrls + res,
            name: res,
            response: {data: res}
          }
          
          // 确保不会重复添加
          if (!this.fileList.some(item => item.uid === file.uid)) {
            this.fileList = [...this.fileList, newFile]
            this.emitChange()
          }
        } else {
          // 单图上传 - 替换现有图片
          this.fileList = [
            {
              uid: file.uid,
              url: this.$imageUrls + res,
              name: res,
              response: {data: res}
            }
          ]
          this.emitChange()
        }
      } catch (error) {
        Message.error("图片上传失败")
        // 移除上传失败的文件
        this.fileList = this.fileList.filter(
          (item) => item.uid !== file.uid
        )
      } finally {
        // 清理上传状态
        this.uploadingFiles.delete(file.uid)
      }
    },
    // 触发change事件
    emitChange() {
      if (this.multiple) {
        const urls = this.fileList.map((file) =>
          get(file, "response.data", file.name?.replace(this.$imageUrls, ""))
        )
        this.$emit("uploadImage", urls)
      } else {
        const url =
          this.fileList.length > 0
            ? get(
              this.fileList[0],
              "response.data",
              this.fileList[0].name?.replace(this.$imageUrls, "")
            )
            : ""
        this.$emit("uploadImage", url)
      }
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    handleRemove(file, fileList) {
      this.fileList = fileList || this.fileList.filter((item) => item.uid !== file.uid)
      this.emitChange()
    },
    handleExceed() {
      Message.warning(`最多只能上传 ${this.limit} 张图片`)
    }
  }
}
</script>

<style lang="less" scoped>
.image-upload {
  .upload-container {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
  }

  // 小尺寸样式
  /deep/ .small {
    .el-upload-list {
      display: contents !important;
    }

    .el-upload-list__item {
      width: 100px !important;
      height: 100px !important;
      margin: 0 10px 0 0 !important;

      .el-progress,
      .el-progress-circle {
        width: 100px !important;
        height: 100px !important;
      }
    }

    .el-upload--picture-card {
      width: 100px !important;
      height: 100px !important;
      margin: 0 !important;
    }
  }

  // 中尺寸样式
  /deep/ .middle {
    .el-upload-list {
      display: contents !important;
    }

    .el-upload-list__item {
      width: 150px !important;
      height: 150px !important;
      margin: 0 !important;

      .el-progress,
      .el-progress-circle {
        width: 150px !important;
        height: 150px !important;
      }
    }

    .el-upload--picture-card {
      width: 150px !important;
      height: 150px !important;
      margin: 0 !important;
    }
  }

  // 大尺寸样式
  /deep/ .large {
    .el-upload-list {
      display: contents !important;
    }

    .el-upload-list__item {
      width: 200px !important;
      height: 200px !important;
      margin: 0 !important;

      .el-progress,
      .el-progress-circle {
        width: 200px !important;
        height: 200px !important;
      }
    }

    .el-upload--picture-card {
      width: 200px !important;
      height: 200px !important;
      margin: 0 !important;
    }
  }

  // 图片项样式
  .image-item {
    position: relative;
    width: 100%;
    height: 100%;

    .el-upload-list__item-thumbnail {
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: var(--background1stLvContainer);
    }

    .el-upload-list__item-actions {
      position: absolute;
      width: 100%;
      height: 100%;
      left: 0;
      top: 0;
      cursor: default;
      text-align: center;
      color: #fff;
      opacity: 0;
      font-size: 20px;
      background-color: rgba(0, 0, 0, 0.5);
      transition: opacity 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;

      &:hover {
        opacity: 1;
      }

      span {
        cursor: pointer;
        transition: color 0.3s;

        &:hover {
          color: #409eff;
        }
      }
    }
  }

  .hide-upload {
    /deep/ .el-upload.el-upload--picture-card {
      display: none;
    }
  }

  /deep/ .el-upload-list__item {
    transition: none !important;
    border: 1px solid var(--border) !important;
    border-radius: 6px;
  }

  /deep/ .el-upload--picture-card {
    background: none !important;
    border: 1px dashed var(--border) !important;
    border-radius: 6px;

    &:hover {
      border-color: #409eff !important;
    }
  }

  .upload-icon {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #8a9094;
    font-size: 12px;
    background: var(--background2ndLvContainer);
    border-radius: 6px;

    .el-icon-plus {
      font-size: 24px;
      margin-bottom: 8px;
    }

    .noPic {
      font-size: 12px;
      line-height: 14px;
      font-style: unset;
    }
  }

  .size-alert {
    display: block;
    margin-top: 8px;
    height: 14px;
    font-size: 12px;
    font-weight: 400;
    color: var(--fontColorSecondary);
    line-height: 14px;
  }

  /deep/ .el-dialog__header {
    border-bottom: none;
  }

  .detail-img {
    height: 50vh;
    width: 100%;
    object-fit: contain;
  }
}
</style>
