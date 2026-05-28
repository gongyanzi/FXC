<template>
  <div class="router-con">
    <div class="title">
      <svg-icon icon-class="projectIcon" class-name="proIcon"></svg-icon>
      基本信息
    </div>
    <div class="saveForm">
      <div class="nav">
        <div class="formLabel">企业名称</div>
        <el-input v-model.trim="ruleForm.customName"  maxlength="30"></el-input>
      </div>
      <div class="nav">
        <div class="formLabel">
          <span>LOGO</span>
          <div class="btns">
            <span class="logoModify" @click="defaultLogo">恢复默认</span>
            <!-- <span class="logoModify">更换</span> -->
          </div>
        </div>
        <image-upload :img-size="950" @change="(img) => uploadImage(img, 'logo')" :pic="ruleForm['logo']" size="small" size-hint-text="260 × 50px"/>
      </div>
      <el-button type="primary" class="btn" :loading="loading" @click="submit">保存</el-button>
    </div>
  </div>
</template>
<script>
import ImageUpload from "./imgUpload.vue"
import api from "../../api/api"
import http from "http"
import {mapGetters, mapMutations} from "vuex"
import {cloneDeep} from "lodash"

export default {
  components: {
    ImageUpload
  },
  data() {
    return {
      ruleForm: {},
      loading: false
    }
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"])
  },
  mounted() {
    this.loadCustomInfo()
  },
  methods: {
    ...mapMutations("login", ["setCustomInfo"]),
    loadCustomInfo() {
      http(api.customDetail, {customId: this.getAccountNameCn.customId}).then((res) => {
        this.ruleForm = res || {}
        this.setCustomInfo(cloneDeep(res || {}))
      })
    },
    defaultLogo() {
      const obj = {
        customId: this.getAccountNameCn.customId
      }
      http(api.queryDefaultCustomLogo, obj).then((res) => {
        this.ruleForm.logo = res
      })
    },
    uploadImage(img, field) {
      this.ruleForm[field] = img
    },
    submit() {
      this.loading = true
      const obj = {
        customId: this.getAccountNameCn.customId,
        customName: this.ruleForm.customName,
        logo: this.ruleForm.logo
      }
      http(api.setCustomNameAndLogo, obj).then(() => {
        this.loading = false
        this.$message({
          type: "success",
          message: "修改成功"
        })
        this.loadCustomInfo()
      }).catch(() => {
        this.loading = false
      })
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  padding: 0;

  .title {
    color: var(--fontColorTitle);
    font-size: 18px;
    line-height: 66px;
    border-bottom: 1px solid var(--border);
    font-weight: bold;
    padding-left: 24px;
    display: flex;
    align-items: center;

    .proIcon {
      width: 18px;
      height: 18px;
      margin-right: 18px;
      color: var(--themeColor);
    }
  }

  .saveForm {
    width: 400px;
    margin-left: 24px;

    .nav {
      .formLabel {
        line-height: 16px;
        font-size: 16px;
        color: var(--fontColorTitle);
        padding-top: 24px;
        padding-bottom: 16px;
        display: flex;
        justify-content: space-between;

        .logoModify {
          color: var(--themeColor);
          font-size: 16px;
          margin-left: 24px;
          cursor: pointer;
        }
      }
    }

    .btn {
      margin-top: 40px;
    }
  }
}
</style>
