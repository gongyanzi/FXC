<template>
  <div class="filter-wrapper">
    <div class="filter-form-wrapper">
      <div style="margin-right: 20px;"> 
        <el-input :placeholder="'请输入'+ (isWarningPage ? '告警' : '故障') + '区域'" maxlength="100"
          v-model.trim="domainNameStr" clearable suffix-icon="el-icon-search" style="width: 200px;"></el-input>
      </div>
      <div class="searchSel">
       <el-select v-model="faultStatus" slot="prepend" clearable placeholder="状态">
          <el-option v-for="item in statusOptions" :key="item.value" :value="item.value" :label="item.label">
            <span class="status-content">
              <svg-icon :icon-class="'warn'+item.value" class-name="status-icon" 
                :class="'icon_' + item.value"></svg-icon>
              {{ item.label }}
            </span>
          </el-option>
        </el-select>
      </div>
      <div class="searchInp">
        <el-input :placeholder="'请输入'+ (isWarningPage ? '告警信息' : '故障信息')" v-model.trim="searchName"
         class="input-with-select"  clearable suffix-icon="el-icon-search" maxlength="30">
          <el-select v-model="criticality" multiple collapse-tags slot="prepend" clearable
          placeholder="等级" class="sels">
            <el-option v-for="item in criticalityArr" :key="item.value" :value="item.value" :label="item.label"
             :class="'tag level_' + item.value">
            </el-option>
          </el-select>
        </el-input>
      </div>
      <el-button class="screens" @click="showDialog">
        <svg-icon icon-class="screen" class-name="screen" />
        <span class="showCount" v-if="moreFilterCount>0"></span>
      </el-button>
      <el-dropdown @command="exportToExcel2">
        <el-button class="screens" size="medium">
          <svg-icon icon-class="export1" class-name="screen" />
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="当前页">当前页</el-dropdown-item>
          <el-dropdown-item command="全部">全部</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <iwDrawer :modal="false" :visible.sync="isShowFilterModal" title="更多筛选" @close="resetForm" size="400px">
        <div class="title">更多筛选</div>
        <el-form label-position="top" ref="filterForm" :model="unsavedForm" class="filter-form" label-width="80px">
          <template v-for="(item, index) in moreFilterFormItems">
            <el-form-item :label="item.label" :key="index">
              <el-checkbox-group v-if="item.type === 'checkboxGroup'" v-model="unsavedForm[item.key]">
                <el-checkbox v-for="option in item.options" :key="option.value" :label="option.value"
                             class="filter-checkbox">
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>
              <el-date-picker :picker-options="pickeroptions" v-else-if="item.type === 'daterange'" v-model="unsavedForm[item.key]" 
              :end-placeholder="item.endPlaceholder" :start-placeholder="item.startPlaceholder" 
              range-separator="至" style="width: 100%;" type="daterange" value-format="yyyy-MM-dd">
              </el-date-picker>
              <el-select v-else-if="item.type === 'select'" v-model="unsavedForm[item.key]" 
              :multiple="item.isMultiple" clearable collapse-tags filterable placeholder="请选择" style="width: 100%;">
                <el-option v-for="option in item.options" :key="option.key" :label="option.label" 
                :value="option.value" />
              </el-select>
              <el-input v-else-if="item.type === 'input'" v-model="unsavedForm[item.key]" 
              :placeholder="'请输入' + item.label" clearable />
            </el-form-item>
          </template>
          <el-form-item label="区域">
             <select-tree-with-tags  :treeProps="treeProps" :default-selected="treeSelectDefault" multiple
                                     :checkStrictly="false" @checkChange="selected => updateTreeChecked(selected)"
                                     :showSelectAll="true" :tree-style="{width: '350px'}" :loading="selectTreeLoading"
                                     lazy :locate-tree-api="treeLocateApi" ref="treeSelect"
                                     @loadNode="loadTreeNode" :remote-method="searchTree"/>
          </el-form-item>
        </el-form>
        <template slot="footer">
          <el-button size="medium" @click="resetForm('reset')">重置</el-button>
          <el-button size="medium" type="primary" @click="submit">确定</el-button>
        </template>
      </iwDrawer>
    </div>
  </div>
</template>
<script>
import {Checkbox, CheckboxGroup, DatePicker, Dropdown, DropdownItem, DropdownMenu} from "element-ui"
import {cloneDeep, isEmpty, values} from "lodash"
import iwDrawer from "components/iw/iwDrawer.vue"
import SelectTreeWithTags from "components/iw/iwSelectTreeWithTags.vue"
import lazyTreeMixins from "view/alarm/components/filter/lazyTreeMixins"

export default {
  name: "recordFilter",
  components: {
    elCheckboxGroup: CheckboxGroup,
    elCheckbox: Checkbox,
    elDatePicker: DatePicker,
    SelectTreeWithTags,
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    iwDrawer
  },
  props: {
    isWarningPage: {
      type: Boolean
    },
    criticalityArr: {
      type: Array
    },
    statusOptions: {
      type: Array
    },
    moreFilterForm: {
      type: Object
    },
    moreFilterFormItems: {
      type: Array
    }
  },
  mixins: [lazyTreeMixins],
  data() {
    return {
      checkList: [],
      isShowFilterModal: false,
      searchName: this.$route.query.id || "",
      faultStatus: "",
      domainNameStr: "",
      criticality: [],
      filterForm: {},
      unsavedForm: {},
      treeSelectDefault: [],
      pickeroptions: {
        disabledDate: (time) => {
          const today = new Date(new Date().toLocaleDateString())
          return  time.getTime() > today.getTime()
        }
      }
    }
  },
  mounted() {
    this.filterForm = {...this.moreFilterForm}
    this.resetForm()
  },
  methods: {
    exportToExcel2(type) {
      this.$emit("exportToExcel2", type)
    },
    resetForm(item) {
      this.unsavedForm = {...this.moreFilterForm}
      if (item) {
        this.treeSelectDefault = []
      }
    },
    showDialog() {
      this.isShowFilterModal = true
      this.unsavedForm = cloneDeep(this.filterForm)
    },
    updateTreeChecked(checkedItems) {
      this.unsavedForm["domainCodes"] = checkedItems.map((item) => item.domainCode)
    },
    submit() {
      this.isShowFilterModal = false
      this.filterForm = cloneDeep(this.unsavedForm)
      this.$emit("submit", {
        ...this.filterForm,
        searchName: this.searchName,
        faultStatus: this.faultStatus,
        domainNameStr: this.domainNameStr,
        criticality: this.criticality
      })
    }
  },
  computed: {
    moreFilterCount() {
      return values(this.filterForm).filter((item) => !isEmpty(item)).length
    }
  },
  watch: {
    moreFilterFormItems: {
      handler() {
        this.filterForm = {...this.moreFilterForm}
        this.searchName = this.$route.query.id || ""
        this.faultStatus = "0"
        this.domainNameStr = ""
        this.criticality = []
      },
      deep: true
    },
    searchName() {
      this.submit()
    },
    faultStatus() {
      this.submit()
    },
    domainNameStr() {
      this.submit()
    },
    "criticality.length"() {
      this.submit()
    },
    isShowFilterModal() {
      if (this.isShowFilterModal) {
        this.$emit("showFilters")
      } else {
        this.$emit("closeFilters")
      }
    }
  }
}
</script>
<style scoped lang="less">

.filter-wrapper {
  display: flex;
  justify-content: flex-end;
}

.screens {
  margin-left: 16px;
  background: var(--background1stLvContainer);
  height: 38px;
  width: 38px;
  position: relative;
  box-sizing: border-box;

  .showCount {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 6px;
    background: var(--themeColor);
    position: absolute;
    right: 10px;
    top: 10px;
  }

  .screen {
    width: 16px;
    height: 16px;
  }
}

.filters {
  display: flex;
  justify-content: space-between;
  flex: 1;
  padding-bottom: 10px;
}

.filter-form-wrapper {
  display: flex;
  align-items: center;
  height: 40px;

  .searchInp {
    border: 1px solid var(--border);
    margin-left: 16px;
    border-radius: 4px;
    /deep/ .el-input__inner {
      border: none !important;
      height: 38px;
    }
    /deep/.el-input-group__prepend {
      background: none !important;
    }
  }
  .searchSel{
    width: 200px;
  }
}

.input-with-select {
  width: 312px;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  border-left: none;
  box-sizing: border-box;
  height: 38px;
  overflow: hidden;
  background: var(--background1stLvContainer);

  /deep/ .el-input__inner {
    border: none !important;
  }

  .sels {
    width: 110px !important;
    background: var(--background1stLvContainer);
  }

  /deep/ .el-tag--small {
    padding: 0 3px !important;
  }

  /deep/ .el-input-group__prepend {
    border: none !important;

    .el-select::after {
      content: '';
      width: 1px;
      height: 24px;
      background: var(--border);
      position: absolute;
      right: 0;
      top: 8px;
    }
  }
}

.more-filter-badge {
  margin-top: 15px;
}

.dark-theme {
  .more-filter-badge /deep/ .el-badge__content {
    color: var(--themeColor);
    border-color: var(--themeColor);
  }
}

/deep/ .el-badge__content {
  transform: unset;
  height: 15px;
  line-height: 15px;
  right: -9px;
  padding: 0 4px;
  top: -7px;
  border-radius: 20px;
  letter-spacing: 1px;
}

.more-filter {
  color: var(--fontColorRegular) !important;
  margin-left: 24px;
  height: 100%;
  padding: 13px 16px !important;
  border-radius: 2px;
  font-size: 14px;
  border: 1px solid var(--border) !important;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  margin-top: 9px;

  /deep/ .el-icon-caret-bottom {
    margin-left: 7px;
  }
}

/deep/ .domain-select .el-tag.el-tag--info.el-tag--mini {
  max-width: 170px;
}

/deep/ .el-form {
  .el-form-item {
    margin-bottom: 40px;
    margin-top: 16px;
  }

  .el-form-item__content {
    line-height: normal;
  }

  .el-form-item__label {
    color: var(--fontColorTitle) !important;
    line-height: 16px;
    margin-bottom: 16px;
    padding: 0;
    font-weight: bold;
  }
}

.title {
  font-weight: bold;
  color: var(--fontColorTitle);
  font-size: 16px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.status-content {
  display: flex;
  align-items: center;
}

.status-icon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
  display: block;
}
.icon_0{
  color: #d92b38;
}
.icon_1{
  color: #00D8C3;
}
.tag {

  &.level_1 {
    color: #d92b38;
  }

  &.level_2 {
    color: #f2a230;
  }

  &.level_3 {
    color: #3377ff;
  }
}
/deep/.filter-checkbox {
  margin-top: 10px;
}
</style>
