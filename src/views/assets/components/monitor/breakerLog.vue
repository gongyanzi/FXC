<template>
  <div class="router-con">
    <Warrp-temp class="breaker-wrapper">
      <template slot="search">
        <!-- <el-select class="search-select" collapse-tags placeholder="请选择类型" multiple clearable 
        v-model="controlType" @change="changeLar(1)">
          <el-option-group v-for="group in largeGroupIndexList" :key="group.value" :label="group.name">
            <el-option v-for="item in group.children" :key="item.value" :label="item.name"
             :value="group.value+','+item.value">
            </el-option>
          </el-option-group>
        </el-select> -->
        <el-select  v-model="controlType" collapse-tags slot="prepend" clearable placeholder="请选择类型" 
          class="search-select inps"  @change="changeLar(1)">
          <el-option v-for="item in largeGroupIndexList" :key="item.controlType+item.instructType"
            :value="item.controlType" 
            :label="item.instructType" :class="'tag level_' + item.instructType">
            <div class="search-item">
              <svg-icon  :icon-class="getIcon(item.controlType)" class-name="type-icon"></svg-icon>
              {{item.instructType}}
            </div>
          </el-option>
        </el-select>
        <el-date-picker  type="daterange" class="input-with-select" @change="searchClick(1)"
         v-model="dateList" range-separator="至" style="width: 100%;" format="yyyy-MM-dd" 
         :picker-options="pickeroptions"
         value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间" />
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="序号" prop="index" min-width="100" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>

          <el-table-column label="操作内容" min-width="150" sortable="custom" prop="controlType">
            <template slot-scope="scope">
              <div class="openclose">
                <!-- <div class="close" v-if="scope.row.controlTypeName == '合闸'||
                scope.row.controlTypeName == '关灯'||scope.row.controlTypeName == '关机'">
                  <svg-icon icon-class="on-off-red" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div> -->
                <div class="open">
                  <svg-icon :icon-class="getIcon(scope.row.controlType)" class-name="onOff" />
                  {{typeListMap[scope.row.controlType].name}}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作时间" prop="controlTime" min-width="180" sortable="custom"></el-table-column>
          <el-table-column label="操作人" prop="operatorName" min-width="120"></el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum" 
        @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
    <iwDrawer :modal="false" :visible.sync="isShowFilterModal" title="更多筛选" size="400px">
      <el-form label-position="top" ref="filterForm" class="filter-form" label-width="80px">
        <el-form-item label="操作时间">
          <el-date-picker type="daterange" v-model="dateList" range-separator="至" style="width: 100%;" 
          format="yyyy-MM-dd" value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间" />
        </el-form-item>

      </el-form>
      <template slot="footer">
        <el-button size="medium" @click="resetForm">重置</el-button>
        <el-button size="medium" type="primary" @click="submit">确定</el-button>
      </template>
    </iwDrawer>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import iwDrawer from "components/iw/iwDrawer.vue"
import {DatePicker, Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"
import qs from "qs"
import {filter} from "lodash"

export default {
  name: "breakerLog",
  inject: ["domain"],
  components: {
    iwDrawer,
    elTable: Table,
    elDatePicker: DatePicker,
    elTableColumn: TableColumn
  },
  data() {
    return {
      isShowFilterModal: false,
      searchObj: {},
      dateList: [],
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      largeGroupIndexList: [],
      largeGroupIndexsList: [],
      triggerModeList: [],
      controlTypeList: [],
      controlType: [],
      triggerMode: [],
      tirggerModes: [],
      typeListMap: {
        "all": {type: "all", icon: "allIcon", name: "全部"},
        "3": {type: "3", icon: "inverter-zz", name: "正转运行"},
        "4": {type: "4", icon: "inverter-fz", name: "反转运行"},
        "5": {type: "5", icon: "inverter-zzdd", name: "正转点动"},
        "6": {type: "6", icon: "inverter-fzdd", name: "反转点动"},
        "7": {type: "7", icon: "inverter-tj", name: "停机"},
        "8": {type: "8", icon: "inverter-zytj", name: "自由停机"},
        "9": {type: "9", icon: "inverter-gzfw", name: "故障复位"},
        "10": {type: "10", icon: "inverter-ddtz", name: "点动停止"}
      },
      pickeroptions: {
        disabledDate: (time) => {
          const today = new Date(new Date().toLocaleDateString())
          return  time.getTime() > today.getTime()
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  created() {
  },
  mounted() {
    this.sysAccountList()
    this.getSearchType()
    // this.searchQueryFilterCriteria()
    // this.searchtriggers()
  },
  watch: {},
  methods: {
    getIcon(type){
      return this.typeListMap[type].icon
    },
    getName(type){
      return filter(this.largeGroupIndexList, {"controlType": type})[0].instructType
    },
    indexAdd(index) {
      return (
        index +
        1 +
        this.paginationData.pageSize * (this.paginationData.pageNum - 1)
      )
    },
    searchtriggers() {
      let params = {
        dictCode: "trigger_mode"
      }
      http(api.subList, params).then(res => {
        this.tirggerModes = res.records
      })

    },
    searchName(dictKey) {
      for (let i in this.tirggerModes) {
        if (this.tirggerModes[i].dictKey == dictKey) {
          return this.tirggerModes[i].dictValue
        }
      }
    },
    getSearchType(){
      let obj = {
        "breakerCode": this.domain.breakerCode,
        "breakerLargeGroup": "BPQ",
        "protocol": "BPQIG200A"
      }
      http(api.getEventLogBreakerInstructType, obj).then(res=>{
        const resultList = res
        resultList.unshift({
          controlType: "all",
          instructType: "全部"
        })
        this.largeGroupIndexList = resultList
      })
    },
    searchQueryFilterCriteria() {
      http(api.queryFilterCriteria, {projectId: this.getStationCode}).then(res => {
        this.largeGroupIndexList = res.eventTypeCriteria
        this.largeGroupIndexsList = res.triggerModeCriteria

      })
    },
    changeLar() {
      this.searchObj.controlType = this.controlType == "all" 
        ? "" : this.controlType
      this.searchClick()
    },
    triggerModeMaps() {
      this.searchObj.triggerModeMap = []
      let arr = []
      for (let i in this.triggerMode) {
        let obj = {}
        let key0 = this.triggerMode[i].split(",")[0]
        let value1 = this.triggerMode[i].split(",")[1]
        let num = arr.indexOf(this.triggerMode[i].split(",")[0])
        if (num < 0) {
          arr.push(key0)
          obj[key0] = value1
          this.searchObj.triggerModeMap.push(obj)
        } else {
          this.searchObj.triggerModeMap[num][key0] += "," + value1
        }
      }
      this.searchClick()
    },
    changeSort(val) {
      this.searchObj.orderByColumn = val.prop
      if (val.order == "ascending") {
        this.searchObj.isAsc = "asc"
      } else {
        this.searchObj.isAsc = "desc"
      }
      this.searchClick()
    },
    resetForm() {
      this.dateList = []
    },
    submit() {
      this.isShowFilterModal = false
      this.sysAccountList()
    },
    searchClick() {
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    handleCurrentChange(e) {
      this.paginationData.pageNum = e
      this.sysAccountList()
    },
    handleSizeChange(e) {
      this.paginationData.pageSize = e
      this.paginationData.pageNum = 1
      this.sysAccountList()
    },
    //控制日志列表
    sysAccountList() {
      //防抖函数
      if (this.time !== null) {
        clearTimeout(this.time)
      }
      this.time = setTimeout(() => {
        const apiUrl = api.getEventLogBreakerInstructRecord
        let obj = {
          ...this.paginationData,
          ...this.searchObj,
          projectId: this.getStationCode,
          breakerCode: this.domain.breakerCode,
          controlTimeStart: this.dateList?.[0] ? this.dateList?.[0] + " 00:00:00" : "",
          controlTimeEnd: this.dateList?.[1] ? this.dateList?.[1] + " 23:59:59" : ""
        }
        const filUrl = {
          ...apiUrl,
          url: apiUrl.url + "?" + qs.stringify(obj, {arrayFormat: "repeat"})
        }
        http(filUrl).then((res) => {
          for (let i in res.records) {
            res.records[i].index = Number(i) + 1
          }
          this.tableList = res.records
          this.total = res.total
        })
      }, 500)
    }
  }
}
</script>
<style lang="less" scoped>
.router-con {
  margin: 16px;
  width: auto;
  overflow: hidden;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  .search-select {
    width: 200px !important;
    border-radius: 4px;
    height: 40px;
    margin-right: 16px;
    border: 1px solid var(--border);
    position: relative;
    /deep/.el-input__inner {
      border: none !important;
    }
    // &:after{
    //   content: "|";
    //   color: var(--border);
    //   position: absolute;
    //   right: 105px;
    //   top: 10px;
    // }
    // /deep/.el-select-dropdown{
    //   &__item{
    //     display: flex;
    //     align-items: center;
    //   }
    // }
  }
  /deep/ .input-with-select .sels {
    width: 115px !important;
  }
  /deep/ .search {
    display: flex;
    align-items: center;
  }
}

.filter-form {
  display: flex;
  flex-direction: column;
}

/deep/ .el-select {
  width: 110px !important;
}

.filter-form {
  display: flex;
  flex-direction: column;
}

.input-with-select {
  width: 312px !important;
  height: 40px;
  margin-right: 16px;
  border-radius: 4px;
}

/deep/ td {
  padding: 7px 0 !important;

  .cell {
    line-height: 40px!important;
  }
}
/deep/.el-select-group__wrap::after {
  background: var(--border) !important;
}
.screens {
  background: var(--background1stLvContainer);
  height: 40px;
  width: 40px;

  .screen {
    width: 16px;
    height: 16px;
  }
}

.openclose {
  .open {
    display: flex;
    align-items: center;
  }

  .close {
    display: flex;
    color: var(--error);
    align-items: center;
  }

  .onOff {
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }
}

.result {
  width: 48px;
  line-height: 28px;
  text-align: center;
  border-radius: 2px;
  color: var(--themeColor);
  background: var(--themeColorAlpha10Per);
}

.fail {
  color: var(--error);
  background: var(--errorAlpha10Per);
}

/deep/.cell{
  display: block !important;
  min-height: auto !important;
}
.breaker-wrapper{
  /deep/.search_box{
    justify-content: flex-end;
  }
}
.type-icon {
  width: 14px;
  height: 14px;
  margin-right: 5px;
  color: var(--themeColor);
}
/deep/.el-select-dropdown .el-select-dropdown__item{
    display: flex;
    align-items: center;
  }
  .search-item{
    display: flex;
    align-items: center;
  }
</style>

