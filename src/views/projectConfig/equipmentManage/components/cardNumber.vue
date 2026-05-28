<template>
  <IwModal :visible="cardNumberVisible" title="修改4G卡号" @close="handleClose" width="540px" :close-on-click-modal="false">
    <el-form ref="cardForm" :model="cardForm" :rules="rules" class="ep-form" label-width="65px" label-position="top">
      <el-form-item label="4G卡号" prop="cardNumber">
        <el-input v-model.trim="cardForm.cardNumber" :maxlength="30" placeholder="请输入4G卡号" clearable/>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit" :loading="loading">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import IwModal from "components/iw/iwModal"
import {englishAndNumber} from "utils/rules"
export default {
  name: "breakerModal",
  components: {
    IwModal
  },
  props: {
    cardNumberVisible: Boolean,
    cardFormData: Object
  },
  data() {
    return {
      loading: false,
      cardForm: {},
      rules: {
        cardNumber: [
          {validator: englishAndNumber, message: "请输入英文或数字", trigger: "blur"}
        ]
      }
    }
  },
  watch: {
    cardNumberVisible(val) {
      if (val) {
        this.cardForm = {...this.cardForm, ...this.cardFormData}
      }
    }
  },
  mounted() {
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    handleClose() {
      this.cardForm = {}
      this.$refs.cardForm.resetFields()
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.cardForm.validate((valid) => {
        if (valid) {
          this.loading = true
          http(api.updateCardNumber, {...this.cardForm, projectId: this.getStationCode})
            .then(() => {
              this.$message({type: "success", message: "修改4G卡号成功"})
              this.$emit("submitCardSuccess")
            }).finally(() => this.loading = false)
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .voltage-type-container {
  margin-bottom: 0;
}

.field {
  p {
    font-weight: bold;
    margin-bottom: 8px;
    font-size: 1.3rem !important;
    color: var(--fontColorRegular);
  }
}

.picUpload {
  color: var(--fontColorRegular);
}

/deep/ .el-form-item {
  margin-bottom: 20px;
}

.input-with-select {
  width: 100%;

  /deep/ .el-select {
    width: 100px;
  }
}
::v-deep  .el-dialog {
  max-height: 90%;
  margin-top: 18vh !important;
}
::v-deep .el-dialog .el-dialog__footer {
  padding: 0 20px 20px 0;
}
::v-deep .el-form-item {
  margin: 0px
}
::v-deep .el-form-item__label {
  line-height: normal;
}
</style>
