<template>
  <warrpLetTree>
    <template slot="left">
      <el-tabs v-model="activeTab" class="tab-wrapper">
        <el-tab-pane name="first" :disabled="true">
          <template slot="label">
            <svg-icon icon-class="tree1" :class-name="activeTab=='first'?'asset-icon isactive':'asset-icon'"/>
            <span>按区域</span></template>
        </el-tab-pane>
        <el-tab-pane name="second">
          <template slot="label">
            <svg-icon icon-class="allIcon" :class-name="activeTab=='second'?'asset-icon isactive':'asset-icon'"/>
            <span>按类别</span></template>

        </el-tab-pane>
      </el-tabs>
      <equipment-type-tree
          @onTypeChange="changeActiveType"
          :large-types="breakerGroup"
          :active-type="activeType"
          class="equipment-type-list"
      />
    </template>
    <template slot="right">
      <div class="centerBox">
        <EquipmentTopOperation
            @onCreateClicked="openCreateModal"
            @onSearch="search"
            :active-type="activeType"
            :cabinet-types="voltageType"
            :sensor-types="sensorTypes"
            show-batch-import
        />
        <equipment-table
            :breaker-group="activeType"
            :equipments="breakerPageList"
            :index="(pageNo - 1) * pageSize"
            ref="equipmentTable"
            class="equipment-table-container"
            @deleteBreaker="deleteBreaker"
            @editeBreaker="openEditeModal"
            @setParam="showSettingParamModal"
            @sortChange="handleSortChange"
        />
        <el-pagination
            :current-page="pageNo"
            :page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            :total="total"
            background
            layout="total,sizes,prev, pager, next, jumper"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
        ></el-pagination>
        <div ref="rightContainer" class="right-container">

          <breaker-modal
              @onCancel="closeBreakerModal"
              v-if="isModalVisible"
              :breaker="formData"
              :title="modalType.title"
              :selector-data="selectorData"
              :large-groups="largeGroups"
              @submitSuccess="handleModalConfirm"
          />

        </div>
      </div>
    </template>


  </warrpLetTree>
</template>

<script>
import api from "api"
import {TabPane, Tabs} from "element-ui"
import http from "http"
import {mapGetters} from "vuex"
import EquipmentTopOperation from "../common/equipment/equipmentTopOperation"
import EquipmentTypeTree from "../common/equipment/equipmentTypeTree"
import EquipmentTable from "./components/equipmentTable"
import BreakerModal from "./components/breakerModal"
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import equipmentJs from "./equipmentJs/equipmentJs"

export const MODAL_TYPE = {
  ADD: {
    action: "新增",
    title: "新增设备"
  },
  EDITE: {
    action: "修改",
    title: "修改设备"
  }
}

export default {
  mixins: [equipmentJs],
  name: "equipment",
  components: {
    EquipmentTable,
    EquipmentTypeTree,
    EquipmentTopOperation,
    BreakerModal,
    warrpLetTree,
    elTabs: Tabs,
    elTabPane: TabPane
  },
  data() {
    return {
      activeType: "",
      breakerGroup: [],
      pageNo: 1,
      pageSize: 10,
      total: 0,
      filters: {},
      breakerPageList: [],
      breakerCode: "",
      formData: {},
      voltageType: {},
      sensorTypes: [],
      activeTab: "second",
      sort: {}
    }
  },
  mounted() {
    this.loadOptions()
    this.loadData()
  },
  methods: {
    loadOptions() {
      http(api.breakerLargeTypeMap).then((res) => {
        this.voltageType = res || {}
      })
    },
    handleSortChange(prop, order) {
      this.sort = {
        createTimeSort: prop === "createdTime" ? order : null,
        updateTimeSort: prop === "updatedTime" ? order : null
      }
      this.getBreakerPageList()
    },
    changeActiveType(type) {
      this.activeType = type
      this.filters = {}
      this.pageNo = 1
      this.getBreakerPageList()
    },
    loadData() {
      http(api.getBreakerLargeTypeNum, {
        projectId: this.getStationCode
      }).then((res) => {
        this.breakerGroup = res
        this.activeType = this.activeType || res[0].breakerGroup
        this.getBreakerPageList()
      })
    },
    getBreakerPageList() {
      const params = {
        ...this.filters,
        breakerLargeGroup: this.activeType,
        pageNum: this.pageNo,
        pageSize: this.pageSize,
        projectId: this.getStationCode,
        ...this.sort
      }
      http(api.getBreakerManagePageList, params).then((res) => {
        this.$nextTick(() => {
          this.breakerPageList = res.records
          this.total = res.total
        })

      }).catch(() => this.breakerPageList = [])
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.pageNo = 1
      this.getBreakerPageList()
    },
    handleCurrentChange(newPage) {
      this.pageNo = newPage
      this.getBreakerPageList()
    },
    search(filters) {
      this.filters = filters
      this.pageNo = 1
      this.getBreakerPageList()
    },
    setParam(msg) {
      this.loadData()
      this.alertSuccess(msg)
    },
    openCreateModal() {
      this.openBreakerModal(
        {breakerLargeGroup: this.activeType === "QB" ? "" : this.activeType},
        MODAL_TYPE.ADD
      )
    },
    handleModalConfirm() {
      this.closeBreakerModal()
      this.loadData()
    },
    showSettingParamModal(breaker) {
      this.$router.push({path: "/equipment-equipmentDetails", query: {breakerCode: breaker.breakerCode}})
    },
    deleteBreaker({breakerCode}) {
      http(api.deleteBreaker, {breakerCode}).then(() => {
        this.alertSuccess("删除")
        this.loadData()
      })
    }

  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  }
}
</script>

<style lang="less" scoped>
.centerBox {
  background: var(--background1stLvContainer);
  border-radius: 8px;
  height: 100%;
  padding: 16px;
  width: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--border);
}

.asset-icon {
  color: var(--fontColorSecondary);
  height: 14px;
  width: 14px;
  margin-right: 5px;
  //vertical-align: baseline;
  &.isactive {
    color: var(--fontColorTitle)
  }
}

.tab-wrapper {
  width: 100%;

  /deep/ .el-tabs__nav {
    width: 100%;
  }

  color: var(--fontColorSecondary);
}

/deep/ .el-tabs .el-tabs__item {
  padding: 0 40px !important;
  width: 150px !important;
  text-align: center;
  line-height: 20px;
  height: 20px;
  margin: 10px 0 15px 0;
  border-right: 1px solid var(--border);
  display: inline-flex;
  align-items: center;

  &.is-top:last-child {
    border-right: none;
  }

  &.is-active {
    color: var(--fontColorTitle) !important;
    font-weight: normal !important;
  }
}

/deep/ .el-tabs__active-bar {
  height: 3px !important;
}
</style>
