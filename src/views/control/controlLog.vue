<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-select class="search-select" collapse-tags placeholder="请选择类型" multiple clearable 
        v-model="controlType" @change="changeLar">
          <el-option-group v-for="group in largeGroupIndexList" :key="group.value" :label="group.name">
            <el-option v-for="item in group.children" :key="item.value" :label="item.name"
             :value="group.value+','+item.value+','+item.businessType">
            </el-option>
          </el-option-group>
        </el-select>
        <el-select class="search-select" collapse-tags placeholder="请选择触发方式"
         multiple clearable v-model="triggerMode" @change="triggerModeMaps(1)">
          <el-option-group v-for="group in largeGroupIndexsList" :key="group.value" :label="group.name">
            <el-option v-for="item in group.children" :key="item.value" :label="item.name"
             :value="group.value+','+item.value">
            </el-option>
          </el-option-group>
        </el-select>
        <el-input placeholder="请输入设备名称" v-model.trim="searchObj.breakerName"
         maxlength="30" clearable class="input-with-select" @input="searchClick(1)" suffix-icon="el-icon-search">
        </el-input>
        <el-date-picker type="daterange" class="input-with-select" @change="searchClick(1)"
         v-model="dateList" range-separator="至" style="width: 100%;" format="yyyy-MM-dd" 
         value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间" />
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <!-- <el-table-column label="序号" type="index" width="80" :index="indexAdd"></el-table-column> -->
          <el-table-column label="序号" prop="index" width="100" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="设备名称" prop="breakerName" show-overflow-tooltip min-width="150"></el-table-column>
          <el-table-column label="触发机制" min-width="100">
            <template slot-scope="scope">
              <div class="openclose">
                <div>{{ searchName(scope.row.triggerMode) }}</div>
                <!-- <div v-else-if="scope.row.triggerMode == 2">定时任务</div>
                <div v-else-if="scope.row.triggerMode == 3">手动控制</div>
                <div v-else-if="scope.row.triggerMode == 4">自动变位</div>
                <div v-else-if="scope.row.triggerMode == 5">有序用电</div> -->
              </div>
            </template>
          </el-table-column>
          <el-table-column label="类型" min-width="100" sortable="custom" prop="controlType">
            <template slot-scope="scope">
              <div class="openclose">
                <div class="open" v-if="searchName(scope.row.triggerMode) == '接地刀'
                && scope.row.controlTypeName == '合闸'">
                  <svg-icon icon-class="knife-Closing" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="close" v-else-if="scope.row.controlTypeName == '合闸'||
                scope.row.controlTypeName == '关灯'||scope.row.controlTypeName == '关机'">
                  <svg-icon icon-class="on-off-red" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="close" v-else-if="searchName(scope.row.triggerMode) == '接地刀'
                && scope.row.controlTypeName == '分闸'">
                  <svg-icon icon-class="knife-Opening" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="close" v-else-if="searchName(scope.row.triggerMode) == '底盘车'
                && scope.row.controlTypeName == '未连接'">
                  <svg-icon icon-class="car-not-connect" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="close" v-else-if="searchName(scope.row.triggerMode) == '复归'">
                  <svg-icon icon-class="return-icon" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="open" v-else-if="searchName(scope.row.triggerMode) == '底盘车'
                && scope.row.controlTypeName == '连接'">
                  <svg-icon icon-class="car-connect" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
                <div class="open" v-else>
                  <svg-icon :icon-class="getIcon(scope.row.controlType)" class-name="onOff" />
                  {{scope.row.controlTypeName}}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="区域" prop="domainStr" show-overflow-tooltip min-width="250px"></el-table-column>
          <el-table-column label="操作人" prop="operatorName" min-width="120"></el-table-column>
          <!-- <el-table-column label="执行结果" min-width="100px">
            <template slot-scope="scope">
              <div class="result" v-if="scope.row.resultFlag=='1'">成功</div>
              <div class="result fail" v-else>失败</div>
            </template>
          </el-table-column> -->
          <el-table-column label="操作时间" prop="controlTime" min-width="180" sortable="custom"></el-table-column>
          <!-- <el-table-column label="回传时间" prop="returnTime" min-width="150"></el-table-column>
          <el-table-column label="响应时间" prop="respTime" min-width="100"></el-table-column> -->
          <el-table-column label="详情" prop="triggerModeDetail" min-width="100"></el-table-column>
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
        <!-- <el-form-item label="回传时间">
          <el-date-picker type="daterange" v-model="unsavedForm.date" range-separator="至" style="width: 100%;" 
          format="yyyy-MM-dd" value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间"/>
        </el-form-item>
        <el-form-item label="触发机制">
          <el-date-picker type="daterange" v-model="unsavedForm.date" range-separator="至" style="width: 100%;" 
          format="yyyy-MM-dd" value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间"/>
        </el-form-item> -->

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

export default {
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
      typeListMap: {
        "all": {type: "all", icon: "allIcon", name: "全部"},
        "0": {type: "3", icon: "on-off-turquoise", name: "正转运行"},
        "1": {type: "3", icon: "on-off-turquoise", name: "正转运行"},
        "3": {type: "3", icon: "inverter-zz", name: "正转运行"},
        "4": {type: "4", icon: "inverter-fz", name: "反转运行"},
        "5": {type: "5", icon: "inverter-zzdd", name: "正转点动"},
        "6": {type: "6", icon: "inverter-fzdd", name: "反转点动"},
        "7": {type: "7", icon: "inverter-tj", name: "停机"},
        "8": {type: "8", icon: "inverter-zytj", name: "自由停机"},
        "9": {type: "9", icon: "inverter-gzfw", name: "故障复位"},
        "10": {type: "10", icon: "inverter-ddtz", name: "点动停止"}
      },
      tirggerModes: []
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
    this.searchQueryFilterCriteria()
    this.searchtriggers()
  },
  watch: {},
  methods: {
    getIcon(type){
      return this.typeListMap[type].icon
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
    searchQueryFilterCriteria() {
      http(api.queryFilterCriteria, {projectId: this.getStationCode}).then(res => {
        this.largeGroupIndexList = res.eventTypeCriteria
        this.largeGroupIndexsList = res.triggerModeCriteria

      })
    },
    changeLar(val) {
      this.searchObj.lockMap = []
      this.searchObj.businessType = []
      let arr = []
      for (let i in this.controlType) {
        let obj = {}
        let key0 = this.controlType[i].split(",")[0]
        let value1 = this.controlType[i].split(",")[1]
        let num = arr.indexOf(this.controlType[i].split(",")[0])
        if (num < 0) {
          arr.push(key0)
          obj[key0] = value1
          this.searchObj.lockMap.push(obj)
        } else {
          this.searchObj.lockMap[num][key0] += "," + value1
        }
      }
      this.searchObj.businessType = (val.map(item => item.split(",")[2]).filter(item1 => item1 !== "null")).join(",")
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
        const apiUrl = api.queryEventLogPage
        let obj = {
          ...this.paginationData,
          ...this.searchObj,
          projectId: this.getStationCode,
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
    color: var(--decideButton);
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
</style>

