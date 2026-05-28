<template>
  <div class="router-con" v-loading="loading">
    <Warrp-temp>
      <template slot="table">
         <el-table :data="tableList" style="width: 100%" class="fixed-height" @sort-change="changeSort" >
          <el-table-column label="设备名称" prop="breakerName" min-width="100" show-overflow-tooltip/>
          <el-table-column label="区域" prop="cascadeName" min-width="150" show-overflow-tooltip/>
          <el-table-column label="采集时间" prop="deviceTime" sortable="custom" min-width="180px"/>
          <el-table-column min-width="200px" :label="item.name+ (item.unit?'(' +(item.unit) + ')':'')" 
          :prop="item.code" v-for="item in headerColumn" :key="item.name">
          </el-table-column>
        </el-table>
      </template>
       <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="pageObj.pageNum" 
        @size-change="handleSizeChange" :page-size="pageObj.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  props: {
    tableList: Array,
    headerColumn: Array,
    pageObj: Object,
    total: Number
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  data() {
    return {
      loading: false,
      isASC: false
    }
  },
  methods: {
    changeSort(val) {
      this.isASC = val.order == "ascending" ? true : false
      this.$emit("onchangeSort", this.isASC)
    },
    handleSizeChange(size) {
      this.$emit("sizeChange", size)
    },
    handleCurrentChange(page) {
      this.$emit("pageChange", page)
    }
  }
}
</script>
<style lang="less" scoped>
.router-con{
  padding: 0 !important;
  border: none;
}
/deep/ .warrp_content{
  margin-top: 10px !important;
}
/deep/.is-checked{
  .el-checkbox__label{
    color: var(--themeColor) !important;   
  }
}
/deep/.el-table__body-wrapper{
  overflow: auto !important;
}

.customTable{
    border-radius: 8px;
    border: 1px solid var(--border);
    padding: 16px;
    margin-top: 8px;
    font-size: 14px;
    line-height: 14px;
    margin-bottom: 25px;
    .custom-header{
        display: flex;
        .custom-header-name{
            width: 25%;
            font-weight: bold;
            color: var(--fontColorTitle);
            padding-left: 32px;
            border-right: 1px solid var(--border);
            &:last-of-type{
                border: none;
            }
        }
    }
    .custom-body{
        display: flex;
         .custom-body-name{
            width: 25%;
            color: var(--fontColorTitle);
            padding-left: 32px;
            border-right: 1px solid var(--border);
            padding-top: 31px;
            display: flex;
            align-items: center;
            &:last-of-type{
                border: none;
            }
            .times{
                color: var(--fontColorSecondary);
                margin-left: 22px;
                font-weight: 100;
            }
        }
        .custom-name{
            display: flex;
            width: 4px;
            height: 4px;
            border: 2px solid;
            border-radius: 8px;
            margin-right: 4px;
        }
        .title0{
            color: var(--warn);
        }
        .title1{
            color: var(--decideButton);
        }
        .title2{
            color: var(--error);
        }

    }
    .weight-name{
        font-weight: bold;
    }
}
.chartLine{
  flex: 1;
}
::v-deep .cell {
  display: block !important;
  min-height: auto !important;
  line-height: 40px !important;
}
</style>
