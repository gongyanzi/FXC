<template>
  <div class="moreFilter">
    <el-form ref="moreFilter" :model="filters" label-position="top">
      <el-form-item prop="occurTime" label="发生时间">
        <el-date-picker type="datetimerange" v-model="filters.occurTime" range-separator="至"
          format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd  HH:mm:ss" start-placeholder="开始时间"
          end-placeholder="结束时间" :default-time="['00:00:00', '23:59:59']" style="width: 100%;"/>
      </el-form-item>
      <el-form-item prop="createTime" label="工单创建时间">
        <el-date-picker type="datetimerange" v-model="filters.createdTime" range-separator="至"
          format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd  HH:mm:ss" start-placeholder="开始时间"
          end-placeholder="结束时间" :default-time="['00:00:00', '23:59:59']" style="width: 100%;"/>
      </el-form-item>
      <el-form-item prop="eventType" label="报警类型">
        <el-select v-model="filters.eventType" placeholder="报警类型" clearable 
          collapse-tags filterable>
          <el-option v-for="option in eventTypesOptions" :key="option.dictKey" :label="option.dictValue" 
            :value="option.dictKey"/>
        </el-select>
      </el-form-item>
      <el-form-item label="区域" prop="path">
        <el-input v-model.trim="filters.path" placeholder="请输入区域" clearable/>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {mapGetters} from "vuex"
import {DatePicker} from "element-ui"

export default {
  name: "moreFilter",
  components: {
    elDatePicker: DatePicker
  },
  props: {
    moreFilterObj: Object
  },
  data() {
    return {
      eventTypesOptions: [],
      filters: {}
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode", "getAccountNameCn"])
  },
  watch: {
    moreFilterObj: {
      handler(val) {
        if (val) {
          this.filters = {...val} 
        }
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    this.getEventType()
  },
  methods: {
    getEventType() {
      http(api.queryDictList, {dictCode: "event_record_type"}).then((res) => this.eventTypesOptions = res)
    },
    resetFilters() {
      this.filters = {}
    },
    confirmFilters() {
      const timeFieldMap = {
        occurTime: {start: "eventStart", end: "eventEnd"},
        createdTime: {start: "createStart", end: "createEnd"}
      }
      const handleTimeRange = (originField, {start, end}) => {
        if (this.filters[originField]?.length === 2) {
          this.filters[start] = this.filters[originField][0]
          this.filters[end] = this.filters[originField][1]
        } else {
          delete this.filters[start]
          delete this.filters[end]
          delete this.filters[originField]
        }
      }
      Object.entries(timeFieldMap).forEach(([originField, fields]) => {
        handleTimeRange(originField, fields)
      });
      ["eventType", "path"].forEach(field => {
        const value = this.filters[field]
        if (value === "" || value === null || value === undefined) {
          delete this.filters[field]
        }
      })
      this.$emit("moreFilterRefresh", this.filters)
    }
  }
}
</script>

<style lang="less" scoped>
.moreFilter {
  /deep/ .el-form-item {
    margin-bottom: 16px;

    .el-form-item__label {
      font-size: 16px;
      color: var(--fontColorTitle) !important;
      padding: 0;
    }
  }

  .el-select {
    width: 100% !important;
  }
}
.avatar{
  display: flex;
  align-items: center;
}
</style>
