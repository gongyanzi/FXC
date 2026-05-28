<template>
  <div class="new-equipment-node-panel">
    <div class="left-wrapper">
      <iw-input-with-select size="small" v-model="searchValue" :options="types" input-placeholder="请输入设备名称检索"
                            select-placeholder="请选择" clearable :max-length="30" :suffix-icon="null"
                            prefix-icon="el-icon-search"/>
      <div class="equipments scrollWarrp">
        <el-checkbox v-for="(eq, i) in visibleEquipments" :key="eq.breakerCode" v-model="visibleEquipments[i].checked"
                     @change="value => handleEqCheckChange(eq, value)">
          <svg-icon :icon-class="getBreakerIcon(eq.domainType)" class-name="breaker-icon"/>
          <span class="breaker-name">{{ eq.breakerName }}</span>
        </el-checkbox>
      </div>
      <div class="left-footer">
        <el-checkbox :indeterminate="isIndeterminate" :value="isVisibleAllChecked" @change="handleCheckAllChange">
          全选
        </el-checkbox>
        <span class="total">共 {{ visibleEquipments.length }} 项</span>
      </div>
    </div>
    <div class="right-wrapper">
      <div class="right-header">按住可实现拖拽排序</div>
      <div class="right-body scrollWarrp">
        <vue-draggable v-model="checkedEquipments">
          <div class="eq-item" v-for="eq in checkedEquipments" :key="eq.breakerCode">
            <svg-icon :icon-class="getBreakerIcon(eq.domainType)" class-name="breaker-icon"/>
            <span class="eq-name">{{ eq.breakerName }}</span>
            <i class="el-icon-close" @click="removeEq(eq)"/>
          </div>
        </vue-draggable>
      </div>
      <div class="right-footer">已选 {{ checkedEquipments.length }} 项</div>
    </div>
  </div>
</template>

<script>
import IwInputWithSelect from "../../../components/iw/iwInputWithSelect"
import {getDomainIcon} from "../../../utils/domain"
import {find, includes, trim, uniqBy} from "lodash"
import api from "api"
import http from "http"

export default {
  name: "newEquipmentNodePanel",
  components: {
    IwInputWithSelect
  },
  props: {
    currentNode: {}
  },
  data() {
    return {
      searchValue: {
        input: "",
        select: ""
      },
      isVisibleAllChecked: false,
      types: [],
      equipments: [],
      visibleEquipments: [],
      checkedEquipments: []
    }
  },
  mounted() {
    this.loadEquipments()
  },
  computed: {
    isIndeterminate() {
      return !!find(this.visibleEquipments, eq => !eq.checked) && !!find(this.visibleEquipments, eq => eq.checked)
    }
  },
  methods: {
    loadEquipments() {
      http(api.queryBatchAddEquipments, {domainCode: this.currentNode.domainCode})
        .then(res => this.equipments = res || [])
        .catch(() => this.equipments = [])
        .finally(() => {
          this.visibleEquipments = this.equipments
          this.groupBreakerTypes()
        })
    },
    groupBreakerTypes() {
      this.types = uniqBy(this.equipments.map(eq => ({value: eq.domainType, label: eq.domainTypeName})), "value")
    },
    removeEq(eq) {
      this.checkedEquipments = this.checkedEquipments.filter(item => item.breakerCode !== eq.breakerCode)
      const item = find(this.equipments, ["breakerCode", eq.breakerCode])
      this.$set(item, "checked", false)
    },
    updateVisibleEquipments() {
      this.visibleEquipments = this.equipments.filter(this.isVisible)
      // console.log("updateVisibleEquipments", this.visibleEquipments)
    },
    handleEqCheckChange(eq, value) {
      this.isVisibleAllChecked = !find(this.visibleEquipments, eq => !eq.checked)
      if (value) {
        this.checkedEquipments.push(eq)
      } else {
        this.checkedEquipments = this.checkedEquipments.filter(item => item.breakerCode !== eq.breakerCode)
      }
    },
    handleCheckAllChange(value) {
      this.isVisibleAllChecked = value
      this.visibleEquipments.forEach(eq => {
        if (this.isVisible(eq)) {
          this.$set(eq, "checked", this.isVisibleAllChecked)
        }
      })
      this.checkedEquipments = this.equipments.filter(eq => eq.checked)
    },
    getBreakerIcon(type) {
      return getDomainIcon(type)
    },
    isVisible(eq) {
      const searchValue = trim(this.searchValue.input)
      return (!this.searchValue.select || eq.domainType === this.searchValue.select)
          && (!searchValue || includes(eq.breakerName, searchValue))
    }
  },
  watch: {
    searchValue() {
      this.updateVisibleEquipments()
      this.isVisibleAllChecked = !find(this.visibleEquipments, eq => !eq.checked)
    },
    equipments() {
      this.checkedEquipments = this.equipments.filter(eq => eq.checked)
    }
  }
}
</script>

<style scoped lang="less">
.new-equipment-node-panel {
  height: 480px;
  display: flex;

  .left-wrapper, .right-wrapper {
    border-radius: 8px;
    border: 1px solid var(--border);
    flex: 1;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .left-wrapper {

    /deep/ .input-with-select {
      margin: 16px 16px 0;
      width: auto;

      & > .el-input__inner {
        padding-right: 24px;
      }
    }

    /deep/ .el-select {
      width: 87px;
    }

    /deep/ .el-checkbox__label {
      color: var(--fontColorTitle) !important;
    }

    .equipments {
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 16px;
      flex: 1;

      /deep/ .el-checkbox {
        display: flex;
        align-items: start;
        margin: 0 0 0 4px;

        .el-checkbox__input {
          margin-top: 1.5px;
        }

        &:not(:last-of-type) {
          margin-bottom: 16px;
        }

        .el-checkbox__label {
          display: inline-flex;
          align-items: start;
          overflow-x: hidden;

          .breaker-name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: initial;
          }
        }
      }
    }

    .left-footer {
      padding: 0 20px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      height: 38px;

      .total {
        font-size: 14px;
        font-weight: 500;
        color: var(--fontColorSecondary);
        line-height: 14px;
        margin-left: 24px;
      }
    }
  }

  .right-wrapper {
    margin-left: 16px;

    .right-header, .right-footer {
      padding: 0 16px;
      height: 38px;
      font-size: 14px;
      font-weight: 500;
      color: var(--fontColorSecondary);
      line-height: 14px;
      display: flex;
      align-items: center;
    }

    .right-footer {
      border-top: 1px solid var(--border);
    }

    .right-header {
      border-bottom: 1px solid var(--border);
    }

    .right-body {
      flex: 1;
      padding: 16px;
      overflow-y: auto;

      .eq-item {
        display: flex;
        align-items: start;
        color: var(--fontColorTitle);
        font-size: 14px;
        line-height: 20px;
        background: var(--background1stLvContainer);
        cursor: move;

        & + .eq-item {
          margin-top: 16px;
        }

        .eq-name {
          flex: 1;
        }

        .el-icon-close {
          cursor: pointer;
          color: var(--fontColorSecondary);
          margin-left: 4px;
          margin-top: 2px;

          &:hover {
            color: var(--themeColor);
          }
        }
      }
    }
  }
}

.breaker-icon {
  width: 16px;
  height: 19px;
  line-height: 19px;
  margin-right: 4px;
  flex-shrink: 0;
}

</style>
