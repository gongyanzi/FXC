<template>
  <IwModal :visible="isVisible" title="自动生成单线图" @close="handleClose" width="800px" :close-on-click-modal="false">
    <div class="tooltip">
      注意自动生成单线图将覆盖掉已被改动内容，请谨慎操作
    </div>
    <el-form ref="form" :model="form" :rules="rules" class="ep-form" size="middle">
      <el-form-item label="选择配电室" prop="checkList">
        <el-radio-group v-model="form.checkList">
          <el-radio :label="item" v-for="item in domainList" :key="item.domainCode">{{
              item.domainName
            }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="$emit('onCancel')">取消</el-button>
      <el-button type="primary" :loading="isLogining" @click="submit">确定生成</el-button>
    </template>
  </IwModal>
</template>

<script>
import IwModal from "../../../components/iw/iwModal"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "customModal",
  components: {
    IwModal
  },
  props: {
    isVisible: Boolean
  },
  data() {
    return {
      form: {
        checkList: []
      },
      rules: {
        checkList: [
          {required: true, message: "请选择配电室", trigger: "change"}
        ]
      },
      domainList: [],
      isLogining: false
    }
  },
  watch: {
    isVisible() {
      if (this.isVisible) {
        this.form = {
          checkList: []
        }
      }
    }
  },
  mounted() {
    this.diagramListDomain()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    handleClose() {
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.isLogining = true
          this.diagramBatchSave()
        }
      })
    },
    diagramListDomain() {
      http(api.diagramListDomain, {type: 1, projectId: this.getStationCode}).then(
        (res) => {
          this.domainList = res
        }
      )
    },
    diagramBatchSave() {
      let arr = []
      let v = this.form.checkList
      arr.push({
        diagramType: 0,
        domainCode: v.domainCode,
        projectDiagramName: v.domainName + "系统总线图",
        projectId: this.getStationCode
      })
      http(api.diagramBatchSave, {diagramList: arr, projectId: this.getStationCode}).then(res => {
        if (res) {
          this.$message({type: "success", message: "自动重组单线图成功"})
          this.$emit("addSysCancel", v.domainCode)
          this.isLogining = false
        }
      }).catch(() => {
        this.isLogining = false
      })
    }

  }
}
</script>

<style lang="less" scoped>
/deep/ .el-form-item {
  display: flex;
  flex-direction: column;

  .el-form-item__label {
    text-align: left;
  }
}

.tooltip {
  background: var(--backgroundWhole);
  color: var(--fontColorTitle);
  line-height: 40px;
  padding: 0 16px;
  margin: 5px 0;
}

.el-radio {
  //line-height: 30px;
  height: 30px;
  width: 180px;
  flex-shrink: 0;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  margin-right: 10px;

}

/deep/ .el-radio__label {
  white-space: normal !important;
  width: 150px;
  line-height: 15px;
}

</style>
