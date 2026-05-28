<template>
  <div class="responseTables scrollWarrp">
    <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height">
      <el-table-column label="姓名" min-width="80px" prop="name" show-overflow-tooltip></el-table-column>
      <el-table-column label="联系方式" width="130px" prop="phone"></el-table-column>
      <el-table-column label="责任人级别" prop="controlTime" min-width="200px">
        <template slot-scope="scope">
          <div class="personNav" v-for="(item, i) in scope.row.paramList" :key="i">
            <div class="personName">{{item.personTypeName + '(' +item.personName +')'}}</div>
            <span v-if="item.enableMessage">√ 短信</span>
            <span v-if="item.messageData==0">全天</span> 
            <span v-if="item.messageData==1">时间段 {{ item.timeMessageStart }} - {{ item.timeMessageEnd }}</span>
            <span v-if="item.enablePhone">√ 电话</span>
            <span v-if="item.phoneData==0">全天</span> 
            <span v-if="item.phoneData==1">时间段 {{ item.timePhoneStart }} - {{ item.timePhoneEnd }}</span>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"

export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      tableList: []
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  props: {
    areaInfo: Object
  },
  mounted() {
    this.sysAccountList()
  },
  watch: {},
  methods: {
    //责任人列表
    sysAccountList() {
      let obj = {
        domainCode: this.areaInfo.domainCode
      }
      http(api.domainDetailList, obj).then((res) => {
        this.tableList = res
      })
    }
  }
}
</script>
<style lang="less" scoped>
.responseTables {
  margin: 24px 0;
  
  /deep/.warrp_content{
    margin-bottom: 0 !important;
  }
  /deep/ .search {
    display: flex;
    align-items: center;
  }
  .personNav{
    display: flex;
    .personName{
      color: #00D8C3;
    }
    span{
      margin-left: 5px;
    }
  }
}
/deep/.el-table{
  margin-bottom: 0 !important;
  overflow: hidden;
  border-radius: 16px !important;
}
/deep/.cell{
  display: block !important;
  min-height: auto !important;
}
</style>

