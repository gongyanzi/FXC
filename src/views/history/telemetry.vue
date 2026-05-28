<template>
  <div class="router-con">
    <Warrp-temp>
      <template slot="search">
        <el-input class="search-select" v-model="searchObj.breakerName" placeholder="请输入设备名称"
         clearable @input="searchClick(1)"></el-input>
        <el-select class="search-select" placeholder="请选择设备类别" filterable clearable v-model="searchObj.breakerLargeType" @change="searchClick">
          <el-option v-for="item in breakGroupList" :key="item.breakerLargeType" :label="item.breakerLargeTypeName" 
          :value="item.breakerLargeType">
          </el-option>
        </el-select>
        <el-date-picker type="daterange" class="input-with-select" @change="searchClick(1)" 
        :picker-options="pickerOptions" v-model="dateList" range-separator="至" style="width: 100%;" 
        format="yyyy-MM-dd" value-format="yyyy-MM-dd" start-placeholder="开始时间" end-placeholder="结束时间" :clearable="false" />
      </template>
      <template slot="created">
        <el-button class="more-filter" @click="downloads">
        <svg-icon icon-class="export1" class-name="operIcon"/>
      </el-button>
      </template>
      <template slot="table">
        <el-table :data="tableList" style="width: 100%" height="100%" class="fixed-height" @sort-change="changeSort">
          <el-table-column label="序号" prop="index" width="60" fixed>
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="发生时间" prop="time" show-overflow-tooltip sortable="custom"
          :formatter="formatTableItem"></el-table-column>
          <el-table-column label="设备名称" prop="breakerName" show-overflow-tooltip
          :formatter="formatTableItem"></el-table-column>
         <el-table-column label="类别" prop="breakerLargeType" show-overflow-tooltip min-width="100px"
          :formatter="formatTableItem">
            <template  slot-scope="scope">
              {{ getarrValue(breakGroupList, scope.row.breakerLargeType) }}
            </template>
          </el-table-column>
          <el-table-column label="区域" prop="domainNameStr" show-overflow-tooltip  min-width="140px"
          :formatter="formatTableItem"></el-table-column>
          <el-table-column label="参数名称" prop="paramName" :formatter="formatTableItem"></el-table-column>
          <el-table-column label="当前情况" prop="alarmValue" :formatter="formatTableItem"></el-table-column>
          <el-table-column label="阈值情况" prop="limitValue" :formatter="formatTableItem"></el-table-column>
          <el-table-column label="报警结果" prop="eventOutcome" :formatter="formatTableItem"></el-table-column>
          <el-table-column label="报警级别" prop="eventLevel" :formatter="formatTableItem">
            <template slot-scope="scope">
              <div v-if="scope.row.eventLevel=='高'" :class="'tag level_1'">{{ scope.row.eventLevel }}</div>
              <div v-if="scope.row.eventLevel=='中'" :class="'tag level_2'">{{ scope.row.eventLevel }}</div>
              <div v-if="scope.row.eventLevel=='低'" :class="'tag level_3'">{{ scope.row.eventLevel }}</div>
            </template>
          </el-table-column>
          <el-table-column label="报警来源" prop="eventSource" :formatter="formatTableItem"></el-table-column>
        </el-table>
      </template>
      <template slot="pagination">
        <el-pagination background @current-change="handleCurrentChange" :current-page="paginationData.pageNum" 
        @size-change="handleSizeChange" :page-size="paginationData.pageSize" :page-sizes="[10, 20, 50]" 
        layout="total,sizes,prev, pager, next, jumper" :total="total"></el-pagination>
      </template>
    </Warrp-temp>
  </div>
</template>
<script>
import api from "api"
import http from "http"
import {DatePicker, Table, TableColumn} from "element-ui"
import {mapGetters} from "vuex"

export default {
  components: {
    elTable: Table,
    elDatePicker: DatePicker,
    elTableColumn: TableColumn
  },
  data() {
    return {
      isShowFilterModal: false,
      searchObj: {
        sortProperties: [
          {
            "property": "time",
            order: "DESC"
          }
        ]
      },
      dateList: [],
      paginationData: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      tableList: [],
      triggerModeList: [],
      controlTypeList: [],
      controlType: [],
      triggerMode: [],
      breakGroupList: [],
      pickerOptions: {
        onPick: (time) => {
          this.pickerMinDate = time.minDate
          if (time.maxDate) {
            this.pickerMinDate = null
          }
        },
        disabledDate: (time) => { // 限制最大范围为7天
          const month = 6 * 24 * 60 * 60 * 1000  // 限定一个日期范围，这里是7天
          const today = new Date(new Date().toLocaleDateString())
          let preSevenday = this.pickerMinDate?.getTime() - month
          let nextSevenday = this.pickerMinDate?.getTime() + month
          let currentDate = new Date()
          let currentYear = currentDate.getFullYear()
          // 获取当前月份（注意：返回结果是从0开始计算的，所以需要加1）
          let currentMonth = currentDate.getMonth() + 1
          // 获取当前日期
          let currentDay = currentDate.getDate()
          let lastYear = new Date(currentYear - 1, currentMonth - 1, currentDay).getTime()
          return time.getTime() < preSevenday ||
            time.getTime() > nextSevenday ||
            time.getTime() > today.getTime() || lastYear > time.getTime()// 直接return需要禁止的选择的日期
        }
      }
    }
  },
  computed: {
    ...mapGetters("login", ["getStationCode"]),
    ...mapGetters("login", ["getAccountNameCn"])
  },
  created() {
    this.dateList.push(this.getDateStr(-6, this.typeDate))
    this.dateList.push(this.getDateStr(0, this.typeDate))
    this.getselectBreakGroup()
  },
  mounted() {
    this.sysAccountList()
  },
  watch: {},
  methods: {
    getarrValue(arr, id){
      for(let i in arr){
        if(arr[i].breakerLargeType == id){
          return arr[i].breakerLargeTypeName
        }
      }
    },
    getselectBreakGroup(){
      http(api.breakerTypelist, {projectId: this.getStationCode}).then(res=>{
        this.breakGroupList = res
      })
    },
    downloads(){
      let obj = {
        ...this.paginationData,
        ...this.searchObj,
        projectId: this.getStationCode,
        startTime: this.dateList?.[0] ? this.dateList?.[0] + " 00:00:00" : "",
        endTime: this.dateList?.[1] ? this.dateList?.[1] + " 23:59:59" : ""
      }
      http(api.TelemetryOverLimitExport, obj).then(res=>{
        const url = window.URL.createObjectURL(new Blob([res]))
        const link = document.createElement("a")
        link.href = url
        let filename =   this.dateList?.[0] + " 00:00:00 -" + this.dateList?.[1] + " 23:59:59" + 
       (  this.getarrValue(this.breakGroupList, this.searchObj.breakerLargeType) ?? "") + 
       (this.searchObj.breakerName ?? "") + "遥测越限历史.xlsx"
        link.setAttribute("download", filename)
        document.body.appendChild(link)
        link.click()
      })
    },
    formatTableItem(row, column, cellValue) {
      return this.$formatUiValue(cellValue)
    },
    getDateStr(AddDayCount) {
      let dd = new Date()
      dd.setDate(dd.getDate() + AddDayCount)//获取AddDayCount天后的日期
      let y = dd.getFullYear()
      let m = (dd.getMonth() + 1) < 10 ? "0" + (dd.getMonth() + 1) : (dd.getMonth() + 1)//获取当前月份的日期，不足10补0
      let d = dd.getDate() < 10 ? "0" + dd.getDate() : dd.getDate()//获取当前几号，不足10补0
      return y + "-" + m + "-" + d
    },
    changeSort(val) {
      this.searchObj.sortProperties = []
      let obj = {
        "property": "time"
      }
      if (val.order == "ascending") {
        obj.order = "ASC"
      } else {
        obj.order = "DESC"
      }
      this.searchObj.sortProperties.push(obj)
      this.searchClick()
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
    //遥信列表
    sysAccountList() {
      let obj = {
        ...this.paginationData,
        ...this.searchObj,
        projectId: this.getStationCode,
        startTime: this.dateList?.[0] ? this.dateList?.[0] + " 00:00:00" : "",
        endTime: this.dateList?.[1] ? this.dateList?.[1] + " 23:59:59" : ""
      }
      http(api.TelemetryOverLimitList, obj).then((res) => {
        for (let i in res.records) {
          res.records[i].index = Number(i) + 1
        }
        this.tableList = res.records
        this.total = res.total
      })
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
.tag {
  display: inline-block;
  width: 64px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 4px;
  font-size: 14px;

  &.level_1 {
    color: #d92b38;
    background: rgba(217, 43, 56, 0.1);
    // border: 1px solid rgba(217, 43, 56, 0.2);
  }

  &.level_2 {
    color: #f2a230;
    background: rgba(242, 162, 48, 0.1);
    // border: 1px solid rgba(242, 162, 48, 0.2);
  }

  &.level_3 {
    color: #3377ff;
    background: rgba(51, 119, 255, 0.1);
    // border: 1px solid rgba(51, 119, 255, 0.2);
  }
}
/deep/ .el-select {
  width: 110px !important;
}
.operIcon{
  width: 18px;
  height: 18px;
}
.more-filter{
  padding: 8px !important;
  margin-top: 2px;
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
    line-height: 40px !important;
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

/deep/.cell {
  display: block !important;
  min-height: auto !important;
}
</style>

