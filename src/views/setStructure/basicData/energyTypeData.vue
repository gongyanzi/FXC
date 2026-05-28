<template>
  <div class="energy-type-data">
    <el-button type="primary" icon="el-icon-plus" class="add-btn" @click="handleAdd">
      新增
    </el-button>
    <el-table class="fixed-height" :height="200" :data="energyTypes">
      <el-table-column label="序号" type="index" :index="index => index + 1" width="100px"/>
      <el-table-column label="能源类型" prop="energyName" width="250px"/>
      <el-table-column label="能源分项" prop="energySubName"/>
      <el-table-column label="状态" prop="energySubName">
        <template slot-scope="{row}">
          <el-switch v-model="row.energyFlag" :active-value="1" :inactive-value="0" active-text="启用"
                     inactive-text="禁用"
                     @change="changeStatus(row)"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250px">
        <div class="operation-col" slot-scope="{row}">
          <el-button type="text" @click="handleEdit(row)">编辑</el-button>
          <el-tooltip content="删除" effect="dark" placement="top-end">
            <el-button class="operation" size="medium" type="text" @click="handleDelete(row)">
              <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
            </el-button>
          </el-tooltip>
        </div>
      </el-table-column>
    </el-table>
    <energy-type-modal :visible.sync="isShowModal" :modal-data="currentEnergyType" :is-edit="isEdit"
                       :exist-types="energyTypes"/>
  </div>
</template>

<script>
import {Table, TableColumn, Tooltip} from "element-ui"
import EnergyTypeModal from "./energyTypeModal"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"

export default {
  name: "energyTypeData",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elTooltip: Tooltip,
    EnergyTypeModal
  },
  data() {
    return {
      energyTypes: [],
      isShowModal: false,
      currentEnergyType: {},
      isEdit: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    this.loadTableData()
  },
  methods: {
    loadTableData() {
      http(api.queryEnergyTypeList, {projectId: this.getStationCode})
        .then(res => this.energyTypes = res || [])
    },
    handleAdd() {
      this.isEdit = false
      this.isShowModal = true
    },
    handleEdit(type) {
      this.isEdit = true
      this.currentEnergyType = type
      this.isShowModal = true
    },
    handleDelete(type) {
      this.$confirm("确认删除？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        cancelButtonClass: "el-button--info"
      }).then(() => {
        http(api.deleteEnergyType, {id: type.id})
          .then(() => {
            this.$message({type: "success", message: "删除能源类型成功"})
            this.loadTableData()
          })
      })
    },
    changeStatus(row) {
      http(api.saveEnergyTypeDetail, {energyType: row})
        .then(() => {
          this.$message({
            type: "success",
            message: "操作成功"
          })
          this.loadTableData()
        })
    }
  }
}
</script>

<style scoped lang="less">
.energy-type-data {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .add-btn {
    width: fit-content;
    margin-left: auto;
    margin-bottom: 16px;
  }

  .operation-col {
    display: flex;
    align-items: center;

    & > .el-button {
      margin-right: 21px;
    }
  }
}
</style>
