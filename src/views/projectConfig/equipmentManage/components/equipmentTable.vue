<template>
  <el-table class="fixed-height" :class="{'no-data': !equipments.length}" height="100%"
    :data="equipments || []" :key="breakerGroup" @sort-change="changeSort">
    <el-table-column fixed label="序号" type="index" width="80px"/>
    <el-table-column label="设备名称" min-width="180px" prop="breakerName" fixed sortable show-overflow-tooltip/>
    <el-table-column label="设备SN" min-width="180px" prop="sn"/>
    <el-table-column label="用电类型" min-width="180px" prop="energyName"/>
    <el-table-column label="设备类型" min-width="160px" prop="breakerLargeGroupName"/>
    <el-table-column label="设备型号" min-width="160px" prop="breakerLargeTypeName" show-overflow-tooltip/>
    <el-table-column label="所属区域" min-width="160px" prop="cascadeName">
      <template slot-scope="scope">
        <el-tooltip v-tipsDisplay placement="top">
          <div style="max-width:480px" v-html="scope.row.cascadeName" slot="content" ></div>
          <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
        </el-tooltip>
      </template>
    </el-table-column>
    <el-table-column label="资产编号" min-width="180px" prop="assetCode" show-overflow-tooltip/>
    <el-table-column label="安装公司" min-width="160px" prop="installationCompanyName"/>
    <el-table-column label="网关SN" min-width="180px" prop="gatewayAddress" show-overflow-tooltip>
      <span slot-scope="{row}">
        {{ row?.topicPrefix }}{{ row?.topicPrefix ? ": " : "" }}{{ row?.gatewayAddress }}
      </span>
    </el-table-column>
    <el-table-column label="通讯地址" min-width="180px" prop="breakerAddress"/>
    <el-table-column label="4G卡号" width="180px" prop="cardNumber">
      <template slot-scope="scope">
        <div class="cardNumber_box">
          <el-tooltip  v-tipsDisplay :content="scope.row.cardNumber" placement="top">
            <span class="detail" v-if="scope.row.cardNumber">{{ scope.row.cardNumber }}</span>
          </el-tooltip>
          <span class="breaker-name" @click="editCardNumber(scope.row)">修改</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="创建时间" min-width="170px" prop="createdTime" sortable width="200"/>
    <el-table-column fixed="right" label="操作" width="150" class-name="operationTable">
      <template slot-scope="scope">
        <el-button class="operation" type="text" @click="editeBreaker(scope.row)">
          <i class="el-icon-edit" style="margin-right: 5px;"></i>编辑
        </el-button>
        <el-button class="operation" size="small" type="text" @click="deleteBreaker(scope.row)">
          <i class="el-icon-delete" style="margin-right: 5px;"></i>删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
import {Table, TableColumn, Tooltip} from "element-ui"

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
    elTableColumn: TableColumn,
    elTooltip: Tooltip
  },
  methods: {
    changeSort({prop, order}) {
      this.$emit("sortChange", prop, order)
    },
    indexAdd(index) {
      return index + 1 + this.index
    },
    warningConfirm(message) {
      return this.$confirm(message, "删除设备", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
    },
    deleteBreaker(breaker) {
      // let alertMsg = this.$createElement("div", [
      //   this.$createElement("span", {style: {color: "#525F66"}}, "确定删除设备："),
      //   this.$createElement("span", {style: {color: "var(--themeColor)"}}, breaker.breakerName ),
      //   this.$createElement("span", {style: {color: "#525F66"}}, " ？")
      // ])
      let alertMsg = "确定删除设备：" + breaker.breakerName + " ？"
      this.warningConfirm(alertMsg).then(() =>
        this.$emit("deleteBreaker", breaker)
      )
    },
    editCardNumber(row) {
      this.$emit("openCardNumberModal", row)
    },
    editeBreaker(breaker) {
      this.$emit("openEditeModal", breaker)
    }
  }
}
</script>

<style lang="less" scoped>
.operation {
  font-size: 16px;
  padding: 5px 0;
  color: var(--fontColorTitle) !important;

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
    margin-left: 10px;
    cursor: pointer;
    color: var(--themeColor);
    display: inline-block;
    width: 80px;
  }
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
.cardNumber_box{
  display: flex;
  align-items: center;
  // justify-content: center;
  .detail{
    cursor: pointer;
    display: inline-block;
    // width: 110px;
    color: var(--fontColorTitle);
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
.overHiddlen {
  cursor: pointer;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block !important;
  min-height: auto;
  line-height: 40px !important;
}
</style>
