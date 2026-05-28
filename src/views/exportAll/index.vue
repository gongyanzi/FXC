<template>
  <div class="wrap_warning">
    <div class="header-left">
      <el-tag v-for="(tab, index) in tabs" :key="index" :type="tab.isActive ? 'primary' : ''"
        :closable="tabs.length > 1" @close="handleCloseTab(index)" @click="handleTabClick(index)">
        {{ tab.title }}
      </el-tag>
    </div>
    <div class="router-con scrollWarrp">
      <Warrp-temp>
        <template slot="search">
          <div class="filter-form-wrapper">
            <p>导入失败行</p>
            <el-button type="primary" @click="exportToExcel" style="margin-left: auto; padding: 12px; 
              border-radius: 8px;">
              <svg-icon icon-class="export" class-name="icon-export"></svg-icon>重新导入
            </el-button>
          </div>
        </template>
        <template slot="table">
          <el-table ref="table" :data="tableList" class="scrollWarrp fixed-height" max-height="600">
            <el-table-column type="selection" width="55"></el-table-column>
            <el-table-column :index="indexAdd" label="序号" type="index" width="90px"/>
            <el-table-column label="设备名称" prop="breakerName" min-width="120px"/>
            <el-table-column label="类型" prop="communicationTypeDesc" min-width="120px"/>
            <el-table-column label="发生时间" prop="occurTime" width="250px" :formatter="formatTableItem"/>
            <el-table-column label="解除时间" prop="relieveTime" 
              width="250px" :formatter="formatTableItem"/>
            <el-table-column label="持续时间" prop="sustainTime" width="250px" :formatter="formatTableItem"/>
            <el-table-column label="区域" min-width="170px" prop="breakerPath" 
              :formatter="formatTableItem" show-overflow-tooltip/>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination :current-page="paginationData.pageNo" :page-size="paginationData.pageSize" 
            :page-sizes="[10, 20, 50]" :total="total" background layout="total,sizes,prev, pager, next, jumper"
            @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
        </template>
      </Warrp-temp>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Tag, Table, TableColumn} from "element-ui"

export default {
  name: "errorWarning",
  components: {
    elTag: Tag,
    elTable: Table,
    elTableColumn: TableColumn 
  },
  data() {
    return {
      tabs: [
        {title: "设备导入_XX项目_20250725120000", isActive: true},
        {title: "设备导入_xx", isActive: false},
        {title: "设备导入_xx", isActive: false}
      ],
      tableList: [],
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getStationInfo"])
  },
  mounted() {
    this.paginationData.pageNo = 1
    this.getListData()
  },
  methods: {
    // 关闭标签页事件
    handleCloseTab(index) {
      this.tabs.splice(index, 1)
      // 如果关闭的是激活的标签，可自动激活相邻的标签，这里简单处理激活第一个（如果有）
      if (this.tabs.length > 0) {
        this.tabs[0].isActive = true
      }
    },
    // 点击标签页切换激活状态事件
    handleTabClick(index) {
      this.tabs.forEach((tab, i) => {
        tab.isActive = i === index
      })
    },
    indexAdd(index) {
      return index + 1 + this.paginationData.pageSize * (this.paginationData.pageNo - 1)
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    // 获取列表
    getListData() {
      let params = {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        ...this.paginationData
      }
      http(api.communicationList, params)
        .then((res) => {
          this.total = res.total
          this.tableList = res.records
        })
        .catch(() => {
          this.total = 0
          this.tableList = []
        })
    },
    handleCurrentChange(current) {
      this.paginationData.pageNo = current
      this.getListData()
    },
    handleSizeChange(pageSize) {
      this.paginationData.pageSize = pageSize
      this.paginationData.pageNo = 1
      this.getListData()
    },
    // 导出
    exportToExcel() {
      let params = {
        projectId: this.getStationCode,
        sortingFields: this.sortingFields,
        ...this.paginationData
      }
      http(api.communicationExport, params).then((res) => {
        let str = this.getStationInfo.projectName + "通讯异常"
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", str + ".zip")
        document.body.appendChild(link)
        link.click()
      })
    }
  }
}
</script>

<style lang="less" scoped>
.wrap_warning {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.router-con {
  margin: 16px;
  width: auto;
  overflow: auto;
  border-radius: 24px;
}
.header-left {
  padding: 0 0 16px 0;
  margin-bottom: -3px;
}
.el-tag {
  cursor: pointer;
  background-color: var(--background1stLvContainer);
  border: none;
  height: 40px;
  line-height: 40px;
  font-size: 16px;
  color: var(--fontColorRegular);
  border-radius: 8px;
  margin-right: 10px;
}
::v-deep .el-tag__close {
  color: var(--fontColorTitle) !important;
  &:hover {
    background: transparent !important;
  }
}
.el-tag--primary {
  color: var(--fontColorTitle);
  background-color: var(--themeColorAlpha10Per); /* 激活标签的颜色，可调整 */
}
::v-deep .el-tabs__item {
  font-size: 16px;
}
.filter-form-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  p{
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 20px;
    color: var(--fontColorTitle);
  }
  .icon-export{
    width: 20px;
    height: 20px;
    margin-right: 5px;
  }
}
.el-input {
  width: 250px;
  margin-left: 10px;
}
.el-select {
  width: 250px;
}
::v-deep .el-button {
  margin-left: 12px;
  padding: 12px !important;
}
::v-deep .cell {
  display: inline-block !important;
}
</style>
