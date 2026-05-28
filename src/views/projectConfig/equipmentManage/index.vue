<template>
  <warrpLetTree>
    <template slot="left">
      <!-- <el-tabs v-model="activeTab" class="tab-wrapper">
        <el-tab-pane name="first">
          <template slot="label">
            <svg-icon icon-class="tree1" :class-name="activeTab == 'first' ? 'asset-icon isactive' : 'asset-icon'"/>
            <span>按区域</span>
          </template>
        </el-tab-pane>
        <el-tab-pane name="second">
          <template slot="label">
            <svg-icon icon-class="allIcon" :class-name="activeTab == 'second' ? 'asset-icon isactive' : 'asset-icon'"/>
            <span>按类别</span>
          </template>
        </el-tab-pane>
      </el-tabs> -->
      <lazyTree v-if="activeTab == 'first'" @clickNode="clickNode"/>
      <equipment-type-tree v-else class="equipment-type-list" :large-types="breakerGroup" :active-type="activeType"
        @onTypeChange="changeActiveType"/>
    </template>
    <template slot="right">
      <div class="centerBox">
        <EquipmentTopOperation @onCreateClicked="onCreateClicked" @onSearch="search" show-batch-import
          :active-type="activeType" :cabinet-types="voltageType" :sensor-types="sensorTypes" :nodeData="nodeData"/>
        <equipment-table class="equipment-table-container" ref="equipmentTable"
          :breaker-group="activeType" :equipments="breakerPageList" :index="(pageNo - 1) * pageSize"
          @deleteBreaker="deleteBreaker" @openEditeModal="openEditeModal" @sortChange="handleSortChange"
          @openCardNumberModal="openCardNumberModal"/>
        <el-pagination background layout="total,sizes,prev, pager, next, jumper"
          :current-page="pageNo" :page-size="pageSize" :page-sizes="[10, 20, 50]" :total="total"
          @current-change="handleCurrentChange" @size-change="handleSizeChange"/>
        <iwDrawer :visible="isModalVisible" :title="modalType.title" @close="closeBreakerModal" :size="'40%'">
          <breaker-modal v-if="isModalVisible" ref="breakerModal" :breaker="formData" :nodeData="nodeData" 
            :title="modalType.title" @submitSuccess="handleModalConfirm" @onCancel="closeBreakerModal"/>
        </iwDrawer>
        <cardNumber ref="cardNumber" :cardNumberVisible="cardNumberVisible" :cardFormData="cardFormData"  
          @submitCardSuccess="submitCardSuccess" @onCancel="closeCardNumberModal"/>
      </div>
    </template>
  </warrpLetTree>
</template>

<script>
import http from "http"
import api from "api"
import {mapGetters} from "vuex"
// import {TabPane, Tabs} from "element-ui"
import warrpLetTree from "components/warrpTemp/warrpLetTree.vue"
import EquipmentTypeTree from "./components/equipmentTypeTree.vue"
import EquipmentTopOperation from "./components/equipmentTopOperation.vue"
import EquipmentTable from "./components/equipmentTable.vue"
import BreakerModal from "./components/breakerModal"
import cardNumber from "./components/cardNumber.vue"
import lazyTree from "./components/lazyTree.vue"
import iwDrawer from "components/iw/iwDrawer"
export const MODAL_TYPE = {
  ADD: {
    action: "新增",
    title: "新增设备"
  },
  EDITE: {
    action: "修改",
    title: "编辑设备"
  }
}
export default {
  name: "equipment",
  components: {
    // elTabs: Tabs,
    // elTabPane: TabPane,
    iwDrawer,
    warrpLetTree,
    lazyTree,
    EquipmentTypeTree,
    EquipmentTopOperation,
    EquipmentTable,
    BreakerModal,
    cardNumber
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
      cardFormData: {},
      voltageType: {},
      sensorTypes: [],
      activeTab: "first",
      sortingFields: [
        {
          field: "createdTime",
          order: "desc"
        }
      ],
      isModalVisible: false,
      cardNumberVisible: false,
      modalType: MODAL_TYPE.ADD,
      nodeData: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"])
  },
  mounted() {
    // this.getBreakerPageList()
  },
  methods: {
    openEditeModal(breaker) {
      this.openBreakerModal(breaker, MODAL_TYPE.EDITE)
    },
    openBreakerModal(breaker, modalType) {
      this.formData = breaker
      this.modalType = modalType
      this.isModalVisible = true
    },
    closeBreakerModal() {
      this.isModalVisible = false
    },
    openCardNumberModal(val) {
      this.cardFormData = val
      this.cardNumberVisible = true
    },
    closeCardNumberModal() {
      this.cardNumberVisible = false
    },
    alertSuccess(msg) {
      this.$message({
        type: "success",
        message: msg + "成功"
      })
    },
    handleSortChange(prop, order) {
      this.sortingFields[0] = {
        field: prop,
        order: order == "ascending" ? "asc" : "desc"
      }
      this.getBreakerPageList()
    },
    changeActiveType(type) {
      this.activeType = type
      this.filters = {}
      this.pageNo = 1
      this.getBreakerPageList()
    },
    getBreakerPageList() {
      const params = {
        projectId: this.getStationCode,
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        cascadeCode: this.nodeData.domainCode,
        sortingFields: this.sortingFields,
        ...this.filters
      }
      http(api.equipmentManageList, params)
        .then((res) => {
          this.breakerPageList = res.records
          this.total = res.total
        })
        .catch(() => (this.breakerPageList = []))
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
    onCreateClicked() {
      this.openBreakerModal({}, MODAL_TYPE.ADD)
    },
    handleModalConfirm() {
      this.closeBreakerModal()
      this.getBreakerPageList()
    },
    submitCardSuccess() {
      this.closeCardNumberModal()
      this.getBreakerPageList()
    },
    deleteBreaker({breakerCode}) {
      http(api.deleteEquipmentManage, {breakerCode}).then(() => {
        this.alertSuccess("删除")
        this.getBreakerPageList()
      })
    },
    clickNode(node) {
      this.nodeData = node
      this.filters = {}
      this.pageNo = 1
      this.getBreakerPageList()
    }
  }
}
</script>

<style lang="less" scoped>
.centerBox {
  background: var(--background1stLvContainer);
  border-radius: 24px;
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
  &.isactive {
    color: var(--fontColorTitle);
  }
}

.tab-wrapper {
  width: 100%;

  ::v-deep .el-tabs__nav {
    width: 100%;
  }

  color: var(--fontColorSecondary);
}

::v-deep .el-tabs .el-tabs__item {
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

::v-deep .el-tabs__active-bar {
  height: 3px !important;
}

/deep/.iw-collapse {
  width: 304px;
  border-radius: 24px;
}
::v-deep .iw-drawer-body{
  padding-bottom: 100px;
}
</style>
