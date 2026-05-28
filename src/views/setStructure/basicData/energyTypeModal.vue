<template>
  <iw-modal :visible="visible" title="能源类型" @close="handleClose" width="640px">
    <el-form ref="form" :rules="rules" :model="detail" :key="visible">
      <el-form-item label="能源类型" prop="energyType">
        <el-select :disabled="isEdit" :value="detail.energyType" placeholder="请选择能源类型" value-key="energyId"
                   filterable @change="handleEnergyTypeChangeChange">
          <el-option v-for="type in energyTypes" :key="type.energyCode" :label="type.energyName" :value="type"/>
        </el-select>
      </el-form-item>
    </el-form>
    <p class="sub-types-title">能源分项</p>
    <div class="table-with-input">
      <el-table :data="detail.energySubList" class="fixed-height" :height="200" ref="table">

        <el-table-column width="80px">
          <div class="operation-col" slot-scope="{$index, row}">
            <el-button icon="el-icon-plus" type="primary" circle class="circle_btn"
                       @click="handleAdd($index)" style="margin: 0 !important;"></el-button>
            <el-button icon="el-icon-minus" type="info" circle class="circle_btn"
                       @click="handleDelete($index, row)" style="margin-left: 8px !important;"
                       :disabled="disableListRemove"/>
          </div>
        </el-table-column>
        <el-table-column label="负载类别">
          <el-select v-model="row.energyFirstId"
                     slot-scope="{row, $index}" size="small" filterable allow-create :key="$index + row.energyFirstId"
                     :class="{error: isErrorGroup(row.energyFirstId)}"
                     @change="newId => handleSubGroupChange($index, newId)" v-limitLenth="30">
            <el-option v-for="item in energySubGroups" :key="item.energyFirstId" :label="item.energyFirstName"
                       :value="item.energyFirstId"
                       :disabled="item.checked && item.energyFirstId !== row.energyFirstId">
              <span class="group-option">{{ item.energyFirstName }}
                <i class="el-icon-remove-outline" @click.stop="handleDeleteGroupOption(item)"/>
              </span>
            </el-option>
          </el-select>
        </el-table-column>

        <el-table-column label="负载类型">
          <template slot-scope="scope">
            <div>
              <el-input v-for="(item, index) in scope.row.energySubNameList" :key="index" size="small" maxlength="30"
                        v-model="scope.row.energySubNameList[index].energySubName" class="sub-type-input"
                        :class="{error: isErrorSubType(item)}" :placeholder="item?.placeholder || '请输入'"/>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="80px" style="display: flex; flex-direction: column;">
          <template slot-scope="scope">
            <div>
              <div class="operation-col" v-for="(item, index) in scope.row.energySubNameList" :key="index">
                <i class="el-icon-plus" @click="addLoadType(index, scope.row)"></i>
                <el-tooltip content="删除" effect="dark" placement="top">
                  <el-button class="operation" size="medium" type="text"
                             @click="handleSubTypeDelete(index, item, scope.row)" :disabled="disableListRemove">
                    <img :src="$loadImg('/icon/delete.svg')" class="btn-icon"/>
                  </el-button>
                </el-tooltip>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template slot="footer">
      <el-button type="info" @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="isSaving">保存</el-button>
    </template>
  </iw-modal>
</template>

<script>
import IwModal from "../../../components/iw/iwModal"
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {find, findIndex, findLastIndex, groupBy, includes, map} from "lodash"
import {Table, TableColumn, Tooltip} from "element-ui"

export default {
  name: "energyTypeModal",
  components: {
    elTooltip: Tooltip,
    elTable: Table,
    elTableColumn: TableColumn,
    IwModal
  },
  props: {
    visible: Boolean,
    isEdit: Boolean,
    modalData: {},
    existTypes: Array
  },
  data() {
    return {
      isCustom: false,
      energySubNameList: [],
      isUniqInput: true,
      duplicateMap: {},
      detail: {},
      energyTypes: [],
      energyTypeIcons: [],
      popoverVisibleMap: {},
      energySubGroups: [],
      emptySelectMap: {},
      key: 0,
      rules: {
        energyType: [
          {required: true, message: "请选择能源类型", trigger: "change"}
        ]
      },
      isSaving: false,
      errorGroupIds: [],
      errorSubNames: [],
      showError: false
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    disableListRemove() {
      return !this.detail?.energySubList?.length <= 1
          && !this.detail?.energySubList?.[0]?.energyFirstId
          && this.detail?.energySubList?.[0]?.energySubNameList.length <= 1
          && !this.detail?.energySubList?.[0]?.energySubNameList?.[0]?.energyProjectSubId
    }
  },
  directives: {
    limitLenth: {
      bind: function(el, binding){
        const input = el.getElementsByClassName("el-input__inner")[0]
        console.log(el.getElementsByClassName("input")[0], el.getElementsByClassName("el-input__inner")[0], "el")
        if(input){
          input.setAttribute("maxlength", binding.value)
        }
      }
    }
  },
  mounted() {
    this.initEnergyTypeIcon()
  },
  methods: {
    updateEnergyGroupSelectable() {
      this.energySubGroups.forEach(group => {
        const checked = find(this.detail?.energySubList, ["energyFirstId", group?.energyFirstId])
        this.$set(group, "checked", !!checked)
      })
    },
    isErrorGroup(energyFirstId) {
      return this.showError && (!energyFirstId || includes(this.errorGroupIds, energyFirstId))
    },
    isErrorSubType(subType) {
      return this.showError && (!subType?.energySubName || includes(this.errorSubNames, subType?.energySubName))
    },
    initEnergyTypeIcon() {
      this.energyTypeIcons = (new Array(15).fill(0)).map((num, index) => "energyTypeIcon" + (index + 1))
    },
    handleSubTypeDelete(index, item, group) {
      if (item?.energyProjectSubId) {
        http(api.batchDeleteEnergySubType, {energyProjectSubIds: item.energyProjectSubId})
          .then(() => {
            this.removeEnergySubType(group, index)
            this.$message.success("删除能源分项成功")
          })
      } else {
        this.removeEnergySubType(group, index)
      }
    },
    removeEnergySubType(group, subIndex) {
      if (group.energySubNameList?.length <= 1) {
        group.energySubNameList = []
      } else {
        group.energySubNameList.splice(subIndex, 1)
      }

      this.detail.energySubList = this.detail.energySubList?.filter(group => !!group?.energySubNameList?.length)
      if (group.energySubNameList?.length <= 1) {
        this.updateEnergyGroupSelectable()
      }
      if (!this.detail.energySubList?.length) {
        this.initTable()
      }
    },
    loadDetail() {
      http(api.queryEnergyTypeDetail, {id: this.modalData.id})
        .then(res => {
          this.detail = res || {}
          if (!this.detail?.energySubList?.length) {
            this.initTable()
          }
          const groupedList = groupBy(this.detail?.energySubList, "energyFirstId")
          this.detail.energySubList = Object.keys(groupedList)
            .map(id => {
              const energySubNameList = map(groupedList[id],
                subType => ({...subType, placeholder: subType?.energySubName}))
              const {energyFirstName, energyProjectId, customId, energyFirstId} = energySubNameList[0] || {}
              return {energyFirstId, energyFirstName, energyProjectId, customId, energySubNameList}
            })
          this.updateEnergyGroupSelectable()
          this.energyTypes = [res.energyType]
        })
    },
    handleClose() {
      this.$parent.loadTableData()
      this.$emit("update:visible", false)
      this.$emit("close")
    },
    /**
     * 判断是否有空的负载类别
     * @returns {boolean} 是否
     */
    hasEmptyGroup() {
      return !!find(this.detail.energySubList, group => !group.energyFirstId)
    },
    /**
     * 判断是否有空的负载类型
     * @param subTypes 负载类型数组
     * @returns {boolean} 是否
     */
    hasEmptySubType(subTypes) {
      return !!find(subTypes, subType => !subType.energySubName)
    },
    /**
     * 判读是否有重复的负载类别
     * @returns {boolean} 是否
     */
    hasDuplicateGroup() {
      const errorGroupIds = []
      this.detail.energySubList.forEach(group => {
        if (!includes(errorGroupIds, group.energyFirstId)) {
          const firstIndex = findIndex(this.detail.energySubList,
            ({energyFirstId}) => energyFirstId === group.energyFirstId)
          const lastIndex = findLastIndex(this.detail.energySubList,
            ({energyFirstId}) => energyFirstId === group.energyFirstId)
          if (firstIndex !== lastIndex) {
            errorGroupIds.push(group.energyFirstId)
          }
        }
      })
      this.errorGroupIds = errorGroupIds
      return !!errorGroupIds.length
    },
    /**
     * 判断是否有重复的负载类型
     * @param subTypes 负载类型数组
     * @returns {boolean} 是否
     */
    hasDuplicateSubType(subTypes) {
      const errorSubNames = []
      subTypes.forEach(subType => {
        if (!includes(errorSubNames, subType.energySubName)) {
          const firstIndex = findIndex(subTypes, type => type.energySubName === subType.energySubName)
          const lastIndex = findLastIndex(subTypes, type => type.energySubName === subType.energySubName)
          if (firstIndex !== lastIndex) {
            errorSubNames.push(subType.energySubName)
          }
        }
      })
      this.errorSubNames = errorSubNames
      return !!errorSubNames.length
    },
    hasValidateError() {
      const subTypes = []
      this.detail.energySubList.forEach(group => subTypes.push(...(group?.energySubNameList || [])))
      if (this.hasEmptyGroup() || this.hasEmptySubType(subTypes)) {
        this.$message.error("必填项不能为空")
        return true
      }
      if (this.hasDuplicateGroup()) {
        this.$message.error("负载类别不能重复")
        return true
      }
      if (this.hasDuplicateSubType(subTypes)) {
        this.$message.error("负载类型不能重复")
        return true
      }
      return false
    },
    handleSubmit() {
      this.showError = false
      this.$refs.form.validate(isValid => {
        if (isValid) {
          this.errorGroupIds = []
          this.errorSubNames = []
          this.isSaving = true
          if (this.hasValidateError()) {
            this.isSaving = false
            this.showError = true
          } else {
            this.saveForm()
          }
        }
      })
    },
    saveForm() {
      const subTypes = []
      this.detail.energySubList.forEach(group => {
        let {energyFirstName, energyFirstId} = group
        let subs = group.energySubNameList || []
        if (energyFirstId && !energyFirstName) {
          energyFirstName = energyFirstId
          energyFirstId = ""
        }
        subs = subs.map(sub => ({...sub, energyFirstName, energyFirstId}))
        subTypes.push(...subs)
      })
      http(api.saveEnergyTypeDetail, {...this.detail, energySubList: subTypes}).then(() => {
        this.$message({type: "success", message: `${this.isEdit ? "编辑" : "新增"}能源类型成功`})
        this.handleClose()
        this.$parent.loadTableData()
      }).finally(() => this.isSaving = false)
    },
    handleAdd(index) {
      this.detail.energySubList.splice(index + 1, 0, {
        type: "new",
        energyFirstId: "",
        energyFirstName: "",
        energySubNameList: [{
          energySubName: "",
          energyProjectSubId: ""
        }]
      })
      if (Number(index + 2) == Number(this.detail.energySubList.length)) {
        this.$nextTick(() => {
          const tableBodyDom = this.$refs.table.$el.getElementsByClassName("el-table__body")[0]
          const tableBodyWrapperDom = this.$refs.table.$el.getElementsByClassName("el-table__body-wrapper")[0]
          tableBodyWrapperDom.scrollTo(0, tableBodyDom.clientHeight)
        })
      }
    },
    /**
     * 删除负载类别（数据库删除，下拉框移除）
     * @param option 负载类别选项
     */
    handleDeleteGroupOption(option) {
      const group = find(this.detail.energySubList, ["energyFirstId", option?.energyFirstId])
      if (!!group && find(group.energySubNameList, subType => !!subType?.energyProjectSubId)) {
        this.$message.warning("请先删除关联的负载类型")
      } else {
        http(api.batchDeleteLoadCategory, {energySubId: option.energyFirstId})
          .then(() => {
            let energyId = this.modalData.energyId ?? this.detail.energyType?.energyId
            this.loadSubGroup(energyId)
            this.$message.success("删除负载类别成功")
          })
      }
    },
    /**
     * 移除table表单内的负载类别组
     * @param index 负载类别组在table中的索引
     * @param row 要移除的负载类别
     */
    handleDelete(index, row) {
      const hasSavedSubType = !!find(row.energySubNameList, sub => !!sub.energyProjectSubId)
      if (hasSavedSubType) {
        this.$message.warning("请先删除关联的负载类型")
      } else {
        if (this.detail.energySubList?.length <= 1) {
          this.initTable()
        } else {
          this.detail.energySubList.splice(index, 1)
        }
        this.updateEnergyGroupSelectable()
      }
    },
    loadEnergyTypes() {
      http(api.queryEnergyTypes)
        .then(res => {
          this.energyTypes = res?.filter(type => !find(this.existTypes, ["energyName", type.energyName]))
            .map(type => ({...type, projectId: this.getStationCode}))
        })
    },
    loadSubGroup(energyTypeId) {
      http(api.findEnergySubTypesByEnergyTypeId, {energyTypeId})
        .then(res => {
          this.energySubGroups = res?.map(energy =>
            ({energyFirstName: energy.energySubName, energyFirstId: energy.energySubId}))
          if (!this.isEdit) {
            this.initTable()
          }
          this.updateEnergyGroupSelectable()
        })
    },
    initTable() {
      this.$set(this.detail, "energySubList", [
        {
          energyFirstName: "",
          energyFirstId: "",
          energySubNameList: [{
            energySubName: "",
            energyProjectSubId: ""
          }]
        }
      ]
      )
    },
    handleEnergyTypeChangeChange(energyType) {
      this.$set(this.detail, "energyType", energyType)
      this.loadSubGroup(this.detail.energyType?.energyId)
      if (!this.isEdit) {
        this.detail.energyType.energyType = this.detail.energyType.energyCode
        this.detail.energyType.projectId = this.getStationCode
        this.initTable()
      }
    },
    handleSubGroupChange(index, key) {
      this.detail.energySubList[index].energyFirstId = key
      this.detail.energySubList[index].energyFirstName =
          find(this.energySubGroups, ["energyFirstId", key])?.energyFirstName
      if (this.detail.energySubList[index].energyFirstName == undefined) {
        this.isCustom = true
      }
      this.updateEnergyGroupSelectable()
    },
    addLoadType(index, row) {
      row.energySubNameList.splice(index + 1, 0, {
        energySubName: "",
        energyProjectSubId: ""
      })
    }
  },
  watch: {
    visible() {
      this.isSaving = false
      this.showError = false
      if (this.visible) {
        if (this.isEdit) {
          this.loadDetail()
          this.loadSubGroup(this.modalData.energyId)
        }
        this.loadEnergyTypes()
      } else {
        this.detail = {}
        this.energyTypes = []
        this.energySubGroups = []
      }
    }
  }
}
</script>

<style scoped lang="less">
.sub-types-title {
  color: var(--fontColorTitle);
  margin-bottom: 16px;
}

/deep/ .el-form-item__content {
  display: flex;

  .el-select {
    width: 100%;
  }
}

/deep/ .el-dialog__body {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.checked-item {
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  margin-right: 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  cursor: pointer;

  &.active, &:hover {
    background: var(--promptBackground5);
  }
}

.group-icon {
  color: var(--themeColor);
  width: 25px;
  height: 25px;
  margin: 0 auto;
  cursor: pointer;
}

.warntitle {
  color: var(--fontColorTitle);
  margin-bottom: 10px;
}

.table-with-input {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .el-input.error, .el-select.error {
    /deep/ .el-input__inner {
      border-color: var(--error) !important;
    }
  }
}

.name {
  width: 200px;
}

.add-btn {
  margin-top: 16px;
  width: fit-content;
}

.operation-col {
  display: flex;
  align-items: center;

  .el-icon-plus, .el-icon-minus {
    color: var(--themeColor);
    font-weight: bold;
    margin-right: 20px;
    cursor: pointer;
  }
}

.circle_btn {
  width: 20px;
  height: 20px;
  margin-left: 8px !important;
}

.group-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  overflow: hidden;

  .el-icon-remove-outline {
    color: var(--error);
    cursor: pointer;
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    text-align: center;
    line-height: 34px;
    margin-right: -8px;
    font-size: 16px;
  }
}

.sub-type-input:not(:last-of-type) {
  margin-bottom: 5px;
}

</style>
