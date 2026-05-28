<template>
  <div class="workOrder">
    <el-form ref="faultRelieve" :model="relieveData" :rules="relieveRules" label-position="top">
      <el-form-item label="区域" prop="breakerPath">
        <el-tooltip v-tipsDisplay placement="top">
          <div style="max-width:480px" v-html="relieveData.breakerPath" slot="content"></div>
          <div class="ellipsis-input">{{ relieveData.breakerPath }}</div>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="报警原因" prop="alarmReason">
        <el-tooltip v-tipsDisplay placement="top">
          <div style="max-width:480px" v-html="relieveData.alarmReason" slot="content"></div>
          <div class="ellipsis-input">{{ relieveData.alarmReason?.join(", ") }}</div>
        </el-tooltip>
      </el-form-item>
      <el-form-item label="描述" prop="detail">
        <el-input v-model.trim="relieveData.detail" type="textarea" show-word-limit :rows="5" 
          placeholder="请输入描述" :maxlength="300"/>
      </el-form-item>
      <el-form-item label="图片" prop="imageList">
        <imageUpload size="small" :img-size="950" :limit="3" :pic="relieveData.imageList" 
          @uploadImage="uploadImage"/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import imageUpload from "./imageUpload"
// import {DatePicker} from "element-ui"

export default {
  name: "faultRelieve",
  props: {
    activeItem: Object
  },
  components: {
    imageUpload
  },
  data() {
    return {
      relieveData: {
        imageList: []
      },
      relieveRules: {
        endTime: [
          {required: true, message: "请选择截止时间", trigger: "change"}
        ],
        owner: [
          {required: true, message: "请选择负责人", trigger: "change"}
        ],
        executor: [
          {required: true, message: "请选择执行人", trigger: "change"}
        ]
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  watch: {
    activeItem: {
      handler(val){
        console.log(val)
        if(val){
          this.relieveData = {
            breakerPath: val.breakerPath,
            alarmReason: val.alarmReason
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    uploadImage(img) {
      this.relieveData.imageList = img
    },
    reset() {
      this.$refs["faultRelieve"].resetFields()
    },
    confirmFaultRelieve() {
      this.$refs["faultRelieve"].validate((valid) => {
        if (valid) {
          let params = {
            id: this.activeItem.id,
            detail: this.relieveData.detail,
            imageList: this.relieveData.imageList
          }
          http(api.eventTerminated, params).then(() => {
            this.$message.success("解除成功")
            this.$emit("relieveRefresh")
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
.workOrder {
  /deep/ .el-form-item {
    margin-bottom: 16px;

    .el-form-item__label {
      font-size: 16px;
      color: var(--fontColorTitle) !important;
      padding: 0;
    }
  }

  .el-select {
    width: 100% !important;
  }
}
::v-deep .ellipsis-input .el-input__inner {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.light-theme{
  .ellipsis-input{
    cursor: pointer;
    width: 100%;
    background: #F2F4F5 !important;
    color: #8c939d !important;
    border: none !important;
    border-radius: 4px;
    padding: 0 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.dark-theme {
  .ellipsis-input{
    cursor: pointer;
    width: 100%;
    background: #141518 !important;
    color: #8c939d !important;
    border: none !important;
    border-radius: 8px;
    padding: 0 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
