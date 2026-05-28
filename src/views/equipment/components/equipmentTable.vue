<template>
  <el-table :key="breakerGroup" :class="{'no-data': !equipments.length}" :data="equipments || []" height="100%"
            class="fixed-height" @sort-change="changeSort">
    <el-table-column :index="indexAdd" fixed label="序号" type="index" width="80px"/>
    <el-table-column label="设备名称" min-width="180px" prop="breakerName" fixed>
      <template slot-scope="scope">
        <span class="breaker-name" @click="setParam(scope.row)">
          {{ scope.row.breakerName }}
        </span>
      </template>
    </el-table-column>
    <el-table-column label="SN序列号" min-width="180px" prop="propertyNumber"/>
    <el-table-column label="设备类别"
                     min-width="160px"
                     prop="breakerLargeGroupName"/>
    <el-table-column label="设备总称"
                     min-width="200px"
                     prop="breakerLargeTypeName"/>
    <el-table-column label="安装公司" min-width="160px" prop="installationCompanyDesc"/>
    <el-table-column label="产品型号" min-width="160px" prop="model"/>
    <el-table-column label="能源类型" min-width="100px" prop="energyName"/>
    <el-table-column label="网关地址" min-width="180px" prop="gatewayAddress">
      <span slot-scope="{row}">
        {{ row?.topicPrefix }}{{ row?.topicPrefix ? ": " : "" }}{{ row?.gatewayAddress }}
      </span>
    </el-table-column>
    <el-table-column label="设备地址" min-width="180px" prop="breakerAddress"/>
    <el-table-column label="是否带通讯" width="110px" prop="communicationFlag">
      <span slot-scope="{row}">{{ row?.communicationFlag ? "是" : "否" }}</span>
    </el-table-column>
    <el-table-column label="创建时间"
                     min-width="170px"
                     prop="createdTime"
                     sortable/>
    <el-table-column label="更新时间"
                     min-width="170px"
                     prop="updatedTime"
                     sortable/>

    <el-table-column fixed="right" label="操作" :min-width="'120px'" class-name="operationTable">
      <template slot-scope="scope">
        <el-button class="operation"
                   type="text"
                   @click="editeBreaker(scope.row)">
          编辑
        </el-button>
        <el-button class="operation"
                   type="text"
                   @click="setParam(scope.row)">
          配置
        </el-button>
        <el-button
            class="operation"
            size="small"
            type="text"
            @click="deleteBreaker(scope.row)"
        >
          <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
        </el-button>
      </template>
    </el-table-column>

  </el-table>
</template>

<script>
import {Table, TableColumn} from "element-ui"

export default {
  name: "equipmentTable",
  props: {
    equipments: {
      type: Array
    },
    breakerGroup: {
      type: String
    },
    index: {
      type: Number
    }
  },
  data() {
    return {
      modalTitle: "新增设备",
      isModalVisible: false,
      typeAllList: []
    }
  },
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  methods: {
    changeSort({prop, order}) {
      this.$emit("sortChange", prop, order)
    },
    indexAdd(index) {
      return index + 1 + this.index
    },
    warningConfirm(message) {
      return this.$confirm(message, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      })
    },
    deleteBreaker(breaker) {
      this.warningConfirm("确定删除此设备？").then(() =>
        this.$emit("deleteBreaker", breaker)
      )
    },
    editeBreaker(breaker) {
      this.$emit("editeBreaker", breaker)
    },
    setParam(breaker) {
      this.$emit("setParam", breaker)
    },
    alertSuccess(msg) {
      this.$message({
        type: "success",
        message: msg + "成功"
      })
    }
  }
}
</script>

<style lang="less" scoped>
.operation {
  font-size: 14px;
  padding: 5px 0;

  &.placeholder {
    width: 20px;
  }

  & + .operation {
    margin-left: 10px;
  }

  .btn-icon {
    color: var(--themeColor) !important;
    width: 16px;
    object-fit: contain;
    vertical-align: baseline;
  }
}

/deep/ .operationTable .cell {
  display: flex !important;
  align-items: center;
  //background: var(--background1stLvContainer)
}

.operation-col {
  display: flex;
  justify-content: space-between;
}

.no-data {
  /deep/ .el-table__fixed-right, /deep/ .el-table__fixed {
    height: 199px !important;
  }
}

.fixed-height {
  flex: unset;
  margin-bottom: 16px;

  .breaker-name {
    cursor: pointer;
    color: var(--themeColor)
  }
}
</style>
