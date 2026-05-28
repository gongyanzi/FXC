<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="table">
         <el-table :data="tableList" style="width: 100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="节点名称" type="breakerName" min-width="120px"></el-table-column>
          <el-table-column label="日期" prop="breakerName" min-width="120px"></el-table-column>
          <el-table-column label="A相电流(A)" prop="domainStr" header-align="center">
            <el-table-column label="最大值" prop="domainStr" header-align="center">
                <el-table-column label="数值" prop="operatorName"></el-table-column>
                <el-table-column label="发生时间" prop="operatorName"></el-table-column>
            </el-table-column>
            <el-table-column label="平均值" prop="operatorName"></el-table-column>
            <el-table-column label="最小值" prop="operatorName" header-align="center">
                <el-table-column label="数值" prop="operatorName"></el-table-column>
                <el-table-column label="发生时间" prop="operatorName"></el-table-column>
            </el-table-column>
          </el-table-column>
          <el-table-column label="B相电流(A)" prop="domainStr" header-align="center">
            <el-table-column label="最大值" prop="domainStr" header-align="center">
                <el-table-column label="数值" prop="operatorName"></el-table-column>
                <el-table-column label="发生时间" prop="operatorName"></el-table-column>
            </el-table-column>
            <el-table-column label="平均值" prop="operatorName"></el-table-column>
            <el-table-column label="最小值" prop="operatorName" header-align="center">
                <el-table-column label="数值" prop="operatorName"></el-table-column>
                <el-table-column label="发生时间" prop="operatorName"></el-table-column>
            </el-table-column>
          </el-table-column>
        </el-table>
      </template>
       <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum" 
        @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
  </div>
</template>
<script>
import {Table, TableColumn} from "element-ui"
export default {
  components: {
    elTable: Table,
    elTableColumn: TableColumn
  },
  data() {
    return {
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      group: [],
      dateList: [],
      checkList: [],
      controlType: "",
      tableList: []
    }
  },
  methods: {
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    searchClick(){}
  }
}
</script>
<style lang="less" scoped>
.router-con{
//   height: 100%;
  border: none;
}
/deep/.el-table.el-table--group{
    &::after{
        background: none !important;
    }
}
/deep/.el-table__body-wrapper{
    border: none !important;
}
/deep/.search{
    width: 100% !important;
    display: flex;
    .search-inp {
        width: 240px !important;
        margin-right: 16px;
    }
    .checks{
        display: flex;
        width: 240px;
        border-radius: 4px;
        border: 1px solid var(--border);
        align-items: center;
        padding-left: 20px;
    }
}
/deep/.el-table__cell.is-center {
    text-align: center !important;
}
/deep/th.el-table__cell{
    height: 32px;
    line-height: 30px;
}
/deep/.is-checked{
        .el-checkbox__label{
            color: var(--themeColor) !important;   
        }
}
/deep/.table-container{
  height: 100%;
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
</style>
