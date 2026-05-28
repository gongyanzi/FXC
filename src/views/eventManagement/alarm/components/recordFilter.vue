<template>
  <div class="filter-wrapper">
    <div class="filter-form-wrapper">
      <el-select v-model="filterForm.eventStats" slot="prepend" clearable placeholder="状态" @change="handleFilterChange">
        <el-option v-for="item in alarmStatusList" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue">
        </el-option>
      </el-select>
      <el-select v-model="filterForm.level" slot="prepend" clearable placeholder="报警级别" @change="handleFilterChange"
        @clear="clearLevel">
        <el-option v-for="item in alarmLevelList" :key="item.dictKey" :value="item.dictKey" :label="item.dictValue">
        </el-option>
      </el-select>
      <el-input placeholder="设备名称" v-model.trim="filterForm.breakerName" @input="handleFilterChange" clearable 
      suffix-icon="el-icon-search" maxlength="30" />
      <el-button class="screens" @click="openFilterDrawer">
        <svg-icon icon-class="screen" class-name="screen" />
        <span class="showCount" v-if="hasMoreFilters"></span>
      </el-button>
    </div> 
    <el-button icon="el-icon-download" class="screens" @click="exports" style="margin-left: auto;">
      <!-- <svg-icon icon-class="export1" class-name="screen" /> -->
    </el-button>
    <iwDrawer :visible.sync="isShowFilterModal" title="更多筛选" size="37%"  @close="isShowFilterModal = false">
      <el-form ref="moreFilter" :model="moreFilterObj" label-position="top">
        <el-form-item prop="occurTime" label="发生时间">
          <el-date-picker type="datetimerange" v-model="moreFilterObj.occurTime" range-separator="至"
            format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd  HH:mm:ss" start-placeholder="开始时间"
            end-placeholder="结束时间" :default-time="['00:00:00', '23:59:59']" style="width: 100%;"/>
        </el-form-item>
        <el-form-item prop="eventType" label="报警类型">
          <el-select v-model="moreFilterObj.eventType" placeholder="报警类型" clearable 
            collapse-tags filterable style="width: 100%;">
            <el-option v-for="option in eventTypesOptions" :key="option.dictKey" :label="option.dictValue" 
              :value="option.dictKey"/>
          </el-select>
        </el-form-item>
        <el-form-item label="区域" prop="breakerPath">
          <el-input v-model.trim="moreFilterObj.breakerPath" placeholder="请输入区域" clearable/>
        </el-form-item>
      </el-form>
    <template slot="footer">
      <el-button type="info" @click="resetMoreFilter">重置</el-button>
      <el-button type="primary" @click="confirmMoreFilter">确定</el-button>
    </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {DatePicker} from "element-ui"
import lazyTreeMixins from "view/alarm/components/filter/lazyTreeMixins"
import iwDrawer from "components/iw/iwDrawer.vue"
export default {
  name: "recordFilter",
  components: {
    elDatePicker: DatePicker,
    iwDrawer
  },
  props: {
    moreFilterCopyObj: Object,
    alarmStatusList: Array,
    alarmLevelList: Array,
    routerLavel: String
  },
  mixins: [lazyTreeMixins],
  data() {
    return {
      isShowFilterModal: false,
      eventTypesOptions: [],
      moreFilterObjCopy: {},
      moreFilterObj: {},
      filterForm: {}
    }
  },
  computed: {
    // 计算是否有更多筛选条件
    hasMoreFilters() {
      return Object.keys(this.moreFilterCopyObj).some(key =>
        this.moreFilterCopyObj[key] !== undefined 
        && this.moreFilterCopyObj[key] !== null 
        && this.moreFilterCopyObj[key] !== "" 
        && !(Array.isArray(this.moreFilterCopyObj[key]) 
        && this.moreFilterCopyObj[key].length === 0)
      )
    }
  },
  watch: {
    routerLavel: {
      handler(val) {
        this.$set(this.filterForm, "level", val)
        this.$emit("filterChange", this.filterForm)
      }
    }
  },
  mounted() {
    this.getEventType()
  },
  methods: {
    getEventType() {
      http(api.queryDictList, {dictCode: "event_record_type"}).then((res) => this.eventTypesOptions = res)
    },
    openFilterDrawer() {
      this.isShowFilterModal = true
    },
    resetMoreFilter() {
      this.moreFilterObj = {}
    },
    confirmMoreFilter() {
      const timeFieldMap = {
        occurTime: {start: "startTime", end: "endTime"}
      }
      const handleTimeRange = (originField, {start, end}) => {
        if (this.moreFilterObj[originField]?.length === 2) {
          this.moreFilterObj[start] = this.moreFilterObj[originField][0]
          this.moreFilterObj[end] = this.moreFilterObj[originField][1]
        } else {
          delete this.moreFilterObj[start]
          delete this.moreFilterObj[end]
          delete this.moreFilterObj[originField]
        }
      }
      Object.entries(timeFieldMap).forEach(([originField, fields]) => {
        handleTimeRange(originField, fields)
      });
      ["eventType", "breakerPath"].forEach(field => {
        const value = this.moreFilterObj[field]
        if (value === "" || value === null || value === undefined) {
          delete this.moreFilterObj[field]
        }
      })
      this.$emit("moreFilterRefresh", this.moreFilterObj)
      this.isShowFilterModal = false
    },
    exports(){
      this.$emit("export", this.filterForm)
    },
    clearLevel(){
      this.filterForm.level = ""
      this.handleFilterChange()
      // 通知父组件重置 routerLavel，以便再次点击相同的报警级别时能触发筛选
      this.$emit("clearRouterLevel")
    },
    handleFilterChange(){
      this.$emit("filterChange", this.filterForm)
    }
  }
}
</script>
<style scoped lang="less">
.filter-wrapper {
  display: flex;
  justify-content: flex-end;
}

.filter-form-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  height: 40px;
  /deep/.el-select{
    width: 240px;
    margin-right: 16px;
    
  }
  /deep/.el-input{
    width: 240px;
  }
}
.screens {
  height: 40px;
  width: 40px;
  border-radius: 8px;
  margin-left: 16px;
  position: relative;
  .showCount {
    position: absolute;
    right: 10px;
    top: 10px;
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 6px;
    background: var(--themeColor);
  }
  .screen {
    width: 16px;
    height: 16px;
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
/deep/.filter-checkbox {
  margin-top: 10px;
}
::v-deep .el-button--default {
  padding: 12px;
  border-radius: 8px;
}
</style>
