<template>
  <div class="energy-price-set">
    <div class="table-content">
      <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane
          :label="item.name + '费'"
          :name="item.value"
          v-for="item in energytypeList"
          :key="item.value"
        ></el-tab-pane>
      </el-tabs>
      <div class="table-list">
        <div class="group-wrapper">
          <span
            v-for="group in classificationList[activeName]"
            :key="group.key"
            @click="activeStage = group.key"
            :class="['group-btn', group.key === activeStage && 'active']"
          >
            {{ group.value }}
          </span>
          <el-date-picker
            class="searchInput"
            v-model="searchObj.time"
            type="monthrange"
            range-separator="至"
            value-format="yyyy-MM"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          >
          </el-date-picker>
          <el-button
            type="primary"
            v-if="showAdd"
            @click="handleAddClick"
            class="add-button"
          >
            <i class="el-icon-plus" />新增
          </el-button>
        </div>
      </div>
      <div class="list-container">
        <el-table class="fixed-height" v-if="activeStage === 'diandu_price'" :height="200" :data="data"
                  @sort-change="handleSortChange">
          <el-table-column label="序号" type="index" :index="(index) => (pageNum - 1) * pageSize + index + 1"
                           width="100"/>
          <el-table-column label="计费周期">
            <template slot-scope="{ row }">
              {{ row.cycleStartTime.replace("-", "/") }} -
              {{ row.cycleEndTime.replace("-", "/") }}
            </template>
          </el-table-column>
          <el-table-column label="计费模式" width="180px">
            <template slot-scope="{ row }">
              {{ priceModeType[row.billingMode] }}
            </template>
          </el-table-column>
          <el-table-column label="单价（元/kW·h）" min-width="210">
            <template slot-scope="{ row }">
              <span v-if="row.billingMode === 'unified_pricing'">
                {{row.priceDetail[0]?.price }}
              </span>
              <div v-else>
                <div class="flexShow" :key="index" v-for="(item, index) in row.priceDetail">
                  <span :style="cssVar(item.type)">{{ item.name[0] }}</span>
                  <span class="priceWidth">{{ item.price }}</span>
                  <div :style="cssVar(item.type)">
                    <span :key="i" v-for="(time, i) in item.time" class="itemBlock">
                      {{ time.startTime }}-{{ time.endTime }}
                      <span v-if="i + 1 !== item.time.length">,</span>
                    </span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="创建人" prop="createName" />
          <el-table-column label="创建时间" sortable prop="createdTime" width="180px" />
          <el-table-column label="更新人" prop="updateName" />
          <el-table-column label="更新时间" prop="updatedTime" width="180px" sortable/>
          <el-table-column label="操作">
            <div class="operation-col" slot-scope="{ row }">
              <el-button class="operation" size="medium" type="text" @click="handleUpdate(row)">编辑</el-button>
              <el-button class="operation" size="medium" type="text" @click="handleDelete(row)">
                <img :src="$loadImg('/icon/delete.svg')" class="btn-icon" />
              </el-button>
            </div>
          </el-table-column>
        </el-table>
        <feedPriceTable :data="data" v-else :activeStage="activeStage" @handleSortChange="handleSortChange"
                        :pageNum="pageNum" :pageSize="pageSize" @handleRefresh="handleRefresh"
                        @handleUpdate="handleUpdate" @handleDelete="handleDelete"/>
        <el-pagination background @current-change="handleCurrentChange" :current-page="pageNum"
                       :page-size="pageSize" :page-sizes="[10, 20, 50]"
                       :total="total" layout="total,sizes,prev, pager, next, jumper" @size-change="handleSizeChange"/>
      </div>
    </div>
    <electric-price-drawer :visible.sync="visible" :classification="activeStage" :type="activeName"
                           :areaObj="searchObj.areaObj" :editFrom="editFrom" @close="handleEditSuccess"/>
    <feedPriceModal :visible.sync="visibleFeed" :editFrom="editFrom" @close="handleEditSuccess"/>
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
import electricPriceDrawer from "./component/electricPriceDrawer.vue"
import feedPriceModal from "./component/feedPriceModal.vue"
import {mapGetters} from "vuex"
import feedPriceTable from "./component/feedPriceTable.vue"
import {map} from "lodash"

const classification = {
  electric: [
    {
      key: "diandu_price",
      value: "电度电费"
    },
    {
      key: "feed_price",
      value: "上网电费"
    }
    // {
    //   key: "",
    //   value: "基本电费"
    // }
  ]
}
const priceMode = {
  unified_pricing: "统一电价",
  tiered_pricing: "阶梯电价"
}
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
    feedPriceModal,
    feedPriceTable
  },
  data() {
    return {
      treeData: [],
      energytypeList: [],
      activeName: "",
      classificationList: classification,
      activeStage: "",
      data: [],
      searchObj: {
        areaObj: {},
        time: []
      },
      filters: {
        orderByColumn: "updatedTime",
        isAsc: "desc"
      },
      pageNum: 1,
      pageSize: 10,
      total: 0,
      visible: false,
      visibleFeed: false,
      priceModeType: priceMode,
      editFrom: {},
      colors: {
        1: ["#D92B38", "rgba(217, 43, 56, 0.1)"],
        2: ["rgba(242, 162, 48, 1)", "rgba(242, 162, 48, 0.1)"],
        3: ["rgba(0, 216, 195, 1)", "rgba(0, 216, 195, 0.1)"],
        4: ["rgba(0, 128, 255, 1)", "rgba(0, 128, 255, 0.1)"],
        5: ["rgba(68, 0, 204, 1)", "rgba(68, 0, 204, 0.1)"]
      },
      apiList: {
        diandu_price: "pricePageBy",
        feed_price: "priceFeedProjectIdPage"
      },
      deleteApiList: {
        diandu_price: "energyPriceDelete",
        feed_price: "priceFeedDeleteById"
      }
    }
  },
  mounted() {
    this.cardsEnergyType()
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    showAdd() {
      return (
        this.activeStage === "diandu_price" || this.activeStage === "feed_price"
      )
    }
  },
  methods: {
    handleSortChange({prop, order}) {
      // if (order) {
      //   this.sorts = [{column: prop, isAsc: order === "ascending"}]
      // } else {
      //   this.sorts = []
      // }
      if (order == "ascending") {
        this.filters.orderByColumn = prop
        this.filters.isAsc = "asc"
      } else {
        this.filters.orderByColumn = prop
        this.filters.isAsc = "desc"
      }
      this.load()
      // this[this.apiList[this.activeStage]]()
    },

    cssVar(type) {
      return {
        color: this.colors[type][0],
        background: this.colors[type][1]
      }
    },
    cardsEnergyType() {
      http(api.queryEnergyTypeList, {projectId: this.getStationCode}).then(
        (res) => {
          this.energytypeList = map(res, (item) => {
            return {
              value: item.energyType,
              name: item.energyName,
              energyId: item.energyId
            }
          })
          this.activeName = this.energytypeList[0].value
          this.activeStage = this.classificationList[this.activeName][0].key
        }
      )
    },
    init() {
      this.load()
    },
    load() {
      this.pageSize = 10
      this.pageNum = 1
      this[this.apiList[this.activeStage]]?.()
    },
    handleCurrentChange(current) {
      this.pageNum = current
      this[this.apiList[this.activeStage]]?.()
    },
    handleSizeChange(pageSize) {
      this.pageSize = pageSize
      this.pageNum = 1
      this[this.apiList[this.activeStage]]?.()
    },
    pricePageBy() {
      let obj = {
        projectId: this.getStationCode,
        // "classification": this.activeStage,
        cycleEndTime: this.searchObj.time ? this.searchObj.time[1] : "",
        cycleStartTime: this.searchObj.time ? this.searchObj.time[0] : "",
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        type: this.activeName,
        ...this.filters,
        orderByColumn: "updatedTime"
      }
      http(api.pricePageBy, obj).then((res) => {
        this.data = res?.records || []
        this.total = res?.total
      })
    },
    priceFeedProjectIdPage() {
      let obj = {
        projectId: this.getStationCode,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        endTime: this.searchObj.time ? this.searchObj.time[1] : "",
        startTime: this.searchObj.time ? this.searchObj.time[0] : "",
        ...this.filters,
        orderByColumn: "updateTime"
      }
      http(api.priceFeedProjectIdPage, obj)
        .then((res) => {
          this.data = res.records || []
          this.total = res?.total
        })
        .catch(() => {
          this.total = 0
          this.data = []
        })
    },
    handleClick() {
      if (this.classificationList[this.activeName]) {
        this.activeStage = this.classificationList[this.activeName][0].key
      } else {
        this.activeStage = ""
        this.data = []
      }
    },
    handleEditSuccess() {
      this.visible = false
      this.load()
    },
    handleAddClick() {
      if (this.activeStage === "diandu_price") {
        this.editFrom = {
          classification: this.activeStage,
          type: this.activeName,
          projectId: this.getStationCode
        }
        this.visible = true
      } else {
        this.editFrom = {
          projectId: this.getStationCode
        }
        this.visibleFeed = true
      }
    },
    handleRefresh(filter){
      this.filters.orderByColumn = filter.orderByColumn
      this.filters.isAsc = filter.isAsc
      this.load()
    },
    handleUpdate(item) {
      if (this.activeStage === "diandu_price") {
        this.editFrom = item
        this.$set(this.editFrom, "time", [
          item.cycleStartTime,
          item.cycleEndTime
        ])
        this.visible = true
      } else {
        this.editFrom = item
        this.$set(this.editFrom, "time", [item.startTime, item.endTime])
        this.visibleFeed = true
      }
    },
    handleDelete(row) {
      http(api[this.deleteApiList[this.activeStage]], {
        energyPriceId: row.energyPriceId
      }).then(() => {
        this.$message.success("删除成功")
        this.load()
      })
    }
  },
  watch: {
    searchObj: {
      deep: true,
      handler() {
        this.load()
      }
    },
    activeStage: {
      deep: true,
      handler() {
        if (this.activeStage) {
          this.load()
        } else {
          this.data = []
        }
      }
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
  margin-bottom: 16px;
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

  .searchInput {
    margin: 0 16px 0 auto;
  }

  .add-button {
    margin: 0 0 auto;

    .el-icon-plus {
      margin-right: 4px;
    }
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

  > span {
    padding: 7px;
    margin-right: 8px;
    border-radius: 50%;
  }

  > div {
    padding: 7px 8px;
    border-radius: 5px;
  }
}

/deep/ .el-tabs .el-tabs__item {
  height: 50px !important;
  padding: 0 28px !important;
}
.priceWidth {
  min-width: 50px;
}
.operation-col{
  display: flex;
  align-items: center;
}
.itemBlock{
  display: inline-block;
}
</style>
