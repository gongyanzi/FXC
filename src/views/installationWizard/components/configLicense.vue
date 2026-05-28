<template>
  <el-form :model="configFormData" :rules="rules" ref="ruleForm" label-width="100px" label-position="left">
    <el-form-item label="主机MAC">
      <div style="color: var(--fontColorTitle);">0A-08-RD-3D-5F-2D</div>
    </el-form-item>
    <el-form-item>
      <span slot="label">
        <span class="customLabel">License文件</span>
      </span>
      <el-radio-group v-model="configFormData.resource">
        <el-radio label="1">License code</el-radio>
        <el-radio label="2">Licese文件</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item v-if="configFormData.resource == 1" prop="LicenseCode">
      <el-input v-model="configFormData.LicenseCode" type="textarea" :rows="5"></el-input>
    </el-form-item>
    <el-form-item v-if="configFormData.resource == 2" prop="fileList">
      <!-- <el-upload action="" multiple :file-list="configFormData.fileList">
        <div class="uploadIcon">
          <i class="el-icon-plus"></i>
          <p>上传</p>
        </div>
      </el-upload> -->
      <iwUploadFiles :fileLists="configFormData.fileList" @uploadUrl="uploadUrl" :imageTypes="['lic']"></iwUploadFiles>
    </el-form-item>
    <el-form-item>
      <div class="term">
        <p class="term_text1">您的使用期限，剩余 <span>4</span> 天</p>
        <p class="term_text2">截止日期：2023-01-29</p>
      </div>
    </el-form-item>

  </el-form>
</template>

<script>
import {cloneDeep} from "lodash"
// import {Upload} from "element-ui"
import iwUploadFiles from "components/iw/iwUploadFiles"
export default {
  components: {
    iwUploadFiles
    // elUpload: Upload
  },
  props: {
    configForm: Object
  },
  data() {
    return {
      configFormData: {},
      rules: {
        LicenseCode: [
          {required: true, message: "请输入License code", trigger: "biur"}
        ],
        fileList: [
          {required: true, message: "请上传License文件", trigger: "change"}
        ]
      }
    }
  },
  mounted() {
    this.configFormData = cloneDeep(this.configForm)
  },
  methods: {
    // 上传的文件
    uploadUrl(fileList) {
      this.modelData.fileResourceUrls = fileList.join(",")
    }
  }
}
</script>

<style scoped lang="less">
.term {
  width: 100%;
  height: 88px;
  background: rgba(242, 162, 48, 0.06);
  border-radius: 4px;
  border: 1px solid rgba(242, 162, 48, 0.1);
  text-align: center;
  line-height: 25px;
  margin-top: 20px;

  .term_text1 {
    margin-top: 15px;
    font-size: 16px;
    color: var(--fontColorTitle);

    span {
      font-size: 32px;
      color: #F2A230;
    }
  }

  .term_text2 {
    font-size: 14px;
    color: var(--fontColorRegular)
  }
}

.el-form-item {
  margin-bottom: 0;
}
.customLabel:before {
    content: '*';
    color: #F56C6C;
    margin-right: 4px;
}
</style>
