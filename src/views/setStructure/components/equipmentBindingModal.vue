<template>
  <iw-modal :visible="visible" :title="title" @close="handleClose" width="1280px">
    <template v-if="visible">
      <el-form label-width="80px" inline>
        <el-form-item label="节点名称" required>
          <el-input :value="domain.domainName" disabled/>
        </el-form-item>
        <el-form-item label="节点类型" v-if="isRoom">
          <el-select v-model="roomType.domainType" placeholder="请选择" disabled>
            <el-option :label="roomType.domainTypeName" :value="roomType.domainType"/>
          </el-select>
        </el-form-item>
      </el-form>
      <p class="breaker-list-title">设备列表</p>
      <div class="two-lists-container">
        <modal-breaker-list :energy-types="energyTypes" :tree-data="treeData" class="breaker-list-container left"
                            :energy-type="energyType" :domain="domain" ref="unbindList"
                            @loadTwoBreakerList="loadBreakerList"
                            :api-map="apiMap" :query-type="queryType"/>
        <modal-breaker-list :energy-types="energyTypes" :tree-data="treeData" class="breaker-list-container right"
                            :domain="domain" is-bind ref="boundList" @loadTwoBreakerList="loadBreakerList"
                            :api-map="apiMap"
                            :energy-type="energyType" :query-type="queryType"/>
      </div>
    </template>
  </iw-modal>
</template>

<script>
import IwModal from "components/iw/iwModal.vue"
import ModalBreakerList from "./equipmentBindingList.vue"
import {isRoom} from "utils/breakers"
import {mapGetters} from "vuex"
import http from "http"
import api from "api"
import {EQUIPMENT_TYPE} from "utils/constants"

export default {
  name: "equipmentBindingModal",
  components: {
    IwModal,
    ModalBreakerList
  },
  props: {
    visible: Boolean,
    domain: {},
    energyTypes: Array,
    energyType: String,
    title: String,
    queryType: {},
    apiMap: {} // {queryBinds, queryUnbinds, bathBind, batchUnbind}
  },
  data() {
    return {
      domainTypes: [],
      domainType: "",
      treeData: [],
      hasOperated: false,
      roomType: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    isRoom() {
      return isRoom(this.domain.domainType)
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
      if (this.hasOperated) {
        this.$parent.handleOperateSuccess()
      }
    },
    loadTreeData() {
      const params = {projectId: this.getStationCode, domainType: EQUIPMENT_TYPE.DISTRIBUTION_CABINET.type}
      http(api.queryDomainTreeByDomainType, params)
        .then(res => this.treeData = res || [])
        .catch(() => this.treeData = [])
    },
    loadBreakerList() {
      this.$refs.boundList.loadFirstPage()
      this.$refs.unbindList.loadFirstPage()
      this.hasOperated = true
    },
    loadRoomType() {
      const {getStationCode: projectId, domain: {domainCode}} = this
      http(api.queryRoomDomainRoomType, {domainCode, projectId})
        .then(res => this.roomType = res || {})
    }
  },
  watch: {
    visible() {
      if (this.visible) {
        this.hasOperated = false
        if (this.isRoom) {
          this.loadRoomType()
        }
        this.loadTreeData()
      }
    }
  }
}
</script>

<style scoped lang="less">
/deep/ .el-dialog {
  margin-top: 10vh !important;

  .el-dialog__body {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}

/deep/ .el-form-item__content > div {
  width: 266px !important;
}

.breaker-list-title {
  font-size: 14px;
  font-weight: bold;
  color: var(--fontColorTitle);
  line-height: 14px;
  margin-bottom: 16px;
}

.two-lists-container {
  display: flex;
  justify-content: space-between;
  height: 538px;
  max-height: 100%;
  overflow: hidden;
  margin-bottom: 43px;

  .breaker-list-container {
    border-radius: 4px;
    border: 1px solid var(--border);
    width: calc(50% - 12px);
    flex-direction: column;
    overflow: hidden;
  }
  
}

</style>
