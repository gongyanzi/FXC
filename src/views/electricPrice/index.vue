<template>
  <div class="energy-price-set">
    <div v-if="energytypeList?.length > 0" class="table-content">
      <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="item in energytypeList" :key="item.value" :label="item.name + '费'"
          :name="item.value"></el-tab-pane>
      </el-tabs>
      <div class="table-list" v-if="activeName == 'electric'">
        <div class="group-wrapper">
          <div class="sub_title">
            <div class="sub_title_top">
              <p class="title_p1">
                <span class="t1">{{ activeName == 'electric' ? '电费' : '水费' }}</span>
                <i class="el-icon-warning"></i>
                <span class="t2">设置电价前，请确保城市无误</span>
              </p>
              <div class="title_p2">
                <p class="address">
                  <span class="address_text">用电地址：</span>
                  <span class="address_value">{{ electricityAddress }}</span>
                </p>
                <p class="eletype">
                  <span class="eletype_text">电压等级：</span>
                  <span class="eletype_value">{{this.voltageLevelObj.paramValue || '--'}}kV</span>
                  <span class="edit" @click="openVoltageLevel">编辑</span>
                </p>
                <p class="eletype">
                  <span class="eletype_text">电费类型：</span>
                  <span class="eletype_value" v-for="(item,index) in electricityTypeList" :key="index">{{item}}</span>
                  <span class="edit" @click="updateElectric">编辑</span>
                </p>
              </div>
            </div>
            <div class="sub_title_bot"></div>
          </div>
          <el-date-picker class="searchInput" v-model="searchObj.time" type="monthrange" range-separator="至"
            value-format="yyyy-MM" start-placeholder="开始时间" end-placeholder="结束时间" >
          </el-date-picker>
          <el-button type="primary" icon="el-icon-plus" @click="handleAddClick">添加计费方案</el-button>
        </div>
      </div>
      <div class="list-container" v-if="activeName == 'electric'">
        <el-table class="fixed-height" :data="tableData" height="200">
          <el-table-column :index="(index) => (pageObj.pageNum - 1) * pageObj.pageSize + index + 1" label="序号"
            type="index" width="100"></el-table-column>
          <el-table-column label="计费周期">
            <template slot-scope="scope">
              <div v-if="scope.row.permanentFlag == 1">永久</div>
              <div v-else>
                {{ scope.row.startTimeStr.replace("-", "/") }} -
                {{ scope.row.endTimeStr.replace("-", "/") }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="userTypeName" label="用户类型" width="180px"></el-table-column>
          <el-table-column>
            <template slot="header" >
              <div class="headerCenter">电度电费</div>
            </template>
            <el-table-column label="计费标准">
              <template slot-scope="scope">
                {{ billingBasis[scope.row.degreeFreightBasis] }}
              </template>
            </el-table-column>
            <el-table-column label="计费模式">
              <template slot-scope="scope">
                {{ billingMode[scope.row.degreeBillingMode] }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="基本电费">
            <el-table-column label="计费模式" width="260" show-overflow-tooltip>
              <template slot-scope="scope">
                <p v-if="scope.row.demandBillingMode == null && scope.row.byqTotalCapacity == null">
                  {{ basicBillingMode[scope.row.demandBillingMode] }}
                </p>
                <p v-if="scope.row.demandBillingMode == 0 && scope.row.byqTotalCapacity == null">
                  {{ basicBillingMode[scope.row.demandBillingMode] }}
                  <span  style="color: var(--themeColor)">（总容量：未配置）</span>
                </p>
                <p v-if="scope.row.demandBillingMode == 0 && scope.row.byqTotalCapacity != null">
                  {{ basicBillingMode[scope.row.demandBillingMode] }}
                  <span style="color: var(--themeColor)">（总容量：{{scope.row.byqTotalCapacity}}kVA）</span>
                </p>
                <p v-if="scope.row.demandBillingMode == 1 && scope.row.demandCapacityValue != null">
                  {{ basicBillingMode[scope.row.demandBillingMode] }}
                  <span style="color: var(--themeColor)">（申报需量：{{scope.row.demandCapacityValue}}kW）</span>
                </p>
                <p v-if="scope.row.demandBillingMode == 2">
                  {{ basicBillingMode[scope.row.demandBillingMode] }}
                </p>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column label="力调电费" prop="forceAdjustment">依据供电标准收费</el-table-column>
          <el-table-column label="操作" width="300">
            <div class="operation-col" slot-scope="scope">
              <el-button class="operation" size="medium" type="text" @click="handleUpdate(scope.row)">计费方案</el-button>
              <el-button v-if="scope.row.demandBillingMode!= null" class="operation" size="medium" type="text" 
                @click="handleconfig(scope.row)">配置变压器容量</el-button>
              <el-button class="operation" size="medium" type="text" @click="handleCopy(scope.row)">复制</el-button>
              <el-button class="operation" size="medium" type="text" @click="handleDelete(scope.row)">
                <img :src="$loadImg('/icon/delete.svg')" class="btn-icon" />
              </el-button>
            </div>
          </el-table-column>
        </el-table>
        <el-pagination background :current-page="pageObj.pageNum" :page-size="pageObj.pageSize"
          :page-sizes="[10, 20, 50]" :total="total" layout="total,sizes,prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </div>
      <div class="nodata" v-if="activeName == 'water'">暂无数据</div>
    </div>
    <div class="nodata2" v-else>暂无数据</div>
    <electric-price-drawer :visible.sync="visibleElectric" :title="title" @handleDialog="handleDialog"
      :electricityTypeList="electricityTypeList" :editFrom="editFrom" :voltageLevelObj="voltageLevelObj"
      @degreeBasisRadio="degreeBasisRadio"/>
    <feedPriceModal :visible.sync="visibleFeed" :electricityTypeList="electricityTypeList" 
    @updateElecticType="updateElecticType" />
    <voltageLevel :visible.sync="visibleVoltage" :voltageLevelObj="voltageLevelObj" 
    @updateVoltageLevel="updateVoltageLevel" />
    <modalTable :visible.sync="visibleConfig" :title="title" @handleConfigDialog="handleConfigDialog"
      :electricityTypeList="electricityTypeList" :editFrom="editFrom" :voltageLevelObj="voltageLevelObj"
      @degreeBasisRadio="degreeBasisRadio"/>
  </div>
</template>

<script>
import {
  DatePicker,
  Pagination,
  Table,
  TableColumn,
  TabPane,
  Tabs
} from "element-ui"
import http from "http"
import api from "api"
import {map} from "lodash"
import {mapGetters} from "vuex"
import electricPriceDrawer from "./components/electricPriceDrawer.vue"
import feedPriceModal from "./components/feedPriceModal.vue"
import voltageLevel from "./components/voltageLevel.vue"
import modalTable from "./components/modalTable.vue"
export default {
  name: "energyPrice",
  components: {
    elDatePicker: DatePicker,
    elTable: Table,
    elTableColumn: TableColumn,
    elPagination: Pagination,
    elTabs: Tabs,
    elTabPane: TabPane,
    electricPriceDrawer,
    voltageLevel,
    feedPriceModal,
    modalTable
  },
  data() {
    return {
      activeName: "",
      energytypeList: [],
      electricityAddress: "",
      electricityTypeList: [],
      voltageLevelObj: {},
      searchObj: {
        time: []
      },
      pageObj: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableData: [],
      title: "",
      visibleElectric: false,
      visibleConfig: false,
      visibleFeed: false,
      visibleVoltage: false,
      degreeBasisValue: null,
      editFrom: {},
      billingBasis: {
        0: "用电量",
        1: "电压等级"
      },
      billingMode: {
        0: "统一电价",
        1: "阶梯电价"
      },
      basicBillingMode: {
        0: "变压器容量",
        1: "合同最大需量",
        2: "实际最大需量"
      }
    }
  },
  watch: {
    searchObj: {
      deep: true,
      handler() {
        this.load()
      }
    }
  },
  mounted() {
    this.tabsEnergyType() //获取tabs
    this.getElectricityAddress() //获取用电地址
    this.getElectricityType() //获取用电类型
    this.getVoltageLevel() //获取电压等级
    this.pricePageBy()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  methods: {
    load() {
      this.pageObj.pageSize = 10
      this.pageObj.pageNum = 1
      this.pricePageBy()
    },
    updateElectric() {
      this.visibleFeed = true
    },
    openVoltageLevel(){
      this.visibleVoltage = true
    },
    updateElecticType() {
      this.visibleFeed = false
      this.getElectricityType()
    },
    updateVoltageLevel() {
      this.visibleVoltage = false
      this.getVoltageLevel()
    },
    tabsEnergyType() {
      http(api.queryEnergyTypeList, {projectId: this.getStationCode}).then(res => {
        this.energytypeList = map(res, (item) => {
          return {
            value: item.energyType,
            name: item.energyName,
            energyId: item.energyId
          }
        })
        if (this.energytypeList?.length > 0) {
          this.activeName = this.energytypeList[0].value
        }
      })
    },
    getElectricityAddress() {
      http(api.getElectricityAddress, {projectId: this.getStationCode}).then(res => {
        this.electricityAddress = res.provinceName + res.cityName + res.countyName
      })
    },
    getElectricityType() {
      this.electricityTypeList = []
      http(api.getElectricType, {projectId: this.getStationCode}).then(res => {
        if (res?.length == 0) {
          this.electricityTypeList.push("电度电费")
        }else{
          res.forEach(item=>{
            this.electricityTypeList.push(item.name)
          })
        }
      })
    },
    getVoltageLevel() {
      http(api.getParamByProjectId, {projectId: this.getStationCode}).then(res => {
        if (typeof res == "string") {
          this.voltageLevelObj = {}
        }else{
          this.voltageLevelObj = res
        }
        
      })
    },
    handleClick({name}) {
      this.activeName = name
      this.pricePageBy()
    },
    pricePageBy() {
      let obj = {
        projectId: this.getStationCode,
        // projectId: "464116660949061",
        // type: this.activeName,
        ...this.pageObj,
        startDate: this.searchObj.time ? this.searchObj.time[0] : "",
        endDate: this.searchObj.time ? this.searchObj.time[1] : ""
      }
      http(api.getElectricList, obj).then((res) => {
        this.tableData = res?.list || []
        this.total = res?.total
      })
    },
    handleCurrentChange(current) {
      this.pageObj.pageNum = current
      this.pricePageBy()
    },
    handleSizeChange(pageSize) {
      this.pageObj.pageSize = pageSize
      this.pageObj.pageNum = 1
      this.pricePageBy()
    },
    handleAddClick() {
      this.title = "添加计费方案"
      this.editFrom = {
        time: [],
        bindList: [],
        degreeFreightBasis: 0,
        degreeBillingMode: 0,
        demandBillingMode: 0
      }
      this.visibleElectric = true
    },
    handleUpdate(item) {
      this.title = "编辑计费方案"
      this.editFrom = item
      if (item.startTimeStr) {
        this.$set(this.editFrom, "time", [item.startTimeStr, item.endTimeStr])
      }else{
        this.$set(this.editFrom, "time", [])
      }
      if (item.bindList == null) {
        this.$set(this.editFrom, "bindList", [])
      }
      // if (item.demandBillingMode == null) {
      //   if (this.degreeBasisValue == 1) {
      //     this.$set(this.editFrom, "demandBillingMode", 0)
      //   }else{
      //     this.$set(this.editFrom, "demandBillingMode", "")
      //   }
      // }
      if (item.demandCapacityValue == null) {
        this.$set(this.editFrom, "demandCapacityValue", "")
      }
      this.visibleElectric = true
    },
    handleconfig(item) {
      this.title = "配置变压器容量"
      this.editFrom = item
      this.visibleConfig = true
    },
    handleCopy(item){
      this.title = "复制计费方案"
      this.editFrom = item
      if (item.startTimeStr) {
        this.$set(this.editFrom, "time", [item.startTimeStr, item.endTimeStr])
      }else{
        this.$set(this.editFrom, "time", [])
      }
      if (item.bindList == null) {
        this.$set(this.editFrom, "bindList", [])
      }
      this.visibleElectric = true
    },
    handleDelete(row) {
      this.$confirm("确定删除此计费方案?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        http(api.deleteElectricList, {id: row.id}).then(() => {
          this.$message.success("删除成功")
          this.pricePageBy()
        })
      })
    },
    handleDialog() {
      this.visibleElectric = false
      this.pricePageBy()
    },
    handleConfigDialog() {
      this.visibleConfig = false
      this.pricePageBy()
    },
    degreeBasisRadio(val){
      // 判断编辑时如果没有基本电费，再次选择按电压等级，要把计费标准默认选中
      this.degreeBasisValue = val
    }
  }
}
</script>

<style scoped lang="less">
.energy-price-set {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 16px;
  box-sizing: border-box;

  .tree-list {
    width: 340px;
    background: var(--background1stLvContainer);
    flex-shrink: 0;
    height: 100%;
    margin-right: 16px;
    border-radius: 8px;
    border: 1px solid var(--border);
  }

  .table-content {
    background: var(--background1stLvContainer);
    border: 1px solid var(--border);
    width: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 8px;
  }
}

.group-wrapper {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  flex-shrink: 0;
  width: 100%;

  .group-btn {
    cursor: pointer;
    border-radius: 8px;
    padding: 0 16px;
    height: 40px;
    line-height: 40px;
    font-size: 16px;
    color: var(--fontColorRegular);
    margin-right: 8px;
    border: 1px solid transparent;
    box-sizing: border-box;
    display: inline-block;

    &.active,
    &:hover {
      background: var(--themeColorAlpha10Per);
      border: 1px solid var(--themeColor);
    }

    &.active {
      color: var(--themeColor);
    }
  }

  .sub_title {
    .sub_title_top {
      .title_p1 {
        display: flex;
        align-items: center;

        .t1 {
          font-family: PingFangSC, PingFang SC;
          font-weight: 500;
          font-size: 24px;
          color: var(--fontColorTitle);
        }

        i {
          color: var(--warn);
          font-size: 18px;
          margin: 8px;
        }

        .t2 {
          font-family: PingFangSC, PingFang SC;
          font-weight: 400;
          font-size: 14px;
          color: var(--warn);
        }
      }

      .title_p2 {
        display: flex;
        align-items: center;
        margin-top: 5px;

        .address,
        .eletype {
          margin-right: 32px;

          .address_text,
          .eletype_text {
            color: var(--fontColorSecondary);
          }

          .address_value,
          .eletype_value {
            color: var(--fontColorTitle);
            margin-right: 10px;
          }

          .edit {
            color: var(--themeColor);
            cursor: pointer;
          }
        }
      }
    }
  }

  .searchInput {
    margin: 0 16px 0 auto;
  }
}

.table-list {
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
}

.list-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 16px 16px 16px;

  .fixed-height {
    margin-bottom: 16px;

    /deep/ .cell {
      line-height: unset;
    }
  }
}

.flexShow {
  display: flex;
  line-height: 14px;
  padding: 4px 0;

  >span {
    padding: 7px;
    margin-right: 8px;
    border-radius: 50%;
  }

  >div {
    padding: 7px 8px;
    border-radius: 5px;
  }
}

::v-deep .el-tabs .el-tabs__item {
  height: 50px !important;
  padding: 0 28px !important;
}

.priceWidth {
  min-width: 50px;
}

.operation-col {
  display: flex;
  align-items: center;
}

.itemBlock {
  display: inline-block;
}
.nodata{
  margin: 350px auto;
}
.nodata2{
  width: 100%;
  height: 100%;
  text-align: center;
  background: var(--background1stLvContainer);
  padding-top: 350px;
  font-size: 16px;
}
::v-deep .headerCenter {
  text-align: center !important;
}
</style>
