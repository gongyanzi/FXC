<template>
  <IwModal :visible="visible" :title="title" @close="handleClose" width="640px" :close-on-click-modal="false">
    <el-form ref="form" :model="from" :rules="rules" class="ep-form" label-width="80px" size="middle">
      <el-form-item label="计费周期" prop="time">
        <el-date-picker v-model="from.time"
                        type="monthrange"
                        range-separator="至"
                        start-placeholder="开始时间"
                        value-format="yyyy-MM"
                        end-placeholder="结束时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="单价" prop="projectPrice">
<!--        <el-input v-model.trim="from.projectPrice" :maxlength="30" placeholder="请输入单价"/>-->
        <iw-input-with-unit v-model="from.projectPrice" type="number" :decimalPoint="4"
                            placeholder="请输入单价" unit="元/kW·h" :max-length="10"/>
      </el-form-item>

    </el-form>
    <template slot="footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>

  </IwModal>
</template>

<script>
import IwModal from "components/iw/iwModal"
import http from "http"
import api from "api"
import {DatePicker} from "element-ui"
import {mapGetters} from "vuex"
import iwInputWithUnit from "components/iw/iwInputWithUnit.vue"

export default {
  components: {
    iwInputWithUnit,
    elDatePicker: DatePicker,
    IwModal
  },
  props: {
    visible: Boolean,
    editFrom: Object
  },
  watch: {
    "editFrom": {
      deep: true,
      handler() {
        this.from = JSON.parse(JSON.stringify(this.editFrom))
      }
    }
  },
  data() {
    return {
      rules: {
        time: [{required: true, message: "请选择计费周期", trigger: "change"}],
        projectPrice: [{required: true, message: "请输入单价", trigger: "blur"}]
      },
      from: {}
    }
  },
  mounted() {
  },
  computed: {
    ...mapGetters("login", ["getAccountNameCn"]),
    ...mapGetters("login", ["getStationCode"]),
    title() {
      return this.from.energyPriceId ? "编辑" : "新增"
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")

    },
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.priceFeedAddPhtPic()
        }
      })
    },
    priceFeedAddPhtPic() {
      let obj = {
        ...this.from,
        startTime: this.from.time[0],
        endTime: this.from.time[1],
        createUserId: this.getAccountNameCn.userId,
        projectId: this.getStationCode,
        [this.from.energyPriceId ? "updateUserId" : "createUserId"]: this.getAccountNameCn.userId
      }
      let apiurl = this.from.energyPriceId ? "priceFeedByIdEdit" : "priceFeedAddPhtPic"
      http(api[apiurl], obj)
        .then((res) => {
          if (res.code === 200) {
            this.$message.success("保存成功")
            this.handleClose()
          } else {
            this.$message.error(res.msg)
          }

        })
    }

  }
}
</script>

<style lang="less" scoped>
/deep/ .el-form-item__content {
  flex: 1;

  .el-date-editor--monthrange.el-input, .el-date-editor--monthrange.el-input__inner {
    width: 100%;
  }
}

</style>
