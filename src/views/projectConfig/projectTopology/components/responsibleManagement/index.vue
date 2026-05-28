<template>
  <div class="responseTables">
    <Warrp-temp>
      <template slot="search">
        <el-select class="search-select"  @change="searchClick(1)" placeholder="请选择责任人级别" clearable 
        v-model="searchObj.level">
          <el-option v-for="(item, i) in personList" :key="i" :label="item.name+'('+item.roleName +')'"
           :value="item.type"></el-option>
        </el-select>
        <el-input placeholder="请输入姓名" v-model.trim="searchObj.nameAndPhone"
         maxlength="30" clearable class="input-with-select" @input="searchClick(1)" suffix-icon="el-icon-search">
        </el-input>
      </template>
      <template slot="created">
        <el-button size="small" class="plusBtn" @click="openBatchSetNotice">批量设置通知方式</el-button>
        <el-button size="small" class="plusBtn" @click="morePersonVisible=true">多级责任人</el-button>
        <el-button type="primary" class="plusBtn"  icon="el-icon-plus" @click="addOne" size="small">新增</el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" 
          @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55"></el-table-column>
          <el-table-column label="序号" type="index" width="100px"></el-table-column>
          <el-table-column label="姓名" prop="name" show-overflow-tooltip></el-table-column>
          <el-table-column label="联系方式" prop="phone"></el-table-column>
          <el-table-column label="责任人级别" prop="controlTime" min-width="200px">
            <template slot-scope="scope">
              <div class="personNav" v-for="(item, i) in scope.row.paramList" :key="i">
                <div class="personName">
                  {{item.personType=="firstContactPerson"?"第一责任人"
                  :item.personType=="secondContactPerson"?"第二责任人"
                  :item.personType=="thirdContactPerson"?"第三责任人":""}}
                  ({{ item.personName }})
                </div>
                <span v-if="item.enableMessage">√ 短信</span>
                <span v-if="item.messageData==0">全天</span> 
                <span v-if="item.messageData==1">时间段 {{ item.timeMessageStart }} - {{ item.timeMessageEnd }}</span>
                <span v-if="item.enablePhone">√ 电话</span>
                <span v-if="item.phoneData==0">全天</span> 
                <span v-if="item.phoneData==1">时间段 {{ item.timePhoneStart }} - {{ item.timePhoneEnd }}</span>
              </div>
            </template>
          </el-table-column>
           <el-table-column label="操作" width="180px">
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
     <iwDrawer :title="modalType == 1 ? '新增责任人' : '编辑责任人'" :visible.sync="dialogVisible" 
        direction="rtl" size="40%" ref="drawer">
      <addModifyPerson :form="modelData" v-if="dialogVisible" :modalType="modalType" 
        ref="refChild" @close="closeAddEdit" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="dialogVisible = false;loadingBtn=false;">取消</el-button>
        <el-button class="dialogBtn" type="primary" :loading="loadingBtn" @click="confirmSubmit()">确定</el-button>
      </template>
    </iwDrawer>
    <iw-Modal title="批量设置责任人通知方式" :visible.sync="batchSetNoticeVisible" width="800px">
      <batchSetNotice ref="refBatchSetNotice" v-if="batchSetNoticeVisible" @refresh="searchClick" 
        @closeBatchNotice="closeBatchNotice" :multipleSelection="multipleSelection" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="batchSetNoticeVisible = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="confirmBatchSetNotice">确定</el-button>
      </template>
    </iw-Modal>
    <iw-Modal title="多级责任人" :visible.sync="morePersonVisible" width="800px">
      <morePersonTable ref="refMorePerson" v-if="morePersonVisible" @refresh="searchClick" 
        @closeMorePerson="closeMorePerson" />
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="morePersonVisible = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="confirmMorePerson">确定</el-button>
      </template>
    </iw-Modal>
    <iwDrawer title="删除责任人" :visible.sync="isPersonArea" direction="rtl" size="30%" ref="drawer">
      <div><span>{{ activeItem.name }}</span> 是以下区域的责任人，确定删除？</div>
      <Warrp-temp v-if="isPersonArea">
        <template slot="table">
          <el-table :data="modelList" style="width: 100%" height="100%" class="fixed-height">
            <el-table-column label="区域名称" prop="domainName" width="100px"></el-table-column>
            <el-table-column label="上级区域" show-overflow-tooltip prop="cascadeName"></el-table-column>
          </el-table>
        </template>
        <template slot="pagination">
          <el-pagination background @current-change="handleCurrentChange1" :current-page="paginationData1.pageNo" 
          @size-change="handleSizeChange1" :page-size="paginationData1.pageSize" :page-sizes="[10, 20, 50]" 
          layout="total,sizes,prev, pager, next, jumper" :total="total1"></el-pagination>
        </template>
      </Warrp-temp>
      <template slot="footer">
        <el-button class="dialogBtn" type="info" @click="isPersonArea = false">取消</el-button>
        <el-button class="dialogBtn" type="primary" @click="deletePerson()">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import iwDrawer from "components/iw/iwDrawer.vue"
import iwModal from "components/iw/iwModal.vue"
import addModifyPerson from "./addModifyPerson.vue"
import morePersonTable from "./morePersonTable.vue"
import batchSetNotice from "./batchSetNotice.vue"

export default {
  components: {
    morePersonTable,
    batchSetNotice,
    iwDrawer,
    iwModal,
    addModifyPerson,
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      isPersonArea: false,
      loadingBtn: false,
      morePersonVisible: false,
      batchSetNoticeVisible: false,
      searchObj: {},
      paginationData: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      paginationData1: {
        pageNo: 1,
        pageSize: 10
      },
      total1: 0,
      tableList: [],
      triggerModes: [],
      dialogVisible: false,
      modalType: 1,
      modelData: {},
      personList: [],
      modelList: [],
      activeItem: {},
      multipleSelection: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  mounted() {
    this.getPerson()
    this.sysAccountList()
  },
  watch: {},
  methods: {
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    openBatchSetNotice(){
      if (this.multipleSelection?.length > 0) {
        this.batchSetNoticeVisible = true
      }else{
        this.$message.warning("请选择责任人")
      }
    },
    confirmBatchSetNotice(){
      this.$refs.refBatchSetNotice.confirmBatchSet()
    },
    closeBatchNotice(){
      this.batchSetNoticeVisible = false
      this.sysAccountList()
    },
    closeAddEdit(loadBtn){
      this.loadingBtn = loadBtn
      this.dialogVisible = false
      this.sysAccountList()
      this.loadingBtn = false
    },
    confirmSubmit(){
      this.loadingBtn = true
      this.$refs.refChild.confirmAdd()
      setTimeout(() => {
        this.loadingBtn = false
      }, 100)
    },
    addOne() {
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
      this.activeItem = item
      http(api.domainList, {personId: item.id, projectId: this.getStationCode}).then((res) => {
        if(res.records.length > 0){
          this.isPersonArea = true
          this.modelList = res.records
          this.total1 = res.total
        }else{
          this.$confirm("确定删除责任人：" + item.name + "？", "删除责任人", {
            confirmButtonText: "确定",
            cancelButtonText: "取消"
          })
            .then(() => {
              this.deletePerson()
            })
            .catch(() => {
            })
        }
      })
      
    },
    deletePerson(){
      let obj = {
        id: this.activeItem.id
      }
      http(api.deleteResponsiblePerson, obj).then(() => {
        this.$message({
          type: "success",
          message: "删除成功"
        })
        this.isPersonArea = false
        this.searchClick()
      })
    },
    handleCurrentChange1(e) {
      this.paginationData1.pageNo = e
      this.getPersonArea()
    },
    handleSizeChange1(e) {
      this.paginationData1.pageSize = e
      this.paginationData1.pageNo = 1
      this.getPersonArea()
    },
    getPersonArea(){
      http(api.domainList, {personId: this.activeItem.id}).then((res) => {
        this.modelList = res.records
        this.total1 = res.total
      })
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
    //责任人列表
    sysAccountList() {
      if (this.time !== null) {
        clearTimeout(this.time)
      }
      this.time = setTimeout(() => {
        let obj = {
          ...this.paginationData,
          ...this.searchObj,
          projectId: this.getStationCode
        }
        http(api.selectRolePageList, obj).then((res) => {
          this.tableList = res.records
          this.total = res.total
        })
      }, 500)
    },
    // 责任人级别
    getPerson() {
      http(api.morePersonList, {projectId: this.getStationCode}).then((res) => {
        this.personList = res
      })
    },
    confirmMorePerson(){
      this.$refs.refMorePerson.confirmAdd()
    },
    closeMorePerson(){
      this.morePersonVisible = false
      this.getPerson()
      this.sysAccountList()
    }
  }
}
</script>
<style lang="less" scoped>
.responseTables {
  width: auto;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  padding: 16px;
  background: var(--background1stLvContainer);
  /deep/.warrp_content{
    margin-bottom: 0 !important;
  }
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
  .input-with-select{
    width: 240px !important;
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
  /deep/ .search {
    display: flex;
    align-items: center;
  }
  .personNav{
    display: flex;
    margin-bottom: 5px;
    .personName{
      color: #00D8C3;
    }
    span{
      margin-left: 5px;
    }
  }
}
/deep/.cell{
  display: block !important;
  min-height: auto !important;
}
.plusBtn{
  font-size: 16px;
  border-radius: 8px;
  /deep/&.el-button{
    padding: 12px 20px !important;
    .el-icon-plus{
      margin-right: 10px;
    }
  }
}
/deep/.el-dialog__body{
  padding: 0 24px !important;
}
/deep/ .el-dialog__footer{
  padding-top: 0 !important;
}
.dialogBtn{
  width: 88px;
  border-radius: 8px;
}
</style>

