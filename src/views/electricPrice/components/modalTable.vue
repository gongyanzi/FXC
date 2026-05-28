<template>
  <iw-drawer class="iw-drawer-body" size="50%" :visible="visible" :title="title" @close="handleClose">
    <div class="binding">
      <p class="binding_title">绑定变压器：</p>
      <div class="table_box">
        <el-tabs v-model="activeName" @tab-click="handleTabClick">
          <el-tab-pane v-for="item in distributionRoom" :key="item.domainCode" :name="item.domainCode">
            <div slot="label" class="tab_lable">
              <p>{{ item.domainName }}</p>
              <p>总容量:{{item.capacity||"--"}}{{item.capacityUnit}}</p>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div v-if="transformerList?.length > 0" class="binding_button">
        <el-button type="danger" plain @click="handleAllUnbind">批量解绑</el-button>
        <el-button type="primary" plain @click="handleAllBind">批量绑定</el-button>
      </div>
      <el-table class="fixed-height" :max-height="630" :data="transformerList" @selection-change="handleSelectionChange"
        @select-all="handleSelectAllChange">
        <el-table-column type="selection" :selectable="selectable"></el-table-column>
        <el-table-column label="序号" type="index" />
        <el-table-column prop="breakerName" label="变压器名称"></el-table-column>
        <el-table-column prop="domainPath" label="位置"></el-table-column>
        <el-table-column prop="capacity" label="容量(kVA)"></el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <el-button v-if="Number(scope.row.capacity) >= 315 && scope.row.bindStatus == 0" 
              class="tablebtn" type="danger" plain @click="handleUnbind(scope.row)">解绑</el-button>
            <el-button v-if="Number(scope.row.capacity) >= 315 && scope.row.bindStatus == 1" 
              class="tablebtn" type="primary" plain @click="handleBind(scope.row)">绑定</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </iw-drawer>
</template>
<script>
import http from "http"
import api from "api"
import {mapGetters, mapMutations} from "vuex"
import {isEmpty} from "lodash"
import IwDrawer from "components/iw/iwDrawer"
import {Table, TableColumn, TabPane, Tabs} from "element-ui"
export default {
  name: "feedPriceTable",
  components: {
    IwDrawer,
    elTable: Table,
    elTabs: Tabs,
    elTabPane: TabPane,
    elTableColumn: TableColumn
    // iwInputWithUnit
  },
  data() {
    return {
      activeName: "0",
      form: {
        demandBillingMode: 0,
        bindList: []
      },
      billingMode: [
        {
          name: "按变压器容量",
          key: 0
        },
        {
          name: "按合同最大需量",
          key: 1
        },
        {
          name: "按实际最大需量",
          key: 2
        }
      ],
      distributionRoom: [],
      transformerList: [],
      checkedTableData: []
    }
  },
  props: {
    title: String,
    editFrom: Object,
    visible: Boolean
  },
  watch: {
    editFrom: {
      deep: true,
      immediate: true,
      handler(val){
        this.form = val
        this.getDistributionRoomList()
      }
    }
  },
  mounted() {
    // this.form = {...this.form, ...this.editFrom}
    // this.getDistributionRoomList()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getBindList"]),
    ...mapGetters("login", ["getUnBindList"])
  },
  methods: {
    ...mapMutations("login", ["setBindList"]),
    ...mapMutations("login", ["setUnBindList"]),
    radioinput(val){
      this.form.demandBillingMode = val
      this.$emit("handleBindOrUnbind", this.form)
    },
    // inputchange(val){
    //   this.form.demandCapacityValue = val
    //   this.$emit("handleBindOrUnbind", this.form)
    // },
    handleTabClick({name}) {
      this.activeName = name
      this.getTransformerList()
    },
    getDistributionRoomList() {
      let obj = {
        projectId: this.getStationCode,
        id: this.editFrom.id
      }
      http(api.getDistributionRoom, obj).then((res) => {
        this.distributionRoom = res || []
        res[0].domainCode = "0"
        // this.activeName = res[0].domainCode
        this.getTransformerList()
      })
    },
    getTransformerList() {
      let obj = {
        projectId: this.getStationCode,
        id: this.editFrom.id,
        domainCode: this.activeName
      }
      http(api.getTransformer, obj).then((res) => {
        this.transformerList = res || []
        // if (!(isEmpty(this.form.bindList))) {
        //   this.transformerList.forEach(item=>{
        //     this.form.bindList.forEach(item1=>{
        //       if (item.domainCode == item1.domainCode) {
        //         item.bindStatus = item1.bindStatus
        //       }
        //     })
        //   })
        // }
      })
    },
    selectable(row){
      if (Number(row.capacity) >= 315) {
        return true
      } else {
        return false
      }
    },
    handleSelectionChange(val) {
      this.checkedTableData = val
    },
    handleSelectAllChange(val) {
      this.checkedTableData = val
    },
    handleUnbind(row) {
      // this.form.bindList.push(row)
      // this.$emit("handleBindOrUnbind", this.form)
      let bindList = []
      row.bindStatus = 1
      row.name = row.breakerName
      row.position = row.domainPath
      row.capacityValue = row.capacity
      bindList.push(row)
      let obj = {
        projectId: this.getStationCode,
        id: this.editFrom.id,
        bindList
      }
      http(api.bindOrUnBindByq, obj).then(() => {
        this.$message({
          type: "success",
          message: "解绑成功"
        })
        this.getDistributionRoomList()
      })
    },
    handleBind(row) {
      // this.form.bindList.push(row)
      // this.$emit("handleBindOrUnbind", this.form)
      let bindList = []
      row.bindStatus = 0
      row.name = row.breakerName
      row.position = row.domainPath
      row.capacityValue = row.capacity
      bindList.push(row)
      let obj = {
        projectId: this.getStationCode,
        id: this.editFrom.id,
        bindList
      }
      http(api.bindOrUnBindByq, obj).then(() => {
        this.$message({
          type: "success",
          message: "绑定成功"
        })
        this.getDistributionRoomList()
      })
    },
    handleAllUnbind() {
      if (isEmpty(this.checkedTableData)) {
        this.$message({
          type: "warning",
          message: "请至少选择一条数据"
        })
      }else{
        this.checkedTableData.forEach(item=>{
          item.bindStatus = 1
          item.name = item.breakerName
          item.position = item.domainPath
          item.capacityValue = item.capacity
        })
        let obj = {
          projectId: this.getStationCode,
          id: this.editFrom.id,
          bindList: this.checkedTableData
        }
        http(api.bindOrUnBindByq, obj).then(() => {
          this.$message({
            type: "success",
            message: "解绑成功"
          })
          this.getDistributionRoomList()
        })
      }
    },
    handleAllBind() {
      if (isEmpty(this.checkedTableData)) {
        this.$message({
          type: "warning",
          message: "请至少选择一条数据"
        })
      }else{
        this.checkedTableData.forEach(item=>{
          item.bindStatus = 0
          item.name = item.breakerName
          item.position = item.domainPath
          item.capacityValue = item.capacity
        })
        let obj = {
          projectId: this.getStationCode,
          id: this.editFrom.id,
          bindList: this.checkedTableData
        }
        http(api.bindOrUnBindByq, obj).then(() => {
          this.$message({
            type: "success",
            message: "绑定成功"
          })
          this.getDistributionRoomList()
        })
      }
    },
    handleClose() {
      this.$emit("handleConfigDialog")
    }
  }
}
</script>

<style scoped lang="less">

  .charging {
    margin: 20px 0;

    .charging_title {
      margin-bottom: 10px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 16px;
      color: var(--fontColorTitle);
    }
  }

  .binding {
    .binding_title {
      margin-bottom: 10px;
      font-family: PingFangSC, PingFang SC;
      font-weight: 500;
      font-size: 16px;
      color: var(--fontColorTitle);
    }

    .table_box {
      width: 100%;
      height: 50px;
      border: 1px solid var(--border);

      .tab_lable {
        line-height: normal;

        p:nth-child(1) {
          margin-top: 5px;
          font-family: PingFangSC, PingFang SC;
          font-weight: 600;
          font-size: 14px;
          color: var(--fontColorTitle);
        }

        p:nth-child(2) {
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 14px;
          color: var(--fontColorRegular);
        }
      }
    }

    .binding_button {
      width: 100%;
      height: 50px;
      border-left: 1px solid var(--border);
      border-right: 1px solid var(--border);
      line-height: 50px;
      text-align: right;
      padding: 0 20px;
    }
  }


.binding_button {
  .el-button--danger.is-plain {
    width: 80px;
    height: 24px;
  }

  .el-button--primary.is-plain {
    width: 80px;
    height: 24px;
  }
}

.tablebtn.el-button--danger.is-plain {
  width: 60px;
  height: 24px;
}

.tablebtn.el-button--primary.is-plain {
  width: 60px;
  height: 24px;
}

::v-deep .el-alert--warning.is-light {
  background-color: var(--themeColorAlpha10Per);
  color: var(--fontColorRegular);
  margin-bottom: 10px;
}

::v-deep .el-alert__icon {
  color: var(--themeColor);
}

::v-deep .el-alert__closebtn {
  font-size: 14px;
}
::v-deep .unit-suffix{
  line-height: 40px;
}
::v-deep .el-button--danger.is-plain:focus,.el-button--danger.is-plain:hover {
  background: rgba(217, 43, 56, 0.1) !important;
  color: #F56C6C !important;
}
::v-deep .el-button--primary.is-plain{
  background: var(--themeColorAlpha10Per) !important;
}
</style>
