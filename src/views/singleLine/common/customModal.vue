<template>
  <IwModal :visible="isVisible" title="新增单线图" @close="handleClose" width="800px" :close-on-click-modal="false">
    <el-form ref="form" :model="form" :rules="rules" class="ep-form" size="middle">
      <el-form-item label="单线图名称" prop="projectDiagramName">
        <el-input v-model.trim="form.projectDiagramName" :maxlength="30" placeholder="请输入单线图名称"/>
      </el-form-item>
      <el-form-item label="选择类型" prop="diagramType">
        <el-radio-group v-model="form.diagramType">
          <el-radio :label="item.dictKey" v-for="item in dictLIst" :key="item.dictKey"> {{ item.dictValue }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="选择节点" prop="domainCode">
        <el-radio-group v-model="form.domainCode">
          <el-radio :label="item.domainCode" v-for="item in domainList" :key="item.domainCode">{{
              item.domainName
            }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="$emit('onCancel')">取消</el-button>
      <el-button type="primary" :loading="isLogining" @click="submit">确定</el-button>
    </template>
  </IwModal>
</template>

<script>
import IwModal from "../../../components/iw/iwModal"
import http from "http"
import api from "api"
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
      form: {},
      rules: {
        projectDiagramName: [
          {required: true, message: "请输入设备名称", trigger: "change"}
        ],
        diagramType: [
          {required: true, message: "请选择类型", trigger: "change"}
        ],
        domainCode: [
          {required: true, message: "请选择节点", trigger: "change"}
        ]

      },
      domainList: [],
      dictLIst: [],
      addId: "",
      isLogining: false
    }
  },
  mounted() {
    this.getDiagramSelectBox()
    this.diagramListDomain()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  watch: {
    isVisible() {
      if (this.isVisible) {
        this.form = {}
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit("onCancel")
    },
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.isLogining = true
          this.diagramDiySave()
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
    diagramDiySave() {
      let obj = {
        ...this.form,
        projectId: this.getStationCode
      }
      http(api.diagramDiySave, obj).then(
        (res) => {
          this.$emit("addCancel", {id: res, activeName: this.form.diagramType})
          this.isLogining = false
        }
      ).catch(() => {
        this.isLogining = false
      })
    },
    getDiagramSelectBox() {
      http(api.diagramDict).then((res) => {
        this.dictLIst = res
      }
      )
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

//.el-radio-group{
//  display: flex;
//  flex-wrap:wrap;
//  align-items: center;
//  height: 40px;
//}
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
