<template>
  <div class="stepsBox">
    <div class="title">选择监控对象</div>
    <div class="serachBox">
      <el-form :model="searchForm" :rules="rules" ref="ruleForm" inline>
        <el-form-item prop="breakerLargeGroup">
          <el-select v-model="searchForm.breakerLargeGroup" clearable filterable placeholder="请选择设备类型" 
            @change="changeBreakerLargeGroup">
            <el-option v-for="item in largeGroups" :key="item.breakerLargeGroup" :value="item.breakerLargeGroup" 
              :label="item.breakerLargeGroupName"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="breakerLargeType">
          <el-select v-model="searchForm.breakerLargeType" clearable filterable placeholder="请选择设备型号" 
            @change="changeBreakerLargeType">
            <el-option v-for="item in largeTypeOptions" :key="item.breakerLargeType" :value="item.breakerLargeType"
            :label="`${item.breakerLargeTypeName}（${item.model}）`"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="cascadeName">
          <el-input v-model="searchForm.cascadeName" suffix-icon="el-icon-search" clearable  
            placeholder="区域" @input="fetchData"/>
        </el-form-item>
      </el-form>
      <el-radio-group v-model="tabelRadio" @change="handleTabClick">
        <el-radio-button label="全部" name="all"></el-radio-button>
        <el-radio-button label="已选择" name="selected"></el-radio-button>
      </el-radio-group>
    </div>
    <div v-show="tabelRadio==='全部'" class="tableBox">
      <el-table ref="allTable" :data="allTableData" height="100%" class="fixed-height" row-key="domainCode"
        @selection-change="handleAllSelectionChange" empty-text="请选择设备类型和设备型号">
        <el-table-column type="selection" min-width="50" reserve-selection/>
        <el-table-column label="设备名称" prop="breakerName" min-width="100">
          <template slot-scope="scope">
            <el-tooltip v-tipsDisplay placement="top">
              <div style="max-width:480px" v-html="scope.row.breakerName" slot="content"></div>
              <span class="overHiddlen">{{ scope.row.breakerName }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="设备类型" prop="breakerLargeGroupName" min-width="100"/>
        <el-table-column label="设备型号" prop="breakerLargeTypeName" min-width="100"/>
        <el-table-column label="区域" prop="cascadeName" min-width="300">
          <template slot-scope="scope">
            <el-tooltip v-tipsDisplay placement="top">
              <div style="max-width:480px" v-html="scope.row.cascadeName" slot="content" ></div>
              <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo" 
      @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
      layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
    </div>
    <div v-show="tabelRadio==='已选择'" class="tableBox">
      <el-table ref="selectedTable" :data="filteredSelectedData" class="fixed-height" height="100%"
        row-key="domainCode" @selection-change="handleSelectedSelectionChange" >
        <el-table-column type="selection" width="50px" :selectable="() => true" reserve-selection></el-table-column>
        <el-table-column label="设备名称" prop="breakerName"></el-table-column>
        <el-table-column label="设备类型" prop="breakerLargeGroupName"></el-table-column>
        <el-table-column label="设备型号" prop="breakerLargeTypeName"></el-table-column>
        <el-table-column label="区域" min-width="180px" show-overflow-tooltip prop="cascadeName"></el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {Table, TableColumn, RadioGroup, RadioButton} from "element-ui"
export default {
  name: "selectObj",
  components: {
    elTable: Table,
    elTableColumn: TableColumn,
    elRadioGroup: RadioGroup,
    elRadioButton: RadioButton
  },
  data() {
    return {
      isInitializing: true,
      tabelRadio: "全部",
      searchForm: {
        cascadeName: "",
        breakerLargeGroup: "",
        breakerLargeType: ""
      },
      allTableData: [],
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      rules: {
        breakerLargeType: [
          {required: true, message: "请选择设备型号", trigger: "change"}
        ],
        breakerLargeGroup: [
          {required: true, message: "请选择设备类型", trigger: "change"}
        ]
      },
      largeGroups: [], //设备类型
      largeTypeOptions: [], //设备型号
      selectedTableData: [], // 已选中的数据
      filteredSelectedData: [], // 筛选后的已选中数据
      // 新增：缓存相关变量
      firstSelectedLargeType: null, // 记录第一次选择的设备型号
      selectedDataCache: {} // 缓存各型号的已选数据 {型号: 数据数组}
    }
  },
  props: {
    dataForm: Object
  },
  watch: {
    bothFieldsHaveValue(newVal) {
      if (newVal) {
        this.allTableData = []
        if (this.tabelRadio !== "已选择") {
          this.selectedTableData = [] 
          this.filteredSelectedData = []
        }
        this.fetchData()
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    bothFieldsHaveValue() {
      return this.searchForm.breakerLargeGroup && this.searchForm.breakerLargeType
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.ruleForm.validate(() => {})
      this.$refs.ruleForm.clearValidate()
    })
    this.initData()
  },
  methods: {
    async initData() {
      await http(api.breakerLargeGroupList).then(res => this.largeGroups = res || []) //设备类型
      if (this.dataForm.breakerLargeGroup) {
        this.searchForm.breakerLargeGroup = this.dataForm.breakerLargeGroup
        this.changeBreakerLargeGroup()
        this.searchForm.breakerLargeType = this.dataForm.breakerLargeType
        this.$nextTick(() => {
          this.selectedTableData = this.dataForm.breakerVos || [] //已选中的数据
          // 初始化缓存：如果有默认选中数据，缓存起来
          if (this.dataForm.breakerLargeType && this.selectedTableData.length) {
            this.firstSelectedLargeType = this.dataForm.breakerLargeType
            this.selectedDataCache[this.dataForm.breakerLargeType] = [...this.selectedTableData]
          }
          this.filteredSelectedData = [...this.selectedTableData] // 初始化筛选数据
          this.restoreSelections()
        })
      }
    },
    // 标签页切换
    handleTabClick() {
      // this.searchForm.cascadeName = ""
      this.$nextTick(() => {
        this.restoreSelections()
        this.fetchData()
      })
    },
    // 选择设备类型
    changeBreakerLargeGroup(){
      this.$set(this.searchForm, "breakerLargeType", "")//清空设备型号选项
      this.largeTypeOptions = [] //清空设备型号选项
      this.allTableData = [] //清空表格数据 
      this.selectedTableData = [] 
      this.filteredSelectedData = []
      if(this.searchForm.breakerLargeGroup){
        http(api.breakerLargeTypeList, {breakerLargeGroup: this.searchForm.breakerLargeGroup})
          .then(res => this.largeTypeOptions = res || []) //设备型号
      }
    },
    // 选择设备型号（核心修改）
    changeBreakerLargeType(){
      this.allTableData = [] //清空表格数据
      this.paginationData.pageNo = 1
      this.$refs.allTable?.clearSelection() // 增加可选链避免报错

      // 已选择标签页：处理缓存逻辑
      if (this.tabelRadio === "已选择") {
        const currentType = this.searchForm.breakerLargeType
        // 1. 第一次选择该型号：缓存数据 + 记录首次型号
        if (!this.selectedDataCache[currentType] && currentType) {
          // 筛选当前型号的已选数据并缓存
          const currentTypeData = this.selectedTableData.filter(item => 
            item.breakerLargeType === currentType
          )
          this.selectedDataCache[currentType] = [...currentTypeData]
          // 记录第一次选择的型号
          if (!this.firstSelectedLargeType) {
            this.firstSelectedLargeType = currentType
          }
        }

        // 2. 恢复当前型号的缓存数据（无缓存则为空）
        this.selectedTableData = this.selectedDataCache[currentType] || []
        // 3. 重新筛选显示数据
        this.filteredSelectedData = this.filterSelectedData()
      } else {
        // 全部标签页：正常清空
        this.selectedTableData = [] 
        this.filteredSelectedData = []
      }

      this.fetchData()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.fetchData()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.fetchData()
    },
    // 前端筛选已选择数据的方法
    filterSelectedData() {
      let result = [...this.selectedTableData]
      // 1. 筛选设备类型 (breakerLargeGroup)
      if (this.searchForm.breakerLargeGroup) {
        result = result.filter(item => 
          item.breakerLargeGroup === this.searchForm.breakerLargeGroup
        )
      }
      // 2. 筛选设备型号 (breakerLargeType)
      if (this.searchForm.breakerLargeType) {
        result = result.filter(item => 
          item.breakerLargeType === this.searchForm.breakerLargeType
        )
      }
      // 3. 筛选区域 (cascadeName) - 模糊匹配
      if (this.searchForm.cascadeName) {
        const keyword = this.searchForm.cascadeName.trim().toLowerCase()
        result = result.filter(item => 
          item.cascadeName && item.cascadeName.toLowerCase().includes(keyword)
        )
      }
      
      return result
    },
    fetchData() {
      // 全部标签：调用后端接口
      if (this.tabelRadio === "全部") {
        const params = {
          projectId: this.getStationCode,
          ...this.paginationData,
          ...this.searchForm
        }
        http(api.equipmentManageList, params)
          .then((res) => {
            this.allTableData = res.records
            this.total = res.total
            this.$nextTick(() => {
              this.restoreSelections()
            })
          }).catch(() => {
            this.allTableData = []
            this.selectedTableData = []
            this.filteredSelectedData = []
            this.total = 0
          })
      } else {
        this.filteredSelectedData = this.filterSelectedData()
        this.$nextTick(() => {
          this.restoreSelections()
        })
      }
    },
    // 恢复选中状态
    restoreSelections() {
      if (this.tabelRadio == "全部") {
        this.isInitializing = true
        // 恢复全部列表的选中状态
        this.allTableData.forEach(row => {
          const isSelected = this.selectedTableData.some(item => item.domainCode === row.domainCode)
          this.$refs.allTable.toggleRowSelection(row, isSelected)
        })
        this.$nextTick(() => {
          this.isInitializing = false
        })
      } else {
        this.isInitializing = true
        // 在已选中标签页，所有行都应该被选中
        this.filteredSelectedData.forEach(row => {
          this.$refs.selectedTable?.toggleRowSelection(row, true) // 增加可选链
        })
        this.$nextTick(() => {
          this.isInitializing = false
        })
      }
    },
    // 全部列表的选择变化（修改：同步缓存）
    handleAllSelectionChange(val) {
      if (this.isInitializing) {
        return 
      }
      this.selectedTableData = val
      // 同步当前型号的缓存
      const currentType = this.searchForm.breakerLargeType
      if (currentType) {
        this.selectedDataCache[currentType] = val.filter(item => 
          item.breakerLargeType === currentType
        )
      }
      this.filteredSelectedData = this.filterSelectedData()
    },
    // 已选中列表的选择变化（修改：同步缓存）
    handleSelectedSelectionChange(val) {
      if (this.isInitializing) {
        return 
      }
      // 计算在filteredSelectedData中被取消选择的行
      // 注意：val是当前选中的行（在筛选后的数据中）
      const unselectedRows = this.filteredSelectedData.filter(
        row => !val.some(item => item.domainCode === row.domainCode)
      )
      
      // 1. 从filteredSelectedData中移除取消选择的行
      this.filteredSelectedData = this.filteredSelectedData.filter(
        item => !unselectedRows.some(row => row.domainCode === item.domainCode)
      )
      
      // 2. 从selectedTableData中移除取消选择的行
      this.selectedTableData = this.selectedTableData.filter(
        item => !unselectedRows.some(row => row.domainCode === item.domainCode)
      )
      
      // 3. 同步缓存数据
      const currentType = this.searchForm.breakerLargeType
      if (currentType && this.selectedDataCache[currentType]) {
        this.selectedDataCache[currentType] = this.selectedDataCache[currentType].filter(
          item => !unselectedRows.some(row => row.domainCode === item.domainCode)
        )
      }

      // 4. 同步全部列表的选中状态
      this.$nextTick(() => {
        if (this.$refs.allTable) {
          unselectedRows.forEach(row => {
            this.$refs.allTable.toggleRowSelection(row, false)
          })
        }
      })
    },
    nextGo(callback) {
      this.$refs.ruleForm.validate((valid) => {
        if (valid) {
          callback ? callback(true) : ""
          if(this.selectedTableData.length === 0){
            this.$message.error("请选择设备")
          }else{
            let params = {
              ...this.searchForm,
              breakerVos: this.selectedTableData
            }
            this.$emit("getValueSelectObj", params)
          }
        }else{
          callback ? callback(false) : ""
        }
      })
    }
  }
}
</script>
<style lang="less" scoped>
/* 样式部分无改动，保持原样 */
@import "../less/less";
.stepsBox{
  padding: 0 24px 36px 0px;
  height: 100%;
  overflow: hidden;
  .serachBox{
    display: flex;
    justify-content: space-between;
    margin: 24px 24px 0 24px;
  }
  .tableBox{
    height: calc(100% - 118px) !important;
    margin: 0 24px;
    div{
      height: 100% !important;
    }
    /deep/.el-table{
      max-height: calc(100% - 30px) !important;
      height: auto !important;
      margin-bottom: 10px;
    }
  }
  .nodata{
    text-align: center;
    font-size: 18px;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
}
/deep/.el-radio-group{
  background: var(--topologyBorder);
  border-radius: 20px;
  overflow: hidden;
  height: 38px;
}
/deep/ .el-radio-button__inner{
  width: 120px;
  border-radius: 88px;
  overflow: hidden;
  background: none;
  border: none !important;
  color: var(--fontColorTitle);
}
::v-deep .el-radio-button .el-radio-button__inner {
  border-radius: 88px;
}
::v-deep .el-select,.el-input{
  width: 240px !important;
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
