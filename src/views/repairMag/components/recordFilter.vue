<template>
  <div class="filter-wrapper">
    <div class="filter-form-wrapper">
      <el-select placeholder="状态" clearable multiple v-model="status" collapse-tags class="inps">
        <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          <!-- <svg-icon :icon-class="item.icon" class-name="img-icon"></svg-icon> -->
          <svg-icon v-if="item.icon=='order-dcl'" icon-class="order-dcl" class-name="dcl-icon"></svg-icon>
          <svg-icon v-if="item.icon=='order-wpg'" icon-class="order-wpg" class-name="wpg-icon"></svg-icon>
          <svg-icon v-if="item.icon=='order-dsh'" icon-class="order-dsh" class-name="dsh-icon"></svg-icon>
          <svg-icon v-if="item.icon=='order-clz'" icon-class="order-clz" class-name="clz-icon"></svg-icon>
          <svg-icon v-if="item.icon=='order-ycl'" icon-class="order-ycl" class-name="ycl-icon"></svg-icon>
          <svg-icon v-if="item.icon=='order-time'" icon-class="order-time" class-name="time-icon"></svg-icon>
          {{ item.label }}
        </el-option>
      </el-select>
      <el-select multiple v-model="faultStatus" collapse-tags slot="prepend" clearable placeholder="等级" class="inps">
        <el-option v-for="item in levelOptions" :key="item.value" :value="item.value" :label="item.label" :class="'tag level_' + item.value">
        </el-option>
      </el-select>
      <div class="line"></div>
      <el-input :placeholder="'请输入'+moreFilterPlaceholder" v-model="searchName"
                class="inps" suffix-icon="el-icon-search" maxlength="30" clearable/>
      <el-button class="screens" @click="showDialog">
        <svg-icon icon-class="screen" class-name="screen" />
        <span class="showCount" v-if="moreFilterCount>0"></span>
      </el-button>
      <!-- <el-button @click="exportToExcel" class="export-filter">
        <svg-icon icon-class="export1" class-name="filterIcon"></svg-icon>
      </el-button> -->
      <el-dropdown @command="exportToExcel">
        <el-button class="screens" size="medium">
          <svg-icon icon-class="export1" class-name="filterIcon"></svg-icon>
        </el-button>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="当前页">当前页</el-dropdown-item>
          <el-dropdown-item command="全部">全部</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <iwDrawer :modal="false" :visible.sync="isShowFilterModal" title="更多筛选" size="400px">
        <div class="title">更多筛选</div>
        <el-form label-position="top" ref="filterForm" :model="unsavedForm" class="filter-form" label-width="80px">
          <template v-for="item in moreFilterFormItems">
            <el-form-item :label="item.label" :key="item.key">
              <el-checkbox-group v-if="item.type === 'checkboxGroup'" v-model="unsavedForm[item.key]">
                <el-checkbox v-for="option in item.options" :key="option.value" :label="option.value">
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>
              <el-date-picker v-else-if="item.type === 'daterange'" v-model="unsavedForm[item.key]"
                              :end-placeholder="item.endPlaceholder" :start-placeholder="item.startPlaceholder"
                              range-separator="至" style="width: 100%;" type="daterange" value-format="yyyy-MM-dd"/>
              <el-select v-else-if="item.type === 'select'" v-model="unsavedForm[item.key]" :multiple="item.isMultiple"
                         clearable collapse-tags filterable placeholder="请选择" style="width: 100%;">
                <el-option v-for="option in item.options" :key="option.value" :label="option.label"
                           :value="option.value"/>
              </el-select>
              <el-input v-else-if="item.type === 'input'" v-model="unsavedForm[item.key]"
                        :placeholder="'请输入' + item.label" clearable/>
              <select-tree-with-tags v-else-if="item.type === 'selectTree'" :treeProps="treeProps"
                :checkStrictly="false" :default-selected="treeSelectDefault" multiple
                @checkChange="selected =>updateTreeChecked(item.key, selected)"
                :tree-data="item.options" :showSelectAll="true" :tree-style="{width: '350px'}"
                :loading="selectTreeLoading" lazy :locate-tree-api="treeLocateApi"
                ref="treeSelect" @loadNode="loadTreeNode" :remote-method="searchTree"/>
            </el-form-item>
          </template>
        </el-form>
        <template slot="footer">
          <el-button size="medium" @click="resetForm">重置</el-button>
          <el-button size="medium" type="primary" @click="submit">确定</el-button>
        </template>
      </iwDrawer>
    </div>
  </div>
</template>
<script>
import {Checkbox, CheckboxGroup, DatePicker, Dropdown, DropdownItem, DropdownMenu} from "element-ui"
import {cloneDeep, isEmpty, values} from "lodash"
import iwDrawer from "../../../components/iw/iwDrawer.vue"
import SelectTreeWithTags from "../../../components/iw/iwSelectTreeWithTags.vue"
import lazyTreeMixins from "view/alarm/components/filter/lazyTreeMixins"
export default {
  name: "recordFilter",
  components: {
    elDropdown: Dropdown,
    elDropdownMenu: DropdownMenu,
    elDropdownItem: DropdownItem,
    elCheckboxGroup: CheckboxGroup,
    elCheckbox: Checkbox,
    elDatePicker: DatePicker,
    SelectTreeWithTags,
    iwDrawer
  },
  props: {
    worNo: String,
    levelOptions: {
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
    },
    moreFilterPlaceholder: {
      type: String,
      default: "内容"
    }
  },
  mixins: [lazyTreeMixins],
  data() {
    return {
      treeProps: {children: "children", label: "label"},
      checkList: [],
      isShowFilterModal: false,
      searchName: "",
      faultStatus: [],
      status: [],
      filterForm: {},
      unsavedForm: {},
      treeSelectDefault: []
    }
  },
  mounted() {
    this.filterForm = {...this.moreFilterForm}
    this.resetForm()
  },
  methods: {
    resetForm() {
      this.unsavedForm = {...this.moreFilterForm}
      this.treeSelectDefault = []
    },
    showDialog() {
      this.isShowFilterModal = true
      this.unsavedForm = cloneDeep(this.filterForm)
    },
    updateTreeChecked(key, checkedItems) {
      this.unsavedForm[key] = checkedItems.map((item) => item.domainCode)
    },
    submit() {
      this.isShowFilterModal = false
      this.filterForm = cloneDeep(this.unsavedForm)
      this.$emit("submit", {
        ...this.filterForm,
        searchName: this.searchName,
        level: this.faultStatus,
        status: this.status
      })
    },
    exportToExcel(type) {
      this.$emit("exportToExcel2", type)
    }
  },
  computed: {
    moreFilterCount() {
      return values(this.filterForm).filter((item) => !isEmpty(item)).length
    }
  },
  watch: {
    worNo(val){
      if(val){
        this.searchName = val
      }
    },
    moreFilterFormItems: {
      handler() {
        this.filterForm = {...this.moreFilterForm}
        this.searchName = ""
        this.faultStatus = []
        this.status = []
      },
      deep: true
    },
    searchName() {
      this.submit()
    },
    faultStatus() {
      this.submit()
    },
    status() {
      this.submit()
    }
  }
}
</script>
<style scoped lang="less">
.filter-wrapper {
  display: flex;
  justify-content: flex-end;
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
}

.input-with-select {
  width: 312px;
  border-radius: 4px;
  border: 1px solid var(--border);
  border-left: none;
  // margin-top: 16px;
  background: var(--background1stLvContainer);

  /deep/ .el-input__inner {
    border: none !important;
    padding-right: 30px !important;
  }

  .sels {
    width: 130px !important;
    background: var(--background1stLvContainer);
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


.more-filter {
  color: var(--fontColorRegular) !important;
  margin-left: 16px;
  height: 40px;
  width: 40px;
  padding: 13px 16px !important;
  border-radius: 2px;
  font-size: 14px;
  border: 1px solid var(--border) !important;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  // margin-top: 9px;

  /deep/ .el-icon-caret-bottom {
    margin-left: 7px;
  }
}

.export-filter {
  color: var(--fontColorRegular) !important;
  margin-left: 16px;
  padding: 13px 16px !important;
  border-radius: 2px;
  font-size: 14px;
  border: 1px solid var(--border) !important;
  background: var(--background1stLvContainer);
  border-radius: 4px;
  // margin-top: 20px;
  height: 40px;
  width: 40px;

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

.filterIcon {
  width: 16px;
  height: 16px;
  margin-right: 2px;
  color: var(--fontColorRegular);
}

.first-select {
  width: 160px;
  background: var(--background1stLvContainer);
  // margin-top: 15px;
  margin-right: 16px;
}

.inps {
  background: var(--background1stLvContainer);
  width: 155px;
  height: 41.5px;
  margin: 0px 16px 0 0;
  border: 1px solid var(--border);
  border-radius: 4px;

  /deep/ .el-input__inner {
    border: none !important;
  }
}

.inps:nth-child(2) {
  width: 130px;
  margin-right: -1px;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  border-right: 0;
}

.line{
  width: 1px;
  height: 20px;
  background-color: var(--border);
  position: relative;
  z-index: 999;
}

.inps:nth-child(4) {
  width: 180px;
  margin-right: 0;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-left: 0;
}

// .img-icon {
//   width: 14px;
//   height: 14px;
//   margin-right: 5px;
//   color: #525F66;
// }
.dcl-icon, .dsh-icon, .clz-icon {
  width: 14px;
  height: 14px;
  margin-right: 5px;
  color: #F2A230;
}
.wpg-icon {
  width: 14px;
  height: 14px;
  margin-right: 5px;
  color: #525F66;
}
.ycl-icon {
  width: 14px;
  height: 14px;
  margin-right: 5px;
  color: #14CC48;
}
.time-icon {
  width: 14px;
  height: 14px;
  margin-right: 5px;
  color: #D92B38;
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
</style>
