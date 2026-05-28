<template>
  <iw-modal :visible="visible" title="新增节点" @close="handleClose" width="720px">
    <el-form label-width="70px" class="new-node-form">
      <el-form-item label="节点类型">
        <el-radio-group v-model="nodeType">
          <el-radio v-for="option in options" :key="option.domainCategory" :label="option.domainCategory">
            <svg-icon v-if="option.icon" :icon-class="option.icon" class-name="type-icon"/>
            <el-tooltip class="item" effect="dark" :content="option.domainCategoryName" placement="top-start">
              <span class="typeName"> {{ option.domainCategoryName }}</span>
            </el-tooltip>
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="数量" v-if="!isEquipment">
        <iw-input-number v-model="count" :step="1" size="small" :min="1" :max="100"/>
      </el-form-item>
      <new-equipment-node-panel v-if="isEquipment && visible" ref="eqPanel" :current-node="currentNode"/>
    </el-form>
    <template slot="footer">
      <el-button type="info" @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm" :loading="isLoading">确认</el-button>
    </template>
  </iw-modal>
</template>

<script>
import IwModal from "../../../components/iw/iwModal"
import IwInputNumber from "../../../components/iw/iwInputNumber"
import {DOMAIN_CATEGORY} from "../../../utils/constants"
import NewEquipmentNodePanel from "./newEquipmentNodePanel"
import {find, get, map} from "lodash"
import {getDomainIcon} from "../../../utils/domain"
import api from "api"
import http from "http"
import {Tooltip} from "element-ui"
import {isBreaker, isLoop, isXsx} from "utils/breakers"

export default {
  name: "newNodeModal",
  components: {
    IwModal,
    IwInputNumber,
    NewEquipmentNodePanel,
    elTooltip: Tooltip
  },
  props: {
    visible: Boolean,
    currentNode: {},
    currentNodeDom: {}
  },
  data() {
    return {
      count: 1,
      nodeType: DOMAIN_CATEGORY.BUILDING.category,
      isLoading: false,
      categories: []
    }
  },
  computed: {
    isEquipment() {
      return this.nodeType === DOMAIN_CATEGORY.EQUIPMENT.category
    },
    options() {
      return map(this.categories, category => ({...category, icon: getDomainIcon(category.domainCategory)}))
    },
    // 小三箱父节点
    parentXsx() {
      if (isXsx(this.currentNode?.domainType)) {
        return this.currentNode
      } else if (isLoop(this.currentNode?.domainType) && isXsx(this.currentNodeDom?.parent?.data?.domainType)) {
        return this.currentNodeDom.parent.data
      }
      return undefined
    }
  },
  methods: {
    handleConfirm() {
      if (this.isEquipment) {
        this.handleAddNewEquipmentNode()
      } else {
        this.handleAddNewNode()
      }
    },
    handleAddNewEquipmentNode() {
      this.isLoading = true
      const breakerList = this.$refs.eqPanel.checkedEquipments.map(equipment => (
        {...equipment, parentCombineCode: isBreaker(equipment?.domainType) ? this.parentXsx?.domainCode : undefined}
      ))
      if (breakerList?.length) {
        http(api.batchAddEquipmentNode, {domainCode: this.currentNode.domainCode, breakerList})
          .then(newNodes => {
            this.$emit("confirm", newNodes)
            this.$message({
              type: "success",
              message: "新增设备成功"
            })
          }).finally(() => this.isLoading = false)
      } else {
        if (!this.$refs.eqPanel?.visibleEquipments?.length) {
          this.$message.error("无空闲设备，可前往设备管理添加设备")
        } else {
          this.$message.error("请选择设备")
        }
        this.isLoading = false
      }
    },
    handleAddNewNode() {
      this.isLoading = true
      const {domainCategory, domainCategoryName} = find(this.options, ["domainCategory", this.nodeType]) || {}
      if (domainCategory) {
        http(api.batchAddNewNode, {
          domainCode: this.currentNode.domainCode,
          domainType: domainCategory,
          nodeName: domainCategoryName,
          number: this.count
        }).then((newNodes) => {
          this.$emit("confirm", newNodes)
          this.$message({
            type: "success",
            message: "新增节点成功"
          })
        }).finally(() => this.isLoading = false)
      } else {
        this.$message.error("请选择节点类型")
        this.isLoading = false
      }
    },
    handleCancel() {
      this.handleClose()
    },
    handleClose() {
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    loadCategories() {
      if (this.currentNode?.domainType) {
        http(api.newNodeCategories, {domainType: this.currentNode.domainType})
          .then(res => {
            this.categories = res || []
            this.nodeType = get(this.categories, "[0].domainCategory")
          })
          .catch(() => this.categories = [])
      } else {
        this.categories = []
      }
    }
  },
  watch: {
    visible() {
      this.count = 1
      this.nodeType = get(this.categories, "[0].domainCategory")
      if (this.visible) {
        this.loadCategories()
      } else {
        this.categories = []
      }
    }
  }
}
</script>

<style scoped lang="less">
.new-node-form {
  /deep/ .el-radio {
    display: inline-flex;
    align-items: center;

    .el-radio__label {
      display: inline-flex;
      align-items: center;
    }
  }

  .type-icon {
    width: 16px;
    height: 16px;
    margin-right: 2px;
  }

  .el-form-item:last-of-type {
    margin: 0;
  }

  /deep/ .el-form-item__content {
    padding-left: 10px;
  }
}

/deep/ .el-radio {
  line-height: 30px;
  width: 25%;
  display: flex;
  margin-right: 0;
  .el-radio__label {
    flex: auto;
    overflow: hidden;
  }
  .typeName {
    width: 90%;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }
}
/deep/.el-radio-group{
width: 100%;
}
</style>
