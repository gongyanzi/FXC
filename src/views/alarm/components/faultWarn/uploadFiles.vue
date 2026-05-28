<template>
  <div class="image-upload">
    <div class="btnInfo">
      <div class="el-upload-tip">支持格式:doc、docx、docm、PDF、DWG、.xls、.xlsx、jpg(jpeg)、.gif、.png、BMP</div>
      <el-upload class="upload-demo" action="#" :http-request="handleAvatarSuccess" :before-upload="beforeAvatarUpload"
                 :file-list="fileList">
        <el-button size="small" class="uploadBtn">
          <svg-icon icon-class="add" class-name="addImg"></svg-icon>
          点击上传
        </el-button>
      </el-upload>
    </div>

    <div class="fileContent">
      <div class="fileNav" v-for="item in fileList" :key="item.uid">
        <img
            v-if="item.name.indexOf('png')>0||item.name.indexOf('jpg')>0||
            item.name.indexOf('jpeg')>0||item.name.indexOf('gif')>0"
            :src="item.url" alt="" class="fileImg"  @click="dialogImg(item.url)">
        <svg-icon v-else-if="item.name.indexOf('pdf')>0" icon-class="file1" class-name="fileImg"></svg-icon>
        <!-- pdf -->
        <svg-icon v-else-if="item.name.indexOf('doc')>0||item.name.indexOf('docx')>0||item.name.indexOf('docm')>0"
                  icon-class="file2" class-name="fileImg"></svg-icon> <!-- doc -->
        <svg-icon v-else-if="item.name.indexOf('xls')>0||item.name.indexOf('xlsx')>0" icon-class="file3"
                  class-name="fileImg"></svg-icon> <!-- xls -->
        <span class="name">{{ decodeURIComponent(item.name) }}</span>
        <span class="del" @click="deleteFile(item)"><svg-icon icon-class="delete1" class-name="del"></svg-icon></span>

      </div>
    </div>
    
    <el-dialog :visible.sync="dialogVisible" append-to-body>
      <img :src="diaImg" alt="" class="detail-img">
    </el-dialog>
  </div>
</template>
<script>
import api from "api"
import {Upload, Dialog} from "element-ui"
import http from "http"
import {includes, join} from "lodash"

export default {
  name: "ImageUpload",
  components: {
    elDialog: Dialog,
    elUpload: Upload
  },
  props: {
    imgSize: {
      type: Number,
      default: 3000
    },
    imageTypes: {
      type: Array,
      default: () => ["doc", "docx", "docm", "pdf", "DWG", "jpeg", "xls", "xlsx", "jpg", "png", "bmp", "gif"]
    },
    fileLists: {
      type: Array,
      default: () => []
    }
  },

  created() {
    if (this.fileLists.length) {
      this.fileList = this.fileLists
    }
  },
  data() {
    return {
      diaImg: "",
      dialogVisible: false,
      url: "",
      fileList: []
    }
  },
  methods: {
    
    dialogImg(imgUrl) {
      this.dialogVisible = true
      this.diaImg = imgUrl
    },
    deleteFile(file) {
      if (this.fileList.indexOf(file) >= 0) {
        this.fileList.splice(this.fileList.indexOf(file), 1)
      }
    },
    beforeAvatarUpload(file) {
      const fileType = file.name.substring(file.name.lastIndexOf(".") + 1, file.name.length)
      const isValidType = includes(this.imageTypes, fileType)
      const isValidSize = file.size / 1024 < this.imgSize
      if (!file.name.length > 30) {
        this.$message.error("文件名称过长")
        return
      }
      const errorMsg = []
      if (!isValidType) {
        errorMsg.push(`请上传正确的图片格式（${join(this.imageTypes, ", ")}）`)
      }
      if (!isValidSize) {
        errorMsg.push(`文件大小不超过${this.imgSize}K`)
      }
      errorMsg.length && this.$message.error(errorMsg.join("且"))
      return isValidType && isValidSize
    },
    // 上传图片
    handleAvatarSuccess(data) {
      if (this.beforeAvatarUpload(data.file)) {
        const formData = new FormData()
        formData.append("file", data.file)
        http(api.batchUploadFile, formData).then((res) => {
          this.fileList.push({url: this.$imageUrls + res[0].downloadUrl, 
            name: data.file.name, fileUrl: res[0].downloadUrl})
        })
      }

    }
  },
  watch: {
    fileList: {
      deep: true,
      handler() {
        let arr = []
        this.fileList.forEach((item) => {
          arr.push(item.fileUrl)
        })
        this.$emit("uploadUrl", arr)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.fileContent {
  padding: 0 16px;
  background: var(--background2ndLvContainer);

  .fileNav {
    display: flex;
    align-items: center;
    line-height: 52px;
    border-bottom: 1px solid var(--border);
    color: var(--fontColorRegular);
    position: relative;
    font-size: 14px;

    .fileImg {
      width: 20px;
      height: 20px;
      margin-right: 16px;
    }

    .name {
      width: 80%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .del {
      width: 16px;
      height: 16px;
      position: absolute;
      right: 0;
      cursor: pointer;
    }
  }
}
.detail-img {
  width: 100%;
}
/deep/.el-dialog__header {
  border-bottom: none !important;
}
/deep/ .el-upload {
  width: 100%;
}

/deep/ .el-upload-list {
  display: none;
}

.btnInfo {
  // border: 1px solid;
  width: 100%;
  display: flex;
  justify-content: space-between;
  line-height: 30px;
  position: relative;
  top: -25px;

  .addImg {
    width: 16px;
    height: 16px;
    margin-right: 4px;
    position: relative;
    top: -1px;
  }
}

.uploadBtn {
  background: var(--infoBtnColor);
}

.el-upload-tip {
  font-size: 12px;
  color: var(--fontColorRegular);
}
</style>
