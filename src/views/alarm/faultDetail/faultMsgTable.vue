<template>
  <div class="fault-msg-table-content" v-if="tableData.length > 0">
    <p class="table-header">故障信息表</p>
    <div class="table-content">
      <el-row >
        <el-col :span="8">
          <div class="title-item">记录信息</div>
        </el-col>
        <el-col :span="8">
          <div class="title-item">电流</div>
        </el-col>
        <el-col :span="8">
          <div class="title-item">电压</div>
        </el-col>
      </el-row>
      <el-row v-for="item in tableData" :key="item.msg">
        <el-col :span="8">
          <div class="detail-item">{{item.name}}</div>
        </el-col>
        <el-col :span="8">
          <div class="detail-item">{{item.current}}</div>
        </el-col>
        <el-col :span="8">
          <div class="detail-item">{{$formatUiValue(item.voltage)}}</div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import {sortBy} from "lodash"
export default {
  name: "FaultMsgTable",
  props: {
    msgList: {
      type: Array || String
    }
  },
  data() {
    return {
      tableData: [
      ]
    }
  },
  watch: {
    msgList: {
      immediate: true,
      deep: true,
      handler(val){
        console.log(val)
        if(val && val.length > 0){
          this.tableData = sortBy(val, function(o) {
            return parseInt(o.sort) 
          })
        }
      }
    }
  },
  methods: {}
}
</script>

<style lang="less" scoped>
.fault-msg-table-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  .table-header{
    font-size: 14px;
    color: var(--fontColorSecondary);
    margin-bottom: 8px;
  }
  .table-content{
    width: 300px;
  }
  .title-item{
    background: var(--backgroundWhole);
    padding: 5px 16px;
  }
  .detail-item{
    padding: 5px 16px;
  }
}
</style>
