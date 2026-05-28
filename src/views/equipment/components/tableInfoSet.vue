<template>
  <div class="tableDiv">
    <el-table :data="tables" :span-method="objectSpanMethods" border style="width: 100%" class="fixed-height"
              height="100%">
      <el-table-column v-if="activeName!=='queryConfigureParameters'"
                       type="index"
                       width="50" label="序号">
      </el-table-column>

      <template v-for="cols in colConfigs[activeName]">
        <el-table-column
            :key="cols.prop"
            :prop="cols.prop"
            :label="cols.label"
            :width="cols.width"
        >
          <template slot-scope="scope">
        <span class="breaker-name">
          {{ scope.row.breakerName }}
        </span>
            <isInput :inputData="scope.row" :index="scope.$index" :type="cols"
                     @saveOrUpdateBreakerPointInfo="saveOrUpdateBreakerPointInfo"
                     @deleteData="deleteData"
                     @download="download"
                     @updateConfigureParameters="updateConfigureParameters"
                     :activeName="activeName"
                     :apis="apis"
            ></isInput>

          </template>

        </el-table-column>
      </template>
    </el-table>


  </div>
</template>

<script>
import {Table, TableColumn} from "element-ui"
import {some} from "lodash"
import isInput from "./isInput.vue"
import http from "http"
import api from "api"
import {htmlEntitiesDecode} from "utils/exports"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    isInput
  },

  data() {
    return {
      colConfigs: {
        "queryConfigureParameters": [
          {prop: "index", label: "序号", "setType": 0, width: 50},
          {prop: "pointName", label: "参数名", "setType": 0},
          {prop: "pointUnit", label: "单位", "setType": 0},
          {prop: "pointValue", label: "参数值", "setType": 3}
        ],
        "showMeasurementPointInfoPage": [
          {prop: "pointCode", label: "数据地址", "setType": 0},
          {prop: "pointName", label: "原始名称", "setType": 0},
          {prop: "pointAlias", label: "显示名称", "setType": 1},
          {prop: "pointUnit", label: "单位", "setType": 0},
          {prop: "accessPermission", label: "访问规则", "setType": 0},
          {prop: "enableFlag", label: "状态", "setType": 2}
        ],
        "showProtectionParamsPointInfo": [
          {prop: "pointCode", label: "数据地址", "setType": 0},
          {prop: "pointName", label: "名称", "setType": 0},
          {prop: "pointUnit", label: "单位", "setType": 0},
          {prop: "accessPermission", label: "访问规则", "setType": 0},
          {prop: "enableFlag", label: "状态", "setType": 2},
          {prop: "numValue", label: "数值", "setType": 1}

        ],
        "cbAnnexLis": [
          {prop: "fileName", label: "文件名", "setType": 0},
          {prop: "fileType", label: "类型", "setType": 0},
          {prop: "size", label: "大小", "setType": 0},
          {prop: "createdTime", label: "上传时间", "setType": 0},
          {prop: "createdByName", label: "上传人", "setType": 0},
          {prop: "operation", label: "操作", "setType": 9}
        ]
      },
      tableItemsData: [],
      form: {},
      apis: {
        "showMeasurementPointInfoPage": "saveOrUpdateBreakerPointInfo",
        "showProtectionParamsPointInfo": "modifyAndIssuedValueToDataCenter",
        "queryConfigureParameters": "updateConfigureParameters"
      },
      tables: [],
      editList: []
    }
  },
  props: {
    activeName: {
      type: String
    },
    tableData: {
      type: Array
    },
    breakerCode: {
      type: String
    },
    updataList: {
      type: Array
    }
  },
  mounted() {
  },
  methods: {
    initFormItems() {
      this.tableItemsData = []
      this.tableData.forEach((v) => {
        v.data.forEach((o, j) => {
          o.index = j + 1
        })
        this.tableItemsData.push({
          index: "-1",
          pointName: v.name
        },
        ...v.data
        )
      })
      this.$forceUpdate()
      this.tables = this.tableItemsData
    },
    objectSpanMethods({row, columnIndex}) {
      if (row.index === "-1") {
        if (columnIndex === 0) {
          return [0, 0]
        }
        if (columnIndex === 1) {
          return [1, 4]
        }
      }
    },
    //保存测量数据
    saveOrUpdateBreakerPointInfo(obj) {
      if (obj.api === "modifyAndIssuedValueToDataCenter") {
        this.updateConfigureParameters(obj)
      } else {
        http(api[obj.api], {...obj, breakerCode: this.breakerCode}).then(
          (res) => {
            if (res) {
              const message = obj.api === "modifyAndIssuedValueToDataCenter" ? "保护参数命令下发成功" : "修改成功"
              this.tables[obj.index].ebId = this.tables[obj.index].ebId || res
              if (this.activeName === "showMeasurementPointInfoPage" && obj.pointAlias) {
                this.tables[obj.index].pointAlias = obj.pointAlias
              }else{
                this.tables[obj.index].enableFlag = obj.enableFlag
              }
              this.$message({
                type: "success",
                message: message
              })
            }

          }
        )

      }

    },
    updateConfigureParameters(obj) {
      if (some(this.editList, ["pointCode", obj.pointCode])) {
        this.editList = this.editList.map((item) => {
          if (item.pointCode === obj.pointCode) {
            return obj
          } else {
            return item
          }
        })
      } else {
        this.editList.push(obj)
      }
      this.$emit("update:updataList", this.editList)
    },
    deleteData(obj) {
      this.$confirm("确定删除此文档？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      }).then(() => {
        http(api.cbAnnexRemove, {annexIds: obj.annexId}).then(
          () => {
            this.$message({
              type: "success",
              message: "删除成功"
            })
            this.$emit("cbAnnexLis")
          }
        )
      })
    },
    download(obj) {
      window.location.href = htmlEntitiesDecode(this.$imageUrls + obj.fileUrl)
    }
  },
  computed: {},
  watch: {
    tableData() {
      if (this.activeName === "queryConfigureParameters") {
        this.initFormItems()
      } else {
        this.tables = this.tableData
      }
    },
    updataList() {
      this.editList = this.updataList
    }

  }
}
</script>

<style lang="less" scoped>
.fixed-height {
  flex: unset;
}

.tableDiv {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
