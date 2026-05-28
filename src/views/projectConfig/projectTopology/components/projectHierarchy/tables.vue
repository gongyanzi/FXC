<template>
  <div class="distTables">
    <Warrp-temp>
      <template slot="search">
        <el-select class="search-select"  @change="searchClick(1)" placeholder="请选择区域类型" clearable 
        v-model="searchObj.domainCategory">
          <el-option v-for="(item, i) in triggerModes" :key="i" :label="item.name" :value="item.category" />
        </el-select>
        <el-input placeholder="请输入区域名称" v-model.trim="searchObj.domainName"
         maxlength="30" clearable class="search-select" @input="searchClick(1)" suffix-icon="el-icon-search">
        </el-input>
      </template>
      <template slot="created">
        <el-tooltip effect="dark" content="导入" placement="bottom-start">
          <el-button size="small" class="operation-primary" @click="isShowImportModal=true">
            <svg-icon icon-class="export1" class-name="operation-icon primary"/>
          </el-button>
        </el-tooltip>
        <el-tooltip effect="dark" content="区域类型" placement="bottom-start">
          <el-button size="small" class="operation-primary" @click="isShowAreaType=true">
            <svg-icon icon-class="set" class-name="operation-icon primary"/>
          </el-button>
        </el-tooltip>
        <el-button class="plusBtn" size="small" @click="clickBatchPerson">批量设置责任人</el-button>
        <el-button class="plusBtn" type="primary"  icon="el-icon-plus" @click="addOne" size="small">新增</el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" 
        @selection-change="handleSelectChange" @sort-change="changeSort">
            <el-table-column type="selection" width="50px">
            </el-table-column>
          <el-table-column label="区域名称" prop="domainName" sortable="custom" width="200" show-overflow-tooltip/>
          <el-table-column label="区域类型" prop="categoryName" width="100px"></el-table-column>
          <el-table-column label="区域标签" prop="roomTypeName" width="100px"></el-table-column>
          <!-- <el-table-column label="区域类型" prop="domainCategory" width="100px">
             <template slot-scope="scope">
               <span>{{ triggerModes.filter(item => item.category == scope.row.domainCategory)[0]?.name }}</span>
             </template>
          </el-table-column> -->
          <el-table-column label="上级区域" prop="cascadeName">
            <template slot-scope="scope">
              <el-tooltip placement="top">
                <div style="max-width:500px" v-html="scope.row.cascadeName" slot="content" ></div>
                <span class="overHiddlen">{{ scope.row.cascadeName }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="区域位置" show-overflow-tooltip prop="address" width="90px"></el-table-column>
          <el-table-column label="责任人" prop="controlTime" width="80px">
            <template slot-scope="scope">
              <el-button type="text" @click="clickPersonList(scope.row)">查看</el-button>
            </template>
          </el-table-column>
           <el-table-column label="操作" width="150px">
              <template slot-scope="scope">
                <div class="operation-col">
                  <el-button class="operation" size="medium" type="text" @click="modifyOne(scope.row)">
                    <svg-icon icon-class="edit" class-name="screen" />编辑
                  </el-button>
                  <el-button class="operation" size="medium" type="text"  @click="delOne(scope.row)">
                    <svg-icon icon-class="del" class-name="screen" />删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNo" 
        @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
    <import-modal v-if="isShowImportModal" @success="handleImportSuccess" @close="isShowImportModal = false"
                  :action="uploadApi" :uploadApi="uploadApi"/>
    <iwDrawer :title="modalType == 1 ? '新增区域' : '编辑区域'" :visible.sync="dialogVisible" direction="rtl" size="40%"
     ref="drawer">
      <addModifyArea v-if="dialogVisible" :childData="currentNode" :triggerModes="triggerModes" :form="modelData"
       :modalType="modalType" @close="closeAddEdit" @refresh="refresh"  ref="refChild" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="dialogVisible = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="confirmSubmit()">确定</el-button>
      </template>
    </iwDrawer>
    <iw-Modal title="责任人列表" :visible.sync="personVisible" width="60%">
      <personList v-if="personVisible" :areaInfo= "areaInfo" />
    </iw-Modal>
    <iw-Modal title="区域类型" :visible.sync="isShowAreaType" width="800px">
      <areaTypeList ref="refAreaType" @closeBatch="closeBatch" v-if="isShowAreaType" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="isShowAreaType = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="confirmAreaType">确定</el-button>
      </template>
    </iw-Modal>
    <iw-Modal title="设置责任人" :visible.sync="batchPerson" width="800px">
      <batchSetPerson v-if="batchPerson" ref="refBatchPerson" :multipleSelection="multipleSelection" 
      @closeSuccess="closeSuccess" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="batchPerson = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="confirmBatchPerson()">确定</el-button>
      </template>
    </iw-Modal>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import iwDrawer from "../../../../../components/iw/iwDrawer.vue"
import iwModal from "../../../../../components/iw/iwModal.vue"
import {Table, TableColumn, Tooltip} from "element-ui"
import {mapGetters} from "vuex"
import ImportModal from "./importModal.vue"
import addModifyArea from "./addModifyArea.vue"
import areaTypeList from "./areaTypeList.vue"
import personList from "./personList.vue"
import batchSetPerson from "./batchSetPerson"
import {EventBus} from "../js/bus.js"

export default {
  components: {
    areaTypeList,
    iwDrawer,
    iwModal,
    addModifyArea,
    ImportModal,
    batchSetPerson,
    elTable: Table,
    elTableColumn: TableColumn,
    elTooltip: Tooltip,
    personList
  },
  data() {
    return {
      batchPerson: false,
      sortingFields: [
        {field: "createdTime", order: "desc"}
      ],
      isShowAreaType: false,
      personVisible: false,
      isShowImportModal: false,
      searchObj: {},
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      triggerModes: [],
      uploadApi: api.importEquipment.url,
      dialogVisible: false,
      modalType: 1,
      modelData: {},
      loadingBtn: false,
      areaInfo: {},
      multipleSelection: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  props: {
    currentNode: Object
  },
  watch: {
    currentNode: {
      deep: true,
      handler(){
        this.sysAccountList()
      }
    }
  },
  mounted() {
    // this.sysAccountList()
    this.getDomainCategoryList()
  },
  methods: {
    refresh(){
      this.dialogVisible = false
      this.sysAccountList()
    },
    closeBatch(){
      this.isShowAreaType = false
      this.getDomainCategoryList()
      EventBus.$emit("refreshTree", this.currentNode)
      this.sysAccountList()
    },
    handleSelectChange(val) {
      this.multipleSelection = val
    },
    clickBatchPerson(){
      if(this.multipleSelection.length){
        this.batchPerson = true
      }else{
        this.$message.warning("请选择区域")
      }
    },
    confirmAreaType(){
      this.$refs.refAreaType.confirmAreaType()
    },
    confirmBatchPerson(){
      this.$refs.refBatchPerson.confirmAdd()
    },
    closeSuccess(){
      this.batchPerson = false
      this.searchClick()
    },
    clickPersonList(item){
      this.areaInfo = item
      this.personVisible = true
    },
    closeAddEdit(loadBtn){
      this.loadingBtn = loadBtn
      this.dialogVisible = false
      this.searchClick()
      this.loadingBtn = false
      EventBus.$emit("refreshTree", this.currentNode)
    },
    confirmSubmit(){
      this.loadingBtn = true
      this.$refs.refChild.confirmAdd()
    },
    addOne() {
      if(this.currentNode.bottom){
        this.$message.error("当前已是最末级区域")
        return
      }
      this.modelData = {}
      this.dialogVisible = true
      this.modalType = 1
    },
    modifyOne(item){
      this.modelData = JSON.parse(JSON.stringify(item))
      this.dialogVisible = true
      this.modalType = 2
    },
    //删除
    delOne(item) {
      this.$confirm("确定删除区域：" + item.domainName + "？", "删除区域", {
        confirmButtonText: "确认",
        cancelButtonText: "取消"
      }) .then(() => {
        let obj = {
          projectId: this.getStationCode, 
          id: item.domainCode
        }
        http(api.deleteDomain, obj).then(() => {
          this.$message({
            type: "success",
            message: "删除成功"
          })
          EventBus.$emit("deleteNode", item)
          this.searchClick()
        })
      }) .catch(() => {})
    },
    handleImportSuccess() {
      this.isShowImportModal = false
      this.searchClick()
      EventBus.$emit("refreshTree", this.currentNode)
    },
    changeSort(val) {
      let obj = {
        field: val.prop,
        order: val.order == "ascending" ? "asc" : "desc"
      }
      this.sortingFields[0] = obj
      this.searchClick()
    },
    searchClick() {
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNo = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNo = 1
      this.sysAccountList()
    },
    //区域列表
    sysAccountList() {
      if (this.time !== null) {
        clearTimeout(this.time)
      }
      this.time = setTimeout(() => {
        let obj = {
          ...this.paginationData,
          ...this.searchObj,
          projectId: this.getStationCode,
          cascadeCode: this.currentNode.domainCode,
          sortingFields: this.sortingFields
        }
        http(api.domainList, obj).then((res) => {
          this.tableList = res.records
          this.total = res.total
        })
      }, 500)
    },
    getDomainCategoryList(){
      http(api.domainCategoryList, {projectId: this.getStationCode}).then((res) => {
        this.triggerModes = res
      })
    }
  }
}
</script>
<style lang="less" scoped>
.distTables {
  width: auto;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 24px 24px 0 24px;
  .search-select {
    width: 240px !important;
    border-radius: 8px;
    height: 40px;
    margin-right: 16px;
    border: 1px solid var(--border);
    position: relative;
    /deep/.el-input__inner {
      width: 240px !important;
      border: none !important;
    }
  }
  /deep/ .search {
    display: flex;
    align-items: center;
  }
  .operation-primary{
    width: 40px;
    height: 40px;
    border-radius: 8px;
    .operation-icon{
      width: 16px;
      height: 16px;
    }
  }
}
.operation {
    font-size: 16px;
    color: var(--fontColorTitle);
    .screen{
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    &.el-button {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }
  }
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
.dialogBtn{
  width: 88px;
}
.personBtn{
  margin-top: 24px;
}
.plusBtn{
  border-radius: 8px;
  /deep/&.el-button{
    padding: 12px 22px !important;
    .el-icon-plus{
      margin-right: 10px;
    }
  }
}
/deep/.el-button{
  font-size: 16px;
}
/deep/.el-dialog__body{
  padding: 0 24px !important;
  border-radius: 8px;
}
/deep/.el-dialog__footer{
  padding: 0 24px 24px 0 !important;
}
.overHiddlen {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 1; /*可以显示的行数，超出部分用...表示 */
  -webkit-box-orient: vertical;
}
</style>

