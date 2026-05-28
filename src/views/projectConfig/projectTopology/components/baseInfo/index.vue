<template>
  <div class="infoContainer">
      <div class="times">服务截止时间：{{projectInfo.serviceEndTime}}
        <span class="txt">服务到期后项目将无法使用</span>
      </div>
      <el-form :model="form" label-position="top" label-width="100px">
        <div class="field-group">
          
          <el-form-item label="项目名称" prop="nodeName">
            <el-input v-model="projectInfo.projectName" disabled/>
          </el-form-item>
          <el-form-item label="项目地址" prop="address">
            <el-input v-model="projectInfo.projectLocation" disabled/>
          </el-form-item>
          <el-form-item label="项目类型">
            <el-input v-model="projectInfo.projectTypeName" disabled/>
          </el-form-item>
          <el-form-item label="项目图片">
            <image-upload :pic="projectInfo.projectPic" size="small" disabled hide-size-text/>
          </el-form-item>
        </div>
      </el-form>
  </div>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import ImageUpload from "view/common/imgUp/ImageUpload.vue"
export default {
  name: "projectBasicInfo",
  data() {
    return {
      projectInfo: {},
      form: {}
    }
  },
  components: {
    ImageUpload
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  created(){
    http(api.projectDetail, {projectId: this.getStationCode}).then(res=>{
      this.projectInfo = res
    })
  }
}
</script>

<style scoped lang="less">
.infoContainer{
  background: var(--background1stLvContainer);
  padding: 24px;
  height: 100%;
  border-radius: 4px;
  .times{
    font-size: 20px;
    color: var(--fontColorTitle);
    .txt{
      font-size: 16px;
      color: var(--fontColorRegular);
      margin-left: 16px;
    }
  }
  /deep/.el-form-item__label{
    line-height: 16px;
    font-size: 16px;
    margin-top: 32px;
  }
  /deep/.el-form-item{
    margin-bottom: 0;
  }
}
.field-group{
  width: 40%;
}
/deep/ .info-footer {
  display: none;
}

.el-col .el-form-item {
  width: 100% !important;
}
</style>
